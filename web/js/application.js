// Application.cpp: Initialisierung und zentrale Spielschleife.
const Application = {
    running: false,
    ready: false,
    m_time: Math.floor(Date.now() / 1000),
    frameHandle: null,
    delayHandle: null,
};

Application.schedule = function schedule(delay = 0) {
    if (!Application.running) return;
    if (delay > 0) {
        Application.delayHandle = setTimeout(() => {
            if (Application.running) Application.frameHandle = requestAnimationFrame(Application.Frame);
        }, delay);
    } else {
        Application.frameHandle = requestAnimationFrame(Application.Frame);
    }
};

Application.Close = function Close() {
    Application.running = false;
    if (Application.frameHandle !== null) cancelAnimationFrame(Application.frameHandle);
    if (Application.delayHandle !== null) clearTimeout(Application.delayHandle);
    for (const player of Sound.sound_players) if (player) { player.pause(); player.currentTime = 0; }
    Direct.finiObjects();
    window.close();
};

Application.Frame = function Frame() {
    if (!Application.running) return;
    Bild = i16(Bild + 1);
    const Zeitsave = Math.floor(Date.now() / 1000);
    if (Application.m_time + 5 < Zeitsave) {
        Application.m_time = Zeitsave;
        LastBild = i16(idiv(LastBild + idiv(Bild, 5), 2));
        Bild = 0;
        if (LastBild === 0) LastBild = 50;
    }

    if (Spielzustand === State.LOGO) {
        if (Direct.CheckKey() === 2) { Application.schedule(1000); return; }
        Renderer.ZeigeLogo();
    } else if (Spielzustand === State.INTRO || Spielzustand === State.RESCUED) {
        if (Direct.CheckKey() === 0) { Application.Close(); return; }
        Math.Animationen();
        if (!Guy.Aktiv) Action.handler(Guy.Aktion);
        Renderer.ZeigeIntro();
    } else if (Spielzustand === State.GAME) {
        lpDDSPrimary.canvas.style.cursor = "none";
        if (Stunden >= 12 && Minuten !== 0 && Guy.Aktion !== Action.DAY_END) {
            if (Guy.Aktion === Action.LOOKOUT) Chance = f32(Chance - (1 + Scape[Guy.Pos.x][Guy.Pos.y].Hoehe));
            Guy.Aktiv = false; Guy.AkNummer = 0; Guy.Aktion = Action.DAY_END;
        }
        World.CheckSpzButton();
        Direct.CheckMouse();
        if (Direct.CheckKey() === 0) { Application.Close(); return; }
        Renderer.LimitScroll();
        Math.Animationen();
        if (!Guy.Aktiv) Action.handler(Guy.Aktion);
        Renderer.Zeige();
    } else if (Spielzustand === State.OUTRO) {
        if (Direct.CheckKey() === 0) { Application.Close(); return; }
        Math.AbspannCalc();
        Renderer.ZeigeAbspann();
    }
    Application.schedule();
};

Application.run = async function run() {
    if (Application.running) return;
    Application.running = true;
    Application.m_time = Math.floor(Date.now() / 1000);
    Sound.Init(); Soundzustand = 1;
    await Direct.InitDDraw();
    Spielzustand = State.LOGO;
    Game.InitWaves();
    srand(Math.floor(Date.now() / 1000));
    Application.ready = true;
    Application.schedule(1000);
};

globalThis.Schiffbruch = { Application, Game, World, Action, Math, Routing, Renderer, Direct, Sound };
document.getElementById("start-game").addEventListener("click", async () => {
    const button = document.getElementById("start-game");
    const canvas = document.getElementById("game");
    const errorMessage = document.getElementById("start-error");
    button.disabled = true;
    button.textContent = "Spiel wird geladen …";
    errorMessage.hidden = true;
    canvas.hidden = false;
    try {
        await Application.run();
        document.getElementById("welcome").hidden = true;
        canvas.focus();
    } catch (error) {
        Application.running = false;
        console.error("Schiffbruch konnte nicht gestartet werden:", error);
        canvas.hidden = true;
        errorMessage.textContent = "Das Spiel konnte nicht geladen werden. Bitte lade die Seite neu und versuche es erneut.";
        errorMessage.hidden = false;
        button.textContent = "Laden fehlgeschlagen";
    }
});
