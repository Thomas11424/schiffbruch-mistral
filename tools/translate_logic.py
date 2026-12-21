#!/usr/bin/env python3
"""Mechanische C++-nach-JS-Uebertragung der spiellogischen Referenzfunktionen."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "original" / "src"
OUT = ROOT / "web" / "js"


def function_source(text, name):
    pattern = re.compile(r"^    (?:void|bool|short|int|float|ZWEID)\s+" + re.escape(name) + r"\((.*?)\)[^\n]*\n    \{", re.M)
    match = pattern.search(text)
    if not match: raise ValueError(f"Funktion {name} nicht gefunden")
    start = match.end() - 1
    depth, i, state = 0, start, "code"
    while i < len(text):
        c = text[i]
        n = text[i + 1] if i + 1 < len(text) else ""
        if state == "code":
            if c == "/" and n == "/": state = "line"; i += 1
            elif c == "/" and n == "*": state = "block"; i += 1
            elif c == '"': state = "string"
            elif c == "'": state = "char"
            elif c == "{": depth += 1
            elif c == "}":
                depth -= 1
                if depth == 0: return match.group(1), text[start + 1:i]
        elif state == "line":
            if c == "\n": state = "code"
        elif state == "block":
            if c == "*" and n == "/": state = "code"; i += 1
        elif state in ("string", "char"):
            if c == "\\": i += 1
            elif (state == "string" and c == '"') or (state == "char" and c == "'"): state = "code"
        i += 1
    raise ValueError(f"Ende von {name} nicht gefunden")


def replace_casts(text):
    types = {"short": "i16", "int": "i32", "float": "f32", "DWORD": "i32", "byte": "i32"}
    pattern = re.compile(r"static_cast<(short|int|float|DWORD|byte)>\(")
    while True:
        match = pattern.search(text)
        if not match: return text
        start = match.end() - 1
        depth, i, state = 0, start, "code"
        while i < len(text):
            c = text[i]
            if state == "code":
                if c == '"': state = "string"
                elif c == "(": depth += 1
                elif c == ")":
                    depth -= 1
                    if depth == 0: break
            elif state == "string":
                if c == "\\": i += 1
                elif c == '"': state = "code"
            i += 1
        inner = text[start + 1:i]
        text = text[:match.start()] + types[match.group(1)] + "(" + inner + ")" + text[i + 1:]


def replace_calls(text, name, replacement):
    needle = name + "("
    while True:
        start = text.find(needle)
        if start < 0: return text
        opening = start + len(name)
        depth, i, state = 0, opening, "code"
        while i < len(text):
            c = text[i]
            if state == "code":
                if c == '"': state = "string"
                elif c == "(": depth += 1
                elif c == ")":
                    depth -= 1
                    if depth == 0: break
            elif state == "string":
                if c == "\\": i += 1
                elif c == '"': state = "code"
            i += 1
        inner = text[opening + 1:i]
        text = text[:start] + replacement(inner) + text[i + 1:]


def split_args(text):
    parts, start, depth, state = [], 0, 0, "code"
    for i, c in enumerate(text):
        if state == "code":
            if c == '"': state = "string"
            elif c in "([{": depth += 1
            elif c in ")]}": depth -= 1
            elif c == "," and depth == 0:
                parts.append(text[start:i].strip()); start = i + 1
        elif state == "string":
            if c == '"' and (i == 0 or text[i - 1] != "\\"): state = "code"
    parts.append(text[start:].strip())
    return parts

def transform(args, body):
    # Die einzige große lokale Initialisierungstabelle in World::Compute.
    array = re.search(r"short\s+Vierecke\[13\]\[4\]\[13\]\s*=\s*(?://[^\n]*\s*)?(\{.*?\});", body, re.S)
    if array:
        js = array.group(1).replace("{", "[").replace("}", "]")
        body = body[:array.start()] + "let Vierecke = " + js + ";" + body[array.end():]
    body = replace_casts(body)
    body = re.sub(r"\b(\w+)::", r"\1.", body)
    body = body.replace("nullptr", "null")
    body = re.sub(r"\bfloat\(", "f32(", body)
    body = body.replace("RohString[0] = char(0);", "RohString = \"\";")
    body = re.sub(r"(?<=\d)f\b", "", body)
    body = re.sub(r"\b(for\s*\(\s*)(short|int|float|bool)\s+", r"\1let ", body)
    body = re.sub(r"\bMessageBeep\(MB_OK\);", "MessageBeep();", body)
    body = re.sub(r"(?<!\.)\bPlaySound\(", "Sound.PlaySound(", body)
    body = re.sub(r"(?<!\.)\bStopSound\(", "Sound.StopSound(", body)
    body = re.sub(r"LoadString\(g_hInst,\s*([^,]+),\s*(\w+),\s*1024\);", r"\2 = LoadString(\1);", body)
    body = body.replace("if (Scape[Erg.x][Erg.y].Entdeckt)", "if (Erg.x != -1 && Erg.y != -1 && Scape[Erg.x][Erg.y].Entdeckt)")

    def cat(args):
        parts = split_args(args)
        return f"({parts[0]} += {parts[1]})"
    def cpy(args):
        parts = split_args(args)
        return f"({parts[0]} = {parts[1]})"
    def sprintf(args):
        parts = split_args(args)
        if len(parts) >= 3 and parts[1] == '"%d"':
            return f"({parts[0]} = i32({parts[2]}).toString())"
        return f"({parts[0]} = String({parts[-1]}))"
    body = replace_calls(body, "strcat", cat)
    body = replace_calls(body, "strcpy", cpy)
    body = replace_calls(body, "std.sprintf", sprintf)

    lines = []
    for line in body.splitlines():
        m = re.match(r"^(\s*)ZWEID\s+(\w+)\[(.+?)\];", line)
        if m: line = f"{m.group(1)}let {m.group(2)} = makeArray({m.group(3)}, () => new ZWEID());"
        m = re.match(r"^(\s*)short\s+(\w+)\[(.+?)\];", line)
        if m: line = f"{m.group(1)}let {m.group(2)} = new Array({m.group(3)}).fill(0);"
        m = re.match(r"^(\s*)FLUSSLAUF\s+(\w+)\[(.+?)\];", line)
        if m: line = f"{m.group(1)}let {m.group(2)} = makeArray({m.group(3)}, () => new ZWEID());"
        m = re.match(r"^(\s*)ZWEID\s+(\w+);", line)
        if m: line = f"{m.group(1)}let {m.group(2)} = new ZWEID();"
        m = re.match(r"^(\s*)ZWEID\s+(\w+)\{([^}]*)\};", line)
        if m: line = f"{m.group(1)}let {m.group(2)} = new ZWEID({m.group(3)});"
        line = re.sub(r"^(\s*)ZWEID\s+(\w+)\s*=", r"\1let \2 =", line)
        line = re.sub(r"^(\s*)char\s+(\w+)\[1024\](?:\s*,\s*(\w+)\[1024\])?;",
                      lambda m: f"{m.group(1)}let {m.group(2)} = \"\"" + (f", {m.group(3)} = \"\"" if m.group(3) else "") + ";", line)
        m = re.match(r"^(\s*)short\s+(\w+)\s*=\s*(.*?);(\s*//.*)?$", line)
        if m: line = f"{m.group(1)}let {m.group(2)} = i16({m.group(3)});" + (m.group(4) or "")
        m = re.match(r"^(\s*)int\s+(\w+)\s*=\s*(.*?);(\s*//.*)?$", line)
        if m: line = f"{m.group(1)}let {m.group(2)} = i32({m.group(3)});" + (m.group(4) or "")
        m = re.match(r"^(\s*)float\s+(\w+)\s*=\s*(.*?);(\s*//.*)?$", line)
        if m: line = f"{m.group(1)}let {m.group(2)} = f32({m.group(3)});" + (m.group(4) or "")
        line = re.sub(r"^(\s*)(short|int|float|bool|double)\s+", r"\1let ", line)
        lines.append(line)
    body = "\n".join(lines)

    names = r"Guy\.PosAlt|Pos|NewPos|ShortKoor|BestLine|LineStartPos|ShPos|Erg"
    body = re.sub(r"^(\s*)(" + names + r")\s*=\s*([^;]+);", r"\1\2.assign(\3);", body, flags=re.M)
    body = body.replace("Plist[0] = RouteStart;", "Plist[0].assign(RouteStart);")
    body = body.replace("let Pos = RouteStart;", "let Pos = RouteStart.copy();")
    body = body.replace("Plist[PCnt] = NewPos;", "Plist[PCnt].assign(NewPos);")
    body = body.replace("Plist[Shortest] = Plist[PCnt - 1];", "Plist[Shortest].assign(Plist[PCnt - 1]);")
    body = body.replace("let LineStartPos = Pos;", "let LineStartPos = Pos.copy();")
    body = body.replace("LenMap[NewPos.x][NewPos.y]", "LenMap[NewPos.x]?.[NewPos.y]")
    body = body.replace("LenMap[NewPos.x]?.[NewPos.y] = StepCnt", "LenMap[NewPos.x][NewPos.y] = StepCnt")
    body = body.replace("Route[(RoutePunkt + 1) / 2]", "Route[idiv(RoutePunkt + 1, 2)]")
    body = body.replace("Route[RoutePunkt / 2 + 1]", "Route[idiv(RoutePunkt, 2) + 1]")
    body = body.replace("Route[RoutePunkt / 2]", "Route[idiv(RoutePunkt, 2)]")

    complex_bmp = "Bmp[Scape[Guy.Pos.x][Guy.Pos.y].Objekt]"
    for prop in ("Breite", "Hoehe"):
        body = body.replace(complex_bmp + "." + prop + " / 2", f"idiv({complex_bmp}.{prop}, 2)")
    body = re.sub(r"Bmp\[([A-Z][A-Z0-9_]*)\]\.(Breite|Hoehe) / 2", r"idiv(Bmp[\1].\2, 2)", body)
    body = body.replace("i16(Bmp[Scape[x][y].Objekt].Breite) / 2", "idiv(i16(Bmp[Scape[x][y].Objekt].Breite), 2)")
    body = body.replace("Bmp[AbspannListe[AbspannNr][k].Bild].Hoehe / 2", "idiv(Bmp[AbspannListe[AbspannNr][k].Bild].Hoehe, 2)")
    for expression in ("MAXX / 2", "MAXY / 2", "MAXXKACH / 2", "MAXYKACH / 2",
                       "KXPIXEL / 2", "KXPIXEL / 4", "KXPIXEL / 7", "KYPIXEL / 2", "100 / Prozent"):
        left, right = expression.split(" / ")
        body = body.replace(expression, f"idiv({left}, {right})")
    body = body.replace("i = 150 / LastBild", "i = idiv(150, LastBild)")
    for index in ("AbspannNr", "j", "Guy.Zustand"):
        body = body.replace(f"i = LastBild / Bmp[{index}].Geschwindigkeit", f"i = idiv(LastBild, Bmp[{index}].Geschwindigkeit)")

    body = re.sub(r"Chance \+= ([^;]+);", r"Chance = f32(Chance + (\1));", body)
    body = re.sub(r"Chance -= ([^;]+);", r"Chance = f32(Chance - (\1));", body)
    body = re.sub(r"(Guy\.Resource\[[^\]]+\]) \+= ([^;]+);", r"\1 = f32(\1 + (\2));", body)
    body = re.sub(r"(Guy\.Resource\[[^\]]+\]) -= ([^;]+);", r"\1 = f32(\1 - (\2));", body)
    body = re.sub(r"(Scape(?:\[[^\]]+\])+\.(?:Phase|Timer)) \+= ([^;]+);", r"\1 = f32(\1 + (\2));", body)
    body = re.sub(r"(Scape(?:\[[^\]]+\])+\.(?:Phase|Timer)) -= ([^;]+);", r"\1 = f32(\1 - (\2));", body)
    body = re.sub(r"(Scape(?:\[[^\]]+\])+\.Phase)\+\+", r"\1 = f32(\1 + 1)", body)
    for expression in ("Schritty = f32(Dy) / f32(Dx * Schrittx)",
                       "Schrittx = f32(Dx) / f32(Dy * Schritty)",
                       "Sy = f32(Dy) / f32(Dx * Sx)",
                       "Sx = f32(Dx) / f32(Dy * Sy)"):
        target, calculation = expression.split(" = ", 1)
        body = body.replace(expression, f"{target} = f32({calculation})")
    body = body.replace("ROUND(Step*Schrittx)", "ROUND(f32(Step * Schrittx))")
    body = body.replace("ROUND(Step*Schritty)", "ROUND(f32(Step * Schritty))")

    params, prologue = [], []
    casts = {"short": "i16", "int": "i32", "float": "f32", "bool": "Boolean"}
    for arg in split_args(args):
        if not arg: continue
        m = re.match(r"(short|int|float|bool)\s+(\w+)", arg)
        if m:
            typ, name = m.groups(); params.append(name)
            prologue.append(f"    {name} = {casts[typ]}({name});")
        else:
            params.append(arg.split()[-1].replace("*", ""))
    return "function " + current_name + "(" + ", ".join(params) + ") {\n" + "\n".join(prologue) + body + "\n}\n"

def emit(module, names, prelude="", exclude=()):
    global current_name
    text = (SRC / (module + ".cpp")).read_text(encoding="utf-8")
    functions = []
    for name in names:
        if name in exclude: continue
        args, body = function_source(text, name)
        current_name = name
        functions.append(transform(args, body))
    assignments = ",\n".join("    " + name for name in names if name not in exclude)
    result = prelude + "\n" + "\n".join(functions)
    result += f"\nObject.assign({module}, {{\n{assignments}\n}});\n"
    (OUT / (module.lower() + ".js")).write_text(result, encoding="utf-8")
    print(module, len(functions), "Funktionen")


emit("Action", ["handler", "intro", "restart", "day_restart", "quit", "death", "cancel",
    "destroy", "search", "eat", "slingshot", "drink", "log", "fish", "light", "lookout",
    "treasure", "field", "day_end", "rescued", "tent", "boat", "pipe", "sos", "fireplace",
    "house1", "house2", "house3", "sleep", "undock", "dock"])

emit("Math", ["MouseInSpielflaeche", "MouseInPanel", "InDreieck", "InRect", "CalcGuyKoor",
    "CalcKoor", "LineIntersect", "CalcRect", "ButtAniAus", "AbspannCalc", "Animationen"],
    "var Schrittx = 0, Schritty = 0;\nvar GuyPosScreenStart = new ZWEID();")

emit("Routing", ["MarkRoute", "FindTheWay", "RotateRight", "CheckRoute", "SortRoute", "ShortRoute"],
    "var LenMap = make2D(MAXXKACH, MAXYKACH, () => 0);\n" +
    "var SaveRoute = makeArray(MAXXKACH * MAXYKACH, () => new ZWEID());\n" +
    "var NewPos = new ZWEID();")

emit("World", ["MakeRohString", "AddTime", "AddResource", "CheckSpzButton", "CheckRohstoff",
    "Compute", "Meer", "ChangeBootsFahrt", "CheckRohr", "FillRohr", "CheckFluss", "Fluss",
    "Baeume", "Piratenwrack", "CheckBenutze", "Entdecken"],
    "var Flusslauf = make2D(FLUSSANZAHL, MAXFLUSS, () => new ZWEID());", exclude=("Generate", "Schatz"))

emit("Game", ["InitStructs", "InitWaves"])


