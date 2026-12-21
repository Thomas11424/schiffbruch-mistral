// SaveGame/LoadGame: gleiche Felder wie save.dat, JSON im localStorage.
const SAVE_KEY = "save.dat";
function packZWEID(z) { return { x: z.x, y: z.y }; }
function packRECT(r) { return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; }
function packScape(s) {
    return {
        Typ: s.Typ, Art: s.Art, Hoehe: s.Hoehe, Markiert: s.Markiert,
        xScreen: s.xScreen, yScreen: s.yScreen, Begehbar: s.Begehbar,
        Entdeckt: s.Entdeckt, LaufZeit: s.LaufZeit, Objekt: s.Objekt,
        Reverse: s.Reverse, ObPos: packZWEID(s.ObPos), Phase: f32(s.Phase),
        AkNummer: s.AkNummer, GPosAlt: packZWEID(s.GPosAlt),
        Rohstoff: Array.from(s.Rohstoff), Timer: f32(s.Timer),
    };
}
function packGuy() {
    return {
        Aktiv: Guy.Aktiv, Aktion: Guy.Aktion, Pos: packZWEID(Guy.Pos),
        PosAlt: packZWEID(Guy.PosAlt), PosScreen: packZWEID(Guy.PosScreen),
        Zustand: Guy.Zustand, AkNummer: Guy.AkNummer,
        Resource: Guy.Resource.map(f32), Inventar: Array.from(Guy.Inventar),
    };
}

function SaveGame() {
    try {
        const data = {
            Scape: Scape.map(column => column.map(packScape)), Guy: packGuy(),
            BootsFahrt, Camera: packZWEID(Camera), Chance: f32(Chance), Gitter,
            HauptMenue, LAnimation, Minuten, ScapeGrenze: packRECT(ScapeGrenze),
            SchatzPos: packZWEID(SchatzPos), Spielzustand, Stunden, Tag,
            TextBereich: TextBereich.map(t => ({ Aktiv: t.Aktiv, rcText: packRECT(t.rcText) })),
            SchatzGef,
            Bmp: Bmp.map(b => ({ Animation: b.Animation, Phase: b.Phase, First: b.First })),
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (_) { /* Wie im Original: ein nicht schreibbarer Speicher wird ignoriert. */ }
}

function LoadGame() {
    let data;
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return false;
        data = JSON.parse(raw);
    } catch (_) { return false; }
    if (!data || !data.Scape || !data.Guy) return false;

    const shortFields = ["Typ", "Art", "Hoehe", "xScreen", "yScreen", "LaufZeit", "Objekt", "AkNummer"];
    const boolFields = ["Markiert", "Begehbar", "Entdeckt", "Reverse"];
    for (let x = 0; x < MAXXKACH; x++) for (let y = 0; y < MAXYKACH; y++) {
        const source = data.Scape[x][y], target = Scape[x][y];
        for (const key of shortFields) target[key] = i16(source[key]);
        for (const key of boolFields) target[key] = Boolean(source[key]);
        target.ObPos.assign(source.ObPos); target.GPosAlt.assign(source.GPosAlt);
        target.Phase = f32(source.Phase); target.Timer = f32(source.Timer);
        target.Rohstoff = source.Rohstoff.map(i16);
    }
    Guy.Aktiv = Boolean(data.Guy.Aktiv); Guy.Aktion = i16(data.Guy.Aktion);
    Guy.Pos.assign(data.Guy.Pos); Guy.PosAlt.assign(data.Guy.PosAlt);
    Guy.PosScreen.assign(data.Guy.PosScreen); Guy.Zustand = i16(data.Guy.Zustand);
    Guy.AkNummer = i16(data.Guy.AkNummer);
    Guy.Resource = data.Guy.Resource.map(f32); Guy.Inventar = data.Guy.Inventar.map(i16);
    BootsFahrt = Boolean(data.BootsFahrt); Camera.assign(data.Camera); Chance = f32(data.Chance);
    Gitter = Boolean(data.Gitter); HauptMenue = i16(data.HauptMenue);
    LAnimation = Boolean(data.LAnimation); Minuten = i16(data.Minuten);
    ScapeGrenze.assign(data.ScapeGrenze); SchatzPos.assign(data.SchatzPos);
    Spielzustand = i32(data.Spielzustand); Stunden = i16(data.Stunden); Tag = i16(data.Tag);
    for (let i = 0; i < TEXTANZ; i++) {
        TextBereich[i].Aktiv = Boolean(data.TextBereich[i].Aktiv);
        TextBereich[i].rcText.assign(data.TextBereich[i].rcText);
    }
    SchatzGef = Boolean(data.SchatzGef);
    for (let i = 0; i < BILDANZ; i++) {
        Bmp[i].Animation = Boolean(data.Bmp[i].Animation);
        Bmp[i].Phase = i16(data.Bmp[i].Phase); Bmp[i].First = Boolean(data.Bmp[i].First);
    }
    return true;
}

function gameProgress(text, y) {
    Renderer.DrawString(text, 5, y, 2);
    worldRect(rcRectdes, 0, 0, MAXX, MAXY);
    rcRectsrc.assign(rcRectdes);
    Renderer.Blitten(lpDDSSchrift, lpDDSPrimary, true);
}

function NeuesSpiel(neu) {
    neu = Boolean(neu);
    InitStructs();
    InitWaves();
    const LoadOK = !neu && LoadGame();
    if (!LoadOK || neu) {
        worldRect(rcRectdes, 0, 0, MAXX, MAXY);
        lpDDSPrimary.fill(rcRectdes, Renderer.RGB2DWORD(70, 70, 100));
        lpDDSSchrift.fill(rcRectdes, Renderer.RGB2DWORD(255, 0, 255));

        gameProgress("Erschaffe Landschaft...", 5);
        World.Compute(200, 600);
        gameProgress("Ueberflute Land...", 35);
        World.Meer();
        gameProgress("Lege Fluss fest...", 65);
        World.Fluss();
        Math.CalcKoor();
        gameProgress("Pflanze Baeume...", 95);
        World.Baeume(30);
        World.Piratenwrack();

        Guy.Pos.x = 1; Guy.Pos.y = idiv(MAXYKACH, 2);
        let s = Scape[Guy.Pos.x][Guy.Pos.y], e = EckKoor[s.Typ];
        Guy.PosScreen.x = idiv(s.xScreen + e[0].x + s.xScreen + e[2].x, 2);
        Guy.PosScreen.y = idiv(s.yScreen + e[1].y + s.yScreen + e[3].y, 2);
        Camera.x = Guy.PosScreen.x - idiv(rcGesamt.right, 2);
        Camera.y = Guy.PosScreen.y - idiv(rcGesamt.bottom, 2);
        Chance = 0; BootsFahrt = false;
        if (!BootsFahrt) World.ChangeBootsFahrt();
        Tag = 1; Stunden = 0; Minuten = 0;
        Spielzustand = State.INTRO; Guy.Aktiv = false; Guy.Zustand = GUYSCHIFF;
        Guy.AkNummer = 0; Guy.Aktion = Action.INTRO;
    }

    worldRect(rcRectdes, 0, 0, MAXX, MAXY);
    lpDDSSchrift.fill(rcRectdes, Renderer.RGB2DWORD(255, 0, 255));
    const Anitmp = LAnimation;
    const Entdeckttmp = make2D(MAXXKACH, MAXYKACH, () => false);
    LAnimation = false;
    for (let y = 0; y < MAXYKACH; y++) for (let x = 0; x < MAXXKACH; x++) {
        Entdeckttmp[x][y] = Scape[x][y].Entdeckt;
        Scape[x][y].Entdeckt = true;
    }
    World.Generate();
    World.Schatz();
    for (let y = 0; y < MAXYKACH; y++) for (let x = 0; x < MAXXKACH; x++)
        Scape[x][y].Entdeckt = Entdeckttmp[x][y];
    World.Entdecken();
    LAnimation = Anitmp;
    World.Generate();
    Guy.PosAlt.assign(Guy.PosScreen);
}

Object.assign(Game, { SaveGame, LoadGame, NeuesSpiel });

