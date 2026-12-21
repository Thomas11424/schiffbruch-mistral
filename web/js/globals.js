// Globale Daten und C++-Kompatibilität, entsprechend types.hpp/globals.cpp.
const NativeMath = globalThis.Math;
const Math = Object.create(NativeMath);
const Game = {}, World = {}, Routing = {}, Renderer = {}, Direct = {};

function i16(value) {
    const n = NativeMath.trunc(Number(value) || 0);
    return ((n + 32768) % 65536 + 65536) % 65536 - 32768;
}
function i32(value) { return NativeMath.trunc(Number(value) || 0) | 0; }
function idiv(a, b) { return i32(a / b); }
function f32(value) { return NativeMath.fround(Number(value) || 0); }
function ROUND(s) { return i16(i16(s - 0.5) === i16(s) ? s + 1 : s); }
function abs(value) { return NativeMath.abs(value); }
function sin(value) { return NativeMath.sin(value); }
function cos(value) { return NativeMath.cos(value); }

let randState = 1;
function srand(seed) { randState = seed >>> 0; }
function rand() {
    randState = (NativeMath.imul(randState, 214013) + 2531011) >>> 0;
    return (randState >>> 16) & 0x7fff;
}
function makeArray(length, factory) { return Array.from({ length }, factory); }
function make2D(x, y, factory) { return makeArray(x, () => makeArray(y, factory)); }

class RECT {
    constructor(left = 0, top = 0, right = 0, bottom = 0) {
        this.left = i32(left); this.top = i32(top);
        this.right = i32(right); this.bottom = i32(bottom);
    }
    assign(other) {
        this.left = i32(other.left); this.top = i32(other.top);
        this.right = i32(other.right); this.bottom = i32(other.bottom);
        return this;
    }
    copy() { return new RECT(this.left, this.top, this.right, this.bottom); }
}
class ZWEID {
    constructor(x = 0, y = 0) { this.x = x; this.y = y; }
    get x() { return this._x; } set x(value) { this._x = i16(value); }
    get y() { return this._y; } set y(value) { this._y = i16(value); }
    assign(other) { this.x = other.x; this.y = other.y; return this; }
    copy() { return new ZWEID(this.x, this.y); }
}
class RGBSTRUCT {
    constructor(r = 0, g = 0, b = 0) { this.r = r; this.g = g; this.b = b; }
    get r() { return this._r; } set r(v) { this._r = i32(v) & 255; }
    get g() { return this._g; } set g(v) { this._g = i32(v) & 255; }
    get b() { return this._b; } set b(v) { this._b = i32(v) & 255; }
    assign(o) { this.r = o.r; this.g = o.g; this.b = o.b; return this; }
    copy() { return new RGBSTRUCT(this.r, this.g, this.b); }
}
function newBMP() {
    return {
        Surface: null, Animation: false, Anzahl: 0, Phase: 0,
        rcSrc: new RECT(), rcDes: new RECT(), Breite: 0, Hoehe: 0,
        Geschwindigkeit: 0, Sound: 0, Rohstoff: new Array(BILDANZ).fill(0),
        AkAnzahl: 0, First: true,
    };
}
function newSCAPE() {
    return {
        Typ: 0, Art: 0, Hoehe: 0, Markiert: false, xScreen: 0, yScreen: 0,
        Begehbar: false, Entdeckt: false, LaufZeit: 0, Objekt: 0,
        Reverse: false, ObPos: new ZWEID(), Phase: 0, AkNummer: 0,
        GPosAlt: new ZWEID(), Rohstoff: new Array(BILDANZ).fill(0), Timer: 0,
    };
}
function newTextbereich() { return { Aktiv: false, rcText: new RECT() }; }

var Spielzustand = 0, LAnimation = true, Gitter = false;
var ScapeGrenze = new RECT(), CursorTyp = 0, RouteLaenge = 0, RoutePunkt = 0;
var Bild = 0, LastBild = 0, rcRectdes = new RECT(), rcRectsrc = new RECT();
var Tag = 0, Stunden = 0, Minuten = 0, StdString = "", RohString = "";
var PapierText = 0, HauptMenue = 0, TwoClicks = 0, Chance = 0;
var BootsFahrt = false, Nacht = false, Soundzustand = 0, Frage = 0;
var AbspannNr = 0, AbspannZustand = 0, SchatzGef = false, Step = 0, Steps = 0;

var rcGesamt = new RECT(0, 0, MAXX, MAXY);
var rcSpielflaeche = new RECT(0, 0, MAXX - 195, MAXY - 20);
var rcPanel = new RECT(MAXX - 205, 0, MAXX, MAXY);
var rcKarte = new RECT(MAXX - 158, 27, MAXX - 158 + MAXXKACH * 2, 27 + (MAXYKACH + 13) * 2);
var EckKoor = [
    [[-1,29],[26,15],[54,30],[27,44]], [[-1,13],[26,15],[54,30],[27,28]],
    [[-1,29],[26,15],[54,14],[27,28]], [[-1,29],[26,-1],[54,14],[27,44]],
    [[-1,13],[26,-1],[54,30],[27,44]], [[-1,13],[26,15],[54,30],[27,44]],
    [[-1,29],[26,15],[54,30],[27,28]], [[-1,29],[26,15],[54,14],[27,44]],
    [[-1,29],[26,-1],[54,30],[27,44]], [[-1,13],[26,-1],[54,14],[27,44]],
    [[-1,13],[26,-1],[54,30],[27,28]], [[-1,13],[26,15],[54,14],[27,28]],
    [[-1,29],[26,-1],[54,14],[27,28]],
].map(t => t.map(p => new ZWEID(p[0], p[1])));

var TextBereich = makeArray(TEXTANZ, newTextbereich);
var Camera = new ZWEID(), MousePosition = new ZWEID();
var RouteZiel = new ZWEID(), RouteStart = new ZWEID(), SchatzPos = new ZWEID();
var Route = makeArray(MAXXKACH * MAXYKACH, () => new ZWEID());
var RouteKoor = makeArray(2 * MAXXKACH * MAXYKACH, () => new ZWEID());
var rgbStruct = new RGBSTRUCT();
var Guy = {
    Aktiv: false, Aktion: 0, Pos: new ZWEID(), PosAlt: new ZWEID(),
    PosScreen: new ZWEID(), Zustand: 0, AkNummer: 0,
    Resource: new Array(3).fill(0), Inventar: new Array(BILDANZ).fill(0),
};
var Bmp = makeArray(BILDANZ, newBMP);
var Wav = makeArray(25, () => ({ Dateiname: "", Loop: false, Volume: 0 }));
var AbspannListe = make2D(10, 10, () => ({ Aktiv: false, Bild: 0 }));
var Scape = make2D(MAXXKACH, MAXYKACH, newSCAPE);
// Die Referenz greift an wenigen Rändern über das Array hinaus (UB). Gültige
// Zugriffe bleiben unverändert; ungültige lesen eine frische Null-Kachel.
function scapeIndex(property) {
    return typeof property === "string" && /^-?\d+$/.test(property) ? Number(property) : null;
}
Scape = new Proxy(Scape.map(column => new Proxy(column, {
    get(target, property, receiver) {
        const index = scapeIndex(property);
        if (index !== null && (index < 0 || index >= MAXYKACH)) return newSCAPE();
        return Reflect.get(target, property, receiver);
    },
})), {
    get(target, property, receiver) {
        const index = scapeIndex(property);
        if (index !== null && (index < 0 || index >= MAXXKACH)) {
            return new Proxy({}, { get: () => newSCAPE() });
        }
        return Reflect.get(target, property, receiver);
    },
});
Bmp = new Proxy(Bmp, {
    get(target, property, receiver) {
        const index = scapeIndex(property);
        if (index !== null && (index < 0 || index >= BILDANZ)) return newBMP();
        return Reflect.get(target, property, receiver);
    },
});

var lpDDSPrimary = null, lpDDSBack = null, lpDDSMisc = null, lpDDSPanel = null;
var lpDDSGuyAni = null, lpDDSAnimation = null, lpDDSKarte = null;
var lpDDSSchrift = null, lpDDSSchrift1 = null, lpDDSSchrift2 = null;
var lpDDSTextFeld = null, lpDDSPapier = null, lpDDSBaum = null, lpDDSBau = null;
var lpDDSCredits = null, lpDDSLogo = null, lpDDSCursor = null;
var lpDDSButtons = null, lpDDSInventar = null, lpDDSScape = null, lpDDSSchatzkarte = null;
var ddbltfx = { dwFillColor: 0 }, ddpf = { dwRBitMask: 16711680 };
var ddsd = {}, ddsd2 = {}, g_hInst = null;
var DDGammaRamp = { red: new Array(256).fill(0), green: new Array(256).fill(0), blue: new Array(256).fill(0) };
var DDGammaOld = { red: new Array(256).fill(0), green: new Array(256).fill(0), blue: new Array(256).fill(0) };

function PlaySound(sound, volume) { return Sound.PlaySound(sound, volume); }
function StopSound(sound) { return Sound.StopSound(sound); }
function MessageBeep() { if (Direct.MessageBeep) Direct.MessageBeep(); }

