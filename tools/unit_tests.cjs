#!/usr/bin/env node
const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const storage = new Map();
const context = vm.createContext({
    console,
    window: { addEventListener() {}, close() {} },
    document: { getElementById() { return null; }, createElement() { throw new Error("Canvas im Unit-Test nicht erwartet"); } },
    localStorage: {
        getItem(key) { return storage.has(key) ? storage.get(key) : null; },
        setItem(key, value) { storage.set(key, String(value)); },
        removeItem(key) { storage.delete(key); },
    },
    Audio: class { constructor() { this.paused = true; this.currentTime = 0; } play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } },
    Image: class {},
    requestAnimationFrame() { return 1; }, cancelAnimationFrame() {}, setTimeout, clearTimeout,
});
for (const file of ["constants", "globals", "strings", "surface", "sound", "direct", "routing", "math",
    "world", "action", "game", "world_render", "game_state", "renderer_core", "renderer_panel", "renderer_views"]) {
    vm.runInContext(fs.readFileSync(path.join(root, "web/js", file + ".js"), "utf8"), context, { filename: file + ".js" });
}
const evaluate = expression => vm.runInContext(expression, context);
let count = 0;
function test(name, expression, predicate = () => true) {
    const value = evaluate(expression);
    assert.ok(predicate(value), `${name}: unerwarteter Wert ${JSON.stringify(value)}`);
    console.log(`✅ ${name}`); count++;
}
function near(actual, expected, epsilon = 0.00001) { return Math.abs(actual - expected) <= epsilon; }

test("Auflösung und Bildanzahl", "[MAXX, MAXY, MAXXKACH, MAXYKACH, BILDANZ]", v => v.join(",") === "1280,720,60,60,180");
test("short-Überlauf und Truncation", "[i16(32767),i16(32768),i16(-32769),i16(1.9),i16(-1.9)]", v => v.join(",") === "32767,-32768,32767,1,-1");
test("Ganzzahlige Division gegen Null", "[idiv(3,2),idiv(-3,2),idiv(7,4)]", v => v.join(",") === "1,-1,1");
test("Original-ROUND-Macro", "[ROUND(1.4),ROUND(1.5),ROUND(1.6),ROUND(-1.5),ROUND(2.0)]", v => v.join(",") === "1,2,2,-1,2");
test("MSVC-rand-Sequenz", "srand(1);Array.from({length:10},()=>rand())", v => v.join(",") === "41,18467,6334,26500,19169,15724,11478,29358,26962,24464");
test("ZWEID wird wertbasiert kopiert", "(()=>{const a=new ZWEID(1,2),b=a.copy();b.x=9;a.assign(b);return [a.x,a.y,b.x,b.y];})()", v => v.join(",") === "9,2,9,2");
test("Rechteck grenzen inklusive", "[Math.InRect(1,2,new RECT(1,2,3,4)),Math.InRect(0,2,new RECT(1,2,3,4))]", v => v[0] === true && v[1] === false);
test("Dreieckstest", "[Math.InDreieck(2,1,0,0,10,0,0,10),Math.InDreieck(1,2,0,0,10,0,0,10)]", v => v[0] === true && v[1] === false);

test("InitStructs und isometrische Kartengrenzen", `(()=>{
    Game.InitStructs();
    for(let x=0;x<MAXXKACH;x++)for(let y=0;y<MAXYKACH;y++)Scape[x][y].Hoehe=0;
    Math.CalcKoor();
    return [Scape[0][0].xScreen,Scape[0][0].yScreen,ScapeGrenze.left,ScapeGrenze.top,ScapeGrenze.right,ScapeGrenze.bottom];
})()`, v => v.join(",") === "1652,0,0,0,3358,1696");

test("Ressourcenlimits und Tod", `(()=>{
    Spielzustand=State.GAME;Guy.Aktion=Action.NOTHING;Guy.Resource.fill(50);
    World.AddResource(WASSER,200);World.AddResource(NAHRUNG,-200);World.AddResource(GESUNDHEIT,-100);
    return [...Guy.Resource,Guy.Aktion];
})()`, v => v[0] === 100 && v[1] === 0 && v[2] === 0 && v[3] === 29);

test("AddTime: Uhr, Feld, Feuer, Gesundheit", `(()=>{
    for(let x=0;x<MAXXKACH;x++)for(let y=0;y<MAXYKACH;y++)Scape[x][y]=newSCAPE();
    Spielzustand=State.INTRO;BootsFahrt=false;Stunden=0;Minuten=0;Chance=10;
    Guy.Resource[WASSER]=40;Guy.Resource[NAHRUNG]=40;Guy.Resource[GESUNDHEIT]=50;
    Scape[1][1].Objekt=FELD;Scape[1][1].Phase=0;Bmp[FELD].Anzahl=3;
    Scape[2][2].Objekt=FEUER;Scape[2][2].Timer=0.99;Scape[2][2].Hoehe=2;
    World.AddTime(0,60);
    return [Stunden,Minuten,Scape[1][1].Phase,Scape[2][2].Objekt,Scape[2][2].Timer,Chance,Guy.Resource[GESUNDHEIT]];
})()`, v => v[0] === 1 && v[1] === 0 && near(v[2], 0.3) && v[3] === -1 && v[4] === 0 && v[5] === 4 && near(v[6], 48.8));

test("Rohstofftext in Originalreihenfolge", `(()=>{
    Bmp[ZELT].Rohstoff.fill(0);Bmp[ZELT].Rohstoff[ROHAST]=5;Bmp[ZELT].Rohstoff[ROHBLATT]=5;
    World.MakeRohString(-1,-1,ZELT);return RohString;
})()`, v => v === " -> Ast=5 Blatt=5");

test("Inventar: Axt und Egge", `(()=>{
    Renderer.DrawText=()=>100;Sound.PlaySound=()=>{};Guy.Inventar.fill(0);
    Guy.Inventar[ROHAST]=1;Guy.Inventar[ROHSTEIN]=1;TwoClicks=ROHAST;World.CheckBenutze(ROHSTEIN);
    const axt=Guy.Inventar[ROHAXT];Guy.Inventar[ROHAST]=1;Guy.Inventar[ROHSTEIN]=1;
    TwoClicks=ROHAST;World.CheckBenutze(ROHSTEIN);
    return [axt,Guy.Inventar[ROHEGGE],Guy.Inventar[ROHAST],Guy.Inventar[ROHSTEIN],TwoClicks];
})()`, v => v.join(",") === "1,1,0,0,-1");

test("Inventar: Angel und Schleuder", `(()=>{
    Guy.Inventar.fill(0);Guy.Inventar[ROHAST]=1;Guy.Inventar[ROHLIANE]=1;
    TwoClicks=ROHAST;World.CheckBenutze(ROHLIANE);const angel=Guy.Inventar[ROHANGEL];
    Guy.Inventar[ROHSTEIN]=1;Guy.Inventar[ROHLIANE]=1;TwoClicks=ROHSTEIN;World.CheckBenutze(ROHLIANE);
    return [angel,Guy.Inventar[ROHSCHLEUDER],TwoClicks];
})()`, v => v.join(",") === "1,1,-1");

test("CheckRohstoff verteilt ganzzahlig", `(()=>{
    Guy.Pos.x=1;Guy.Pos.y=1;Guy.Inventar.fill(0);Guy.Inventar[ROHAST]=5;Guy.Inventar[ROHBLATT]=5;
    const s=Scape[1][1];s.Objekt=ZELT;s.AkNummer=2;s.Rohstoff=Array.from(Bmp[ZELT].Rohstoff);
    const ok=World.CheckRohstoff();
    return [ok,Guy.Inventar[ROHAST]+Guy.Inventar[ROHBLATT],s.Rohstoff[ROHAST]+s.Rohstoff[ROHBLATT]];
})()`, v => v.join(",") === "true,9,9");

test("ShortRoute Initialisierung", `(()=>{
    Guy.Pos.x=5;Guy.Pos.y=5;Guy.PosScreen.x=100;Guy.PosScreen.y=200;BootsFahrt=false;Guy.Zustand=GUYLINKS;
    Routing.ShortRoute(120,220);
    return [RouteLaenge,RouteKoor[0].x,RouteKoor[0].y,RouteKoor[1].x,RouteKoor[1].y,Guy.Aktiv,RoutePunkt,Step,Steps];
})()`, v => v.join(",") === "1,100,200,120,220,true,-1,0,0");

test("FindTheWay auf freier Testkarte", `(()=>{
    for(let x=0;x<MAXXKACH;x++)for(let y=0;y<MAXYKACH;y++)Scape[x][y]=newSCAPE();
    for(let x=0;x<6;x++)for(let y=0;y<6;y++)Scape[x][y].Begehbar=true;
    RouteStart.x=1;RouteStart.y=1;RouteZiel.x=3;RouteZiel.y=3;
    const ok=Routing.FindTheWay();let valid=ok&&RouteLaenge>0;
    for(let i=0;i<RouteLaenge;i++)if(!Scape[Route[i].x][Route[i].y].Begehbar)valid=false;
    return [ok,RouteLaenge,valid,Route[0].x,Route[0].y];
})()`, v => v[0] === true && v[1] > 0 && v[2] === true && v[3] === 1 && v[4] === 1);

test("SaveGame/LoadGame Roundtrip", `(()=>{
    Scape[3][4].Typ=7;Scape[3][4].Phase=f32(1.25);Scape[3][4].Objekt=FELD;
    Guy.Pos.x=8;Guy.Pos.y=9;Guy.Resource[WASSER]=f32(42.5);Camera.x=-123;Chance=f32(3.25);
    Bmp[FELD].Phase=2;TextBereich[TXTTEXTFELD].Aktiv=true;Game.SaveGame();
    Scape[3][4].Typ=0;Guy.Pos.x=0;Camera.x=0;Chance=0;Bmp[FELD].Phase=0;
    const ok=Game.LoadGame();
    return [ok,Scape[3][4].Typ,Scape[3][4].Phase,Guy.Pos.x,Guy.Pos.y,Guy.Resource[WASSER],Camera.x,Chance,Bmp[FELD].Phase,TextBereich[TXTTEXTFELD].Aktiv];
})()`, v => v[0] === true && v[1] === 7 && near(v[2], 1.25) && v[3] === 8 && v[4] === 9 && near(v[5], 42.5) && v[6] === -123 && near(v[7], 3.25) && v[8] === 2 && v[9] === true);

test("Originaltexte und Marker", "[Object.keys(STRING_TABLE).length,LoadString(TAGENDE1).includes('/a'),LoadString(GERETTET).includes('/d'),LoadString(BAUEAXT).includes('/z')]", v => v[0] === 141 && v[1] && v[2] && v[3]);

test("Deterministische Inselgenerierung", `(()=>{
    srand(123456);World.Compute(200,600);const first=Scape.flat().map(s=>[s.Typ,s.Hoehe]);
    const land=first.filter(v=>v[1]>0).length;const border=Scape.flat().filter((s,i)=>{
        const x=Math.floor(i/MAXYKACH),y=i%MAXYKACH;return (x<=2||x>=MAXXKACH-2||y<=2||y>=MAXYKACH-2)&&s.Typ!==0;}).length;
    srand(123456);World.Compute(200,600);const second=Scape.flat().map(s=>[s.Typ,s.Hoehe]);
    return [land,border,JSON.stringify(first)===JSON.stringify(second)];
})()`, v => v[0] > 200 && v[0] < 600 && v[1] === 0 && v[2] === true);

console.log(`\n${count} Unit-Tests bestanden.`);

