#!/usr/bin/env node
const fs = require("node:fs"), vm = require("node:vm"), path = require("node:path");
const root = path.resolve(__dirname, ".."), storage = new Map();
const context = vm.createContext({ console,
    window: { addEventListener() {}, close() {} },
    document: { getElementById() { return null; }, createElement() { throw new Error("Canvas unerwartet"); } },
    localStorage: { getItem(k) { return storage.get(k) || null; }, setItem(k, v) { storage.set(k, String(v)); } },
    Audio: class { play() { return Promise.resolve(); } pause() {} }, Image: class {},
    requestAnimationFrame() { return 1; }, cancelAnimationFrame() {}, setTimeout, clearTimeout,
});
for (const file of ["constants","globals","strings","surface","sound","direct","routing","math","world","action",
    "game","world_render","game_state","renderer_core","renderer_panel","renderer_views"]) {
    vm.runInContext(fs.readFileSync(path.join(root,"web/js",file+".js"),"utf8"),context,{filename:file+".js"});
}
vm.runInContext(`
function runMovement(event) {
    Game.InitStructs();Renderer.DrawText=()=>100;Sound.PlaySound=()=>{};
    Spielzustand=State.INTRO;Guy.Aktiv=false;Guy.AkNummer=0;Guy.Aktion=event;
    Guy.Resource.fill(100);Guy.Inventar.fill(10);Chance=0;PapierText=-1;TwoClicks=-1;
    RouteLaenge=0;RoutePunkt=-1;Step=0;Steps=0;Frage=-1;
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
    let steps=0,error="";
    try{
        while(steps<30&&Guy.Aktion===event){
            Action.handler(Guy.Aktion);steps++;
            if(PapierText!==-1){PapierText=-1;Guy.Aktiv=false;if(Frage===0)Frage=1;}
            const walking=(Guy.Zustand>=GUYLINKS&&Guy.Zustand<=GUYUNTEN)||
                (Guy.Zustand>=GUYBOOTLINKS&&Guy.Zustand<=GUYBOOTUNTEN)||
                Guy.Zustand===GUYSCHIFF||Guy.Zustand===GUYSCHWIMMEN;
            if(Guy.Aktiv&&walking){
                let guard=0;
                while(Guy.Aktiv&&guard<20000){Bild=i16(Bild+1);Math.CalcGuyKoor();guard++;}
                if(Guy.Aktiv){error="Bewegungslimit";break;}
            }else Guy.Aktiv=false;
        }
    }catch(e){error=e.stack;}
    return {steps,action:Guy.Aktion,state:Spielzustand,pos:[Guy.Pos.x,Guy.Pos.y],route:[RouteLaenge,RoutePunkt],error};
}
`, context);
for (const event of ["INTRO", "RESCUED"]) {
    const result = vm.runInContext(`runMovement(Action.${event})`, context);
    console.log(event, JSON.stringify(result, null, 2));
    if (result.error || result.steps !== (event === "INTRO" ? 5 : 9)) process.exitCode = 1;
}
