// DirectDraw/DirectInput-Entsprechung.
Direct.Button0down = false;
Direct.Button1down = false;
Direct.keys = new Set();
Direct.mouse = { x: 0, y: 0, left: false, right: false };
Direct.audioContext = null;

Direct.InitDDraw = async function InitDDraw() {
    const magenta = 0xff00ff;
    lpDDSPrimary = new Surface(MAXX, MAXY, null, document.getElementById("game"));
    lpDDSBack = new Surface(MAXX, MAXY);
    const load = (name, key = magenta) => Surface.load("assets/images/" + name, key);
    const images = await Promise.all([
        load("Misc.BMP"), load("Panel.bmp"), load("GuyAni.bmp"), load("Animation.BMP"),
        load("Schrift1.BMP"), load("Schrift2.bmp"), load("Papier.bmp"), load("Baum.bmp"),
        load("Cursor.BMP"), load("Buttons.bmp"), load("Textfeld.bmp"), load("Inventar.bmp"),
        load("Bau.bmp"), load("Credits.bmp", 0), load("Logo.bmp", null),
    ]);
    [lpDDSMisc, lpDDSPanel, lpDDSGuyAni, lpDDSAnimation, lpDDSSchrift1,
        lpDDSSchrift2, lpDDSPapier, lpDDSBaum, lpDDSCursor, lpDDSButtons,
        lpDDSTextFeld, lpDDSInventar, lpDDSBau, lpDDSCredits, lpDDSLogo] = images;
    lpDDSKarte = new Surface(2 * MAXXKACH, 2 * MAXYKACH);
    lpDDSScape = new Surface(MAXSCAPEX, MAXSCAPEY);
    lpDDSSchrift = new Surface(MAXX, MAXY, magenta);
    lpDDSSchatzkarte = new Surface(SKARTEX, SKARTEY);
    for (let i = 0; i < 256; i++) {
        DDGammaOld.red[i] = DDGammaOld.green[i] = DDGammaOld.blue[i] = i * 257;
        DDGammaRamp.red[i] = DDGammaRamp.green[i] = DDGammaRamp.blue[i] = i * 257;
    }
    Direct.InstallInput();
};

Direct.InstallInput = function InstallInput() {
    const canvas = lpDDSPrimary.canvas;
    const updateMouse = event => {
        const rect = canvas.getBoundingClientRect();
        Direct.mouse.x = (event.clientX - rect.left) * MAXX / rect.width;
        Direct.mouse.y = (event.clientY - rect.top) * MAXY / rect.height;
        Direct.mouse.left = (event.buttons & 1) !== 0;
        Direct.mouse.right = (event.buttons & 2) !== 0;
    };
    window.addEventListener("mousemove", updateMouse);
    window.addEventListener("mousedown", event => { updateMouse(event); Sound.Unlock(); });
    window.addEventListener("mouseup", updateMouse);
    window.addEventListener("keydown", event => {
        Direct.keys.add(event.code); Sound.Unlock();
        if (["ArrowRight","ArrowLeft","ArrowDown","ArrowUp","Space","F11","Enter"].includes(event.code)) event.preventDefault();
    });
    window.addEventListener("keyup", event => {
        Direct.keys.delete(event.code);
        if (event.code === "F4") { event.preventDefault(); Direct.Close(); }
    });
    window.addEventListener("blur", () => {
        Direct.keys.clear(); Direct.mouse.left = Direct.mouse.right = false;
    });
    canvas.addEventListener("contextmenu", event => event.preventDefault());
};

Direct.finiObjects = function finiObjects() {
    Direct.keys.clear();
    Direct.mouse.left = Direct.mouse.right = false;
    lpDDSPrimary = null; lpDDSBack = null;
};

Direct.Reset = function Reset() {
    Direct.Button0down = false;
    Direct.Button1down = false;
};
Direct.Close = function Close() {
    if (typeof Application !== "undefined" && Application.Close) Application.Close();
    else window.close();
};
Direct.MessageBeep = function MessageBeep() {
    try {
        Direct.audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
        const context = Direct.audioContext;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.frequency.value = 800;
        gain.gain.setValueAtTime(0.04, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.08);
        oscillator.connect(gain); gain.connect(context.destination);
        oscillator.start(); oscillator.stop(context.currentTime + 0.08);
    } catch (_) { /* Audio ist erst nach einer Benutzerinteraktion verfügbar. */ }
};

Direct.CheckMouse = function CheckMouse() {
    const xDiff = i16(MousePosition.x - Direct.mouse.x);
    MousePosition.x = Direct.mouse.x;
    if (MousePosition.x < 0) MousePosition.x = 0;
    if (MousePosition.x > MAXX - 2) MousePosition.x = MAXX - 2;
    const yDiff = i16(MousePosition.y - Direct.mouse.y);
    MousePosition.y = Direct.mouse.y;
    if (MousePosition.y < 0) MousePosition.y = 0;
    if (MousePosition.y > MAXY - 2) MousePosition.y = MAXY - 2;

    if (TwoClicks === -1) {
        if (Guy.Aktiv) {
            if (Math.InRect(MousePosition.x, MousePosition.y, Bmp[BUTTSTOP].rcDes) && Bmp[BUTTSTOP].Phase !== -1)
                CursorTyp = CUPFEIL;
            else CursorTyp = CUUHR;
        } else CursorTyp = CUPFEIL;
    }

    let Button = -1, Push = 0;
    if (Direct.mouse.left) {
        Button = 0;
        if (Direct.Button0down) Push = 0;
        else { Push = 1; Direct.Button0down = true; }
    } else if (Direct.Button0down) {
        Button = 0; Push = -1; Direct.Button0down = false;
    }
    if (Direct.mouse.right) {
        Button = 1;
        if (Direct.Button1down) Push = 0;
        else { Push = 1; Direct.Button1down = true; }
    } else if (Direct.Button1down) {
        Button = 1; Push = -1; Direct.Button1down = false;
    }

    if (PapierText !== -1) {
        if (Frage === 0) {
            if (Math.InRect(MousePosition.x, MousePosition.y, Bmp[JA].rcDes)) {
                CursorTyp = CUPFEIL;
                if (Button === 0 && Push === 1) {
                    Frage = 1; Renderer.Textloeschen(TXTPAPIER); PapierText = -1;
                    Guy.Aktiv = false; PlaySound(Sound.CLICK2, 100);
                }
            } else if (Math.InRect(MousePosition.x, MousePosition.y, Bmp[NEIN].rcDes)) {
                CursorTyp = CUPFEIL;
                if (Button === 0 && Push === 1) {
                    Frage = 2; Renderer.Textloeschen(TXTPAPIER); PapierText = -1;
                    Guy.Aktiv = false; PlaySound(Sound.CLICK2, 100);
                }
            } else if (Button === 0 && Push === 1) PlaySound(Sound.CLICK, 100);
        } else if (Button !== -1 && Push === 1) {
            Renderer.Textloeschen(TXTPAPIER); PapierText = -1; Guy.Aktiv = false;
        }
        return;
    }

    Renderer.Textloeschen(TXTTEXTFELD);
    Math.ButtAniAus();
    if (Guy.Aktiv && Button === 0) {
        if (!Math.InRect(MousePosition.x, MousePosition.y, Bmp[BUTTSTOP].rcDes) || Bmp[BUTTSTOP].Phase === -1)
            Button = -1;
    }
    if (Math.InRect(MousePosition.x, MousePosition.y, rcSpielflaeche))
        Math.MouseInSpielflaeche(Button, Push, xDiff, yDiff);
    if (Math.InRect(MousePosition.x, MousePosition.y, rcPanel))
        Math.MouseInPanel(Button, Push);
};

Direct.CheckKey = function CheckKey() {
    const key = code => Direct.keys.has(code);
    const skip = key("Escape") || key("Enter") || key("Space");
    if (Spielzustand === State.LOGO) {
        if (skip) {
            StopSound(Sound.LOGO); Game.NeuesSpiel(false); return 2;
        }
    } else if (Spielzustand === State.INTRO) {
        if (skip) {
            StopSound(Sound.STORM); StopSound(Sound.SWIM); Guy.Aktiv = false;
            for (let x = Guy.Pos.x; x < MAXXKACH; x++) {
                Guy.Pos.x = x; World.Entdecken();
                if (Scape[Guy.Pos.x][Guy.Pos.y].Art !== 1) break;
            }
            Scape[Guy.Pos.x - 2][Guy.Pos.y].Objekt = WRACK;
            Scape[Guy.Pos.x - 2][Guy.Pos.y].ObPos.x = Bmp[WRACK].rcDes.left;
            Scape[Guy.Pos.x - 2][Guy.Pos.y].ObPos.y = Bmp[WRACK].rcDes.top;
            const s = Scape[Guy.Pos.x][Guy.Pos.y], e = EckKoor[s.Typ];
            Guy.PosScreen.x = idiv(s.xScreen + e[0].x + s.xScreen + e[2].x, 2);
            Guy.PosScreen.y = idiv(s.yScreen + e[1].y + s.yScreen + e[3].y, 2);
            RouteStart.x = RouteStart.y = RouteZiel.x = RouteZiel.y = -1;
            Camera.x = Guy.PosScreen.x - idiv(rcSpielflaeche.right, 2);
            Camera.y = Guy.PosScreen.y - idiv(rcSpielflaeche.bottom, 2);
            if (BootsFahrt) World.ChangeBootsFahrt();
            Guy.Zustand = GUYLINKS; Guy.Aktion = Action.NOTHING;
            Spielzustand = State.GAME; Guy.PosAlt.assign(Guy.PosScreen); Game.SaveGame();
            return 1;
        }
    } else if (Spielzustand === State.RESCUED) {
        if (skip) { Spielzustand = State.OUTRO; return 1; }
    } else if (Spielzustand === State.GAME) {
        if (key("ArrowRight")) Camera.x += 10;
        if (key("ArrowLeft")) Camera.x -= 10;
        if (key("ArrowDown")) Camera.y += 10;
        if (key("ArrowUp")) Camera.y -= 10;
        if (key("Escape")) { Guy.AkNummer = 0; Guy.Aktiv = false; Guy.Aktion = Action.QUIT; }
        if (key("F11")) { Guy.AkNummer = 0; Guy.Aktiv = false; Guy.Aktion = Action.RESTART; }
        if (key("KeyG")) { Gitter = !Gitter; World.Generate(); }
        if (key("KeyA")) { LAnimation = !LAnimation; World.Generate(); }
        if (key("KeyS")) {
            if (Soundzustand === 0) Soundzustand = 1;
            else if (Soundzustand === 1) Soundzustand = 0;
        }
    } else if (Spielzustand === State.OUTRO) {
        if (skip) { StopSound(Sound.OUTRO); return 0; }
    }
    return 1;
};


