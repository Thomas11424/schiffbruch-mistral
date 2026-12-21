#!/usr/bin/env python3
"""Generate static web resources from the read-only C++ reference."""
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "original" / "src"
OUT = ROOT / "web" / "js"
OUT.mkdir(parents=True, exist_ok=True)


def clean_cpp(text):
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    return re.sub(r"//[^\n]*", "", text)


def parse_enum(text, name):
    match = re.search(r"enum\s+" + re.escape(name) + r"(?:\s*:\s*\w+)?\s*\{(.*?)\};", text, re.S)
    if not match:
        raise ValueError(f"Enum {name} nicht gefunden")
    values = {}
    for raw in clean_cpp(match.group(1)).split(","):
        raw = raw.strip()
        if not raw:
            continue
        if "=" in raw:
            key, expression = map(str.strip, raw.split("=", 1))
            value = eval(expression, {"__builtins__": {}}, values)
        else:
            key = raw
            value = next(reversed(values.values()), -1) + 1 if values else 0
        values[key] = int(value)
    return values


def const_lines(values):
    return "\n".join(f"const {key} = {value};" for key, value in values.items())


constants = (SRC / "constants.hpp").read_text(encoding="utf-8")
chunks = ["// Generated from original/src/constants.hpp; values are unchanged."]
scalars = re.findall(r"^const\s+(?:unsigned\s+int|int)\s+(\w+)\s*=\s*(\d+);", constants, re.M)
chunks.append(const_lines({key: int(value) for key, value in scalars}))
for enum in ("Tiles", "Textfields", "Resources"):
    chunks.append(const_lines(parse_enum(constants, enum)))

resource_text = (SRC / "resource.h").read_text(encoding="utf-8")
resource_ids = {}
for key, value in re.findall(r"^#define\s+(\w+)\s+(\d+)\s*$", resource_text, re.M):
    resource_ids[key] = int(value)
chunks.append("// Resource-IDs aus resource.h")
chunks.append(const_lines(resource_ids))

action = parse_enum((SRC / "Action.hpp").read_text(encoding="utf-8"), "Actions")
sound = parse_enum((SRC / "Sound.hpp").read_text(encoding="utf-8"), "Type")
state = parse_enum((SRC / "State.hpp").read_text(encoding="utf-8"), "Type")
menu = parse_enum((SRC / "Menu.hpp").read_text(encoding="utf-8"), "Type")
for name, values in (("Action", action), ("Sound", sound), ("State", state), ("Menu", menu)):
    entries = ",\n".join(f"    {key}: {value}" for key, value in values.items())
    chunks.append(f"const {name} = {{\n{entries}\n}};")
chunks.append("// Unqualifizierte Action-Enums wie im Original-Aktionscode")
chunks.append(const_lines(action))
(OUT / "constants.js").write_text("\n\n".join(chunks) + "\n", encoding="utf-8")

rc = (SRC / "Schiffbruch.rc").read_text(encoding="utf-8")
strings = {}
for block in re.findall(r"STRINGTABLE\s+DISCARDABLE\s*BEGIN(.*?)^END\s*$", rc, re.S | re.M):
    for key, value in re.findall(r'^\s*(\w+)\s+"([^"]*)"\s*$', block, re.M):
        if key in resource_ids:
            strings[resource_ids[key]] = value
string_js = "// Generated from original/src/Schiffbruch.rc (UTF-8).\n"
string_js += "const STRING_TABLE = " + json.dumps(strings, ensure_ascii=False, indent=2) + ";\n"
string_js += "function LoadString(id) { return STRING_TABLE[id] || \"\"; }\n"
(OUT / "strings.js").write_text(string_js, encoding="utf-8")

print(f"constants.js: {len(chunks)} Blöcke; strings.js: {len(strings)} Texte")
