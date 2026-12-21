import { spawn } from "node:child_process";
import { writeFile, rm } from "node:fs/promises";
const root = new URL("../", import.meta.url).pathname;
const movementOnly = process.env.MOVEMENT_ONLY === "1";
const profile = root + "tools/chrome-profile-3";
if (!process.env.REUSE) await rm(profile, { recursive: true, force: true });
const chrome = spawn(process.env.CHROMIUM || "chromium", ["--headless", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
    "--remote-debugging-port=9444", `--user-data-dir=${profile}`, "--window-size=1280,863", "about:blank"],
    { stdio: ["ignore", "ignore", "pipe"] });
let chromeLog = "";
chrome.stderr.on("data", data => { chromeLog += data.toString(); });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let ws;
try {
    let targets;
    for (let i = 0; i < 100; i++) {
        try { targets = await (await fetch("http://127.0.0.1:9444/json/list")).json(); break; }
        catch { await sleep(100); }
    }
    if (!targets) throw new Error("Chromium DevTools nicht erreichbar");
    const page = targets.find(target => target.type === "page");
    ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    let serial = 0;
    const pending = new Map(), events = [];
    ws.onmessage = event => {
        const message = JSON.parse(event.data);
        if (message.id) {
            const item = pending.get(message.id);
            if (item) { pending.delete(message.id); message.error ? item.reject(message.error) : item.resolve(message.result); }
        } else {
            events.push(message);
            if (message.method === "Runtime.exceptionThrown") console.error("EXCEPTION", JSON.stringify(message.params));
            if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error")
                console.error("CONSOLE", JSON.stringify(message.params));
        }
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
        const id = ++serial; pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async expression => {
        const result = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
        if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
        return result.result.value;
    };
    const waitFor = async (expression, timeout = 30000) => {
        const start = Date.now();
        while (Date.now() - start < timeout) {
            try { if (await evaluate(expression)) return; } catch {}
            await sleep(200);
        }
        throw new Error("Timeout: " + expression);
    };
    const key = async (code, key, vk) => {
        await send("Input.dispatchKeyEvent", { type: "keyDown", code, key, windowsVirtualKeyCode: vk });
        await sleep(600);
        await send("Input.dispatchKeyEvent", { type: "keyUp", code, key, windowsVirtualKeyCode: vk });
    };
    const screenshot = async name => {
        const result = await send("Page.captureScreenshot", { format: "png" });
        await writeFile(root + "tools/" + name, Buffer.from(result.data, "base64"));
    };

    await send("Page.enable"); await send("Runtime.enable"); await send("Log.enable");
    await send("Network.enable"); await send("Network.setCacheDisabled", { cacheDisabled: true });
    await send("Page.navigate", { url: process.env.GAME_URL || "http://127.0.0.1:8001/" });
    await waitFor("document.getElementById('start-game') !== null");
    if (await evaluate("globalThis.Schiffbruch?.Application.running === true"))
        throw new Error("Spiel startet vor Bestätigung des Herkunftshinweises");
    if (!await evaluate(`(() => {
        const welcome = document.getElementById('welcome');
        return !welcome.hidden && welcome.textContent.includes('Oneshot mit Mistral 5 Flash') &&
            !!welcome.querySelector('a[href="https://github.com/eXpl0it3r/Schiffbruch"]') &&
            document.getElementById('game').hidden;
    })()`)) throw new Error("Herkunftshinweis vor dem Spielstart fehlt");
    await evaluate("document.getElementById('start-game').click()");
    await waitFor("globalThis.Schiffbruch?.Application.ready === true", 30000);
    if (!await evaluate("document.getElementById('welcome').hidden && !document.getElementById('game').hidden"))
        throw new Error("Startseite wechselt nicht zum Spiel");
    await sleep(1400);
    await screenshot("logo.png");
    console.log("LOGO", await evaluate("({ state: Spielzustand, width: lpDDSPrimary.width, height: lpDDSPrimary.height })"));
    await key("Enter", "Enter", 13);
    await waitFor("Spielzustand === State.INTRO || Spielzustand === State.GAME", 120000);
    await sleep(500);
    await screenshot("intro.png");
    console.log("NEUES SPIEL", await evaluate(`({
        state: Spielzustand, action: Guy.Aktion, pos: [Guy.Pos.x, Guy.Pos.y],
        discovered: Scape.flat().filter(s => s.Entdeckt).length,
        land: Scape.flat().filter(s => s.Hoehe > 0).length,
        rivers: Scape.flat().filter(s => s.Objekt >= FLUSS1 && s.Objekt <= SCHLEUSE6).length,
        trees: Scape.flat().filter(s => s.Objekt >= BAUM1 && s.Objekt <= BAUMGROSS).length,
        treasure: [SchatzPos.x, SchatzPos.y]
    })`));
    if (await evaluate("Spielzustand === State.INTRO")) await key("Enter", "Enter", 13);
    await waitFor("Spielzustand === State.GAME", 20000);
    await sleep(500);
    await screenshot("game.png");
    await evaluate("HauptMenue=Menu.NONE;PapierText=-1;Frage=-1;");
    const button = await evaluate(`(() => {
        const r = lpDDSPrimary.canvas.getBoundingClientRect();
        return { x: r.left + (Bmp[BUTTAKTION].rcDes.left + 10) * r.width / MAXX,
                 y: r.top + (Bmp[BUTTAKTION].rcDes.top + 10) * r.height / MAXY };
    })()`);
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...button });
    await send("Input.dispatchMouseEvent", { type: "mousePressed", ...button, button: "left", buttons: 1, clickCount: 1 });
    await sleep(600);
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", ...button, button: "left", buttons: 0, clickCount: 1 });
    await sleep(250);
    console.log("MENUE", await evaluate("({ menu: HauptMenue, expected: Menu.ACTION })"));
    console.log("SAVE", await evaluate("Game.SaveGame(); ({ present: !!localStorage.getItem('save.dat'), loaded: Game.LoadGame() })"));
    await screenshot("menu.png");
    if (!movementOnly) {
    await evaluate("PapierText=Renderer.DrawText(GERETTET,TXTPAPIER,1)");
    await sleep(300); await screenshot("paper.png");
    console.log("TEXTE", await evaluate(`(() => {
        Game.SaveGame(); const fixture=localStorage.getItem(SAVE_KEY); let count=0,min=Infinity,max=0;
        for (const id of Object.keys(STRING_TABLE).map(Number)) {
            const height=Renderer.DrawText(id,TXTPAPIER,1);count++;
            min=Math.min(min,height);max=Math.max(max,height);
        }
        localStorage.setItem(SAVE_KEY,fixture);Game.InitStructs();Game.LoadGame();
        PapierText=-1;Frage=-1;
        return {count,min,max};
    })()`));
    await evaluate("Renderer.DrawSchatzkarte()"); await sleep(300); await screenshot("treasure.png");
    await evaluate(`(() => {
        Game.InitStructs();Game.LoadGame();Nacht=true;
        PapierText=Renderer.DrawText(TAGENDE2,TXTPAPIER,1);Renderer.Fade(25,25,35);Renderer.Zeige();
    })()`); await sleep(300); await screenshot("night.png");
    await evaluate(`(() => {
        Renderer.Fade(100,100,100);Nacht=false;PapierText=-1;Game.InitStructs();Game.LoadGame();
        Spielzustand=State.OUTRO;AbspannNr=0;AbspannZustand=0;Renderer.ZeigeAbspann();Math.AbspannCalc();
    })()`); await sleep(300); await screenshot("outro.png");

    }
    const actionResults = await evaluate(`(() => {
        const fixture=localStorage.getItem(SAVE_KEY),results=[];
        const events=[Action.INTRO,Action.RESCUED,Action.SEARCH,Action.EAT,Action.DRINK,Action.LOG,Action.FISH,Action.LIGHT,
            Action.LOOKOUT,Action.TREASURE,Action.FIELD,Action.TENT,Action.BOAT,Action.PIPE,Action.SOS_SIGN,
            Action.FIREPLACE,Action.HOUSE1,Action.HOUSE2,Action.HOUSE3,Action.SLEEP,Action.DESTROY,
            Action.CANCEL,Action.QUIT,Action.RESTART,Action.DAY_RESTART,Action.DEATH,Action.DAY_END,
            Action.UNDOCK,Action.DOCK,Action.SLINGSHOT].filter(event => ${movementOnly ? "event===Action.INTRO||event===Action.RESCUED" : "true"});
        for (const event of events) {
            localStorage.setItem(SAVE_KEY,fixture);Game.InitStructs();Game.LoadGame();
            Spielzustand=State.INTRO;Guy.Aktiv=false;Guy.AkNummer=0;Guy.Aktion=event;
            Guy.Resource.fill(100);Guy.Inventar.fill(10);BootsFahrt=false;Chance=0;
            PapierText=-1;TwoClicks=-1;RouteLaenge=0;RoutePunkt=-1;Step=0;Steps=0;
            Frage=event===Action.DEATH?2:-1;SchatzGef=false;SchatzPos.assign(Guy.Pos);
            Guy.PosAlt.assign(Guy.PosScreen);
            if(event===Action.INTRO||event===Action.RESCUED){
                for(let x=0;x<MAXXKACH;x++)for(let y=0;y<MAXYKACH;y++){
                    Scape[x][y]=newSCAPE();Scape[x][y].Entdeckt=true;Scape[x][y].LaufZeit=1;
                    Scape[x][y].Art=event===Action.INTRO?1:0;
                    Scape[x][y].Objekt=event===Action.INTRO?MEERWELLEN:-1;
                    Scape[x][y].Begehbar=true;
                }
                Math.CalcKoor();
                if(event===Action.INTRO){
                    for(let x=10;x<MAXXKACH;x++)for(let y=0;y<MAXYKACH;y++){
                        Scape[x][y].Art=0;Scape[x][y].Objekt=-1;Scape[x][y].Begehbar=false;
                    }
                    Guy.Pos.x=1;BootsFahrt=true;Guy.Zustand=GUYSCHIFF;
                }else{
                    for(let x=20;x<MAXXKACH;x++)for(let y=0;y<MAXYKACH;y++){
                        Scape[x][y].Art=1;Scape[x][y].Objekt=MEERWELLEN;Scape[x][y].Begehbar=false;
                    }
                    Guy.Pos.x=10;BootsFahrt=false;Guy.Zustand=GUYLINKS;
                }
                Guy.Pos.y=30;
                const cs=Scape[Guy.Pos.x][Guy.Pos.y],ce=EckKoor[cs.Typ];
                Guy.PosScreen.x=idiv(cs.xScreen+ce[0].x+cs.xScreen+ce[2].x,2);
                Guy.PosScreen.y=idiv(cs.yScreen+ce[1].y+cs.yScreen+ce[3].y,2);
                Guy.PosAlt.assign(Guy.PosScreen);LastBild=100;Bild=0;
            }
            for(let i=BUTTGITTER;i<=BUTTDESTROY;i++)Bmp[i].Phase=0;
            const s=Scape[Guy.Pos.x][Guy.Pos.y];
            s.Typ=0;s.Art=0;s.Objekt=-1;s.Phase=-1;s.AkNummer=0;s.Begehbar=true;
            switch(event) {
                case Action.SEARCH: case Action.EAT:
                    s.Objekt=BUSCH;s.Phase=Bmp[BUSCH].Anzahl-1;break;
                case Action.DRINK: case Action.FISH: s.Objekt=FLUSS1;s.Phase=0;break;
                case Action.LOG: case Action.SLINGSHOT: s.Objekt=BAUM1;s.Phase=0;break;
                case Action.LIGHT: s.Objekt=FEUERSTELLE;s.Phase=0;break;
                case Action.FIELD: s.Art=4;break;
                case Action.BOAT: s.Art=2;Scape[Guy.Pos.x-1][Guy.Pos.y].Art=1;break;
                case Action.HOUSE1: s.Objekt=BAUMGROSS;s.Phase=0;break;
                case Action.HOUSE2: s.Objekt=HAUS1;s.Phase=0;break;
                case Action.HOUSE3: s.Objekt=HAUS2;s.Phase=0;break;
                case Action.SLEEP: case Action.DAY_END: s.Objekt=ZELT;s.Phase=0;break;
                case Action.DESTROY: s.Objekt=SOS;s.Phase=0;break;
                case Action.UNDOCK:
                    s.Art=2;s.Objekt=BOOT;s.Phase=0;Scape[Guy.Pos.x-1][Guy.Pos.y].Art=1;break;
                case Action.DOCK:
                    BootsFahrt=true;s.Art=1;Scape[Guy.Pos.x-1][Guy.Pos.y].Art=0;
                    Scape[Guy.Pos.x-1][Guy.Pos.y].Objekt=-1;break;
            }
            let steps=0,error="";
            try {
                while(steps<30&&Guy.Aktion===event){
                    Action.handler(Guy.Aktion);steps++;
                    if(event===Action.INTRO||event===Action.RESCUED){
                        if(PapierText!==-1){PapierText=-1;Guy.Aktiv=false;if(Frage===0)Frage=1;}
                        const walking=(Guy.Zustand>=GUYLINKS&&Guy.Zustand<=GUYUNTEN)||
                            (Guy.Zustand>=GUYBOOTLINKS&&Guy.Zustand<=GUYBOOTUNTEN)||
                            Guy.Zustand===GUYSCHIFF||Guy.Zustand===GUYSCHWIMMEN;
                        if(Guy.Aktiv&&walking){
                            let guard=0;
                            while(Guy.Aktiv&&guard<20000){Bild=i16(Bild+1);Math.CalcGuyKoor();guard++;}
                            if(Guy.Aktiv){error="Bewegungslimit";break;}
                        }else Guy.Aktiv=false;
                    }else Guy.Aktiv=false;
                }
                if(steps>=30&&Guy.Aktion===event)error="Schrittlimit";
            } catch(e) { error=e.stack||e.message; }
            results.push([event,steps,Guy.Aktion,error]);
        }
        localStorage.setItem(SAVE_KEY,fixture);Game.InitStructs();Game.LoadGame();World.Generate();
        Spielzustand=State.GAME;PapierText=-1;Frage=-1;
        return results;
    })()`);
    console.log("ACTIONS", JSON.stringify(actionResults));
    if (actionResults.some(result => result[3] || result[1] >= 30)) process.exitCode = 1;

    const exceptions = events.filter(event => event.method === "Runtime.exceptionThrown");
    console.log("BROWSER_ERRORS", exceptions.length);
    if (exceptions.length) process.exitCode = 1;
    await send("Browser.close");
} catch (error) {
    console.error("TEST FEHLGESCHLAGEN", error);
    process.exitCode = 1;
} finally {
    if (ws) ws.close();
    try { chrome.kill("SIGTERM"); } catch {}
    await sleep(200);
    if (process.exitCode) console.error(chromeLog.slice(-5000));
}

