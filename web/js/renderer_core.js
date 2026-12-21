// Renderer.cpp: Grundfunktionen, Landschaftsobjekte und Spielfigur.
var pi = 3.1415926535;
var gammaRP = 100, gammaGP = 100, gammaBP = 100;

function Fade(RP, GP, BP) {
    RP = i16(RP); GP = i16(GP); BP = i16(BP);
    gammaRP = RP; gammaGP = GP; gammaBP = BP;
    for (let blackloop = 0; blackloop < 256; blackloop++) {
        DDGammaRamp.red[blackloop] = idiv(DDGammaOld.red[blackloop] * RP, 100) & 0xffff;
        DDGammaRamp.green[blackloop] = idiv(DDGammaOld.green[blackloop] * GP, 100) & 0xffff;
        DDGammaRamp.blue[blackloop] = idiv(DDGammaOld.blue[blackloop] * BP, 100) & 0xffff;
    }
    for (const [id, value] of [["gammaR", RP], ["gammaG", GP], ["gammaB", BP]]) {
        const element = document.getElementById(id);
        if (element) element.setAttribute("slope", String(value / 100));
    }
}

function LimitScroll() {
    if (Camera.x < ScapeGrenze.left) Camera.x = i16(ScapeGrenze.left);
    if (Camera.x + rcSpielflaeche.right > ScapeGrenze.right)
        Camera.x = i16(ScapeGrenze.right) - i16(rcSpielflaeche.right);
    if (Camera.y < ScapeGrenze.top) Camera.y = i16(ScapeGrenze.top);
    if (Camera.y + rcSpielflaeche.bottom > ScapeGrenze.bottom)
        Camera.y = i16(ScapeGrenze.bottom) - i16(rcSpielflaeche.bottom);
}

function GetKachel(PosX, PosY) {
    PosX = i16(PosX); PosY = i16(PosY);
    const Erg = new ZWEID();
    for (let y = 0; y < MAXYKACH; y++) for (let x = 0; x < MAXXKACH; x++) {
        const s = Scape[x][y], e = EckKoor[s.Typ];
        if (PosX > s.xScreen && PosX < s.xScreen + KXPIXEL && PosY > s.yScreen && PosY < s.yScreen + KYPIXEL) {
            if (Math.InDreieck(PosX, PosY,
                    s.xScreen + e[0].x, s.yScreen + e[0].y,
                    s.xScreen + e[1].x, s.yScreen + e[1].y,
                    s.xScreen + e[3].x, s.yScreen + e[3].y) ||
                Math.InDreieck(PosX, PosY,
                    s.xScreen + e[2].x, s.yScreen + e[2].y,
                    s.xScreen + e[1].x, s.yScreen + e[1].y,
                    s.xScreen + e[3].x, s.yScreen + e[3].y)) {
                Erg.x = x; Erg.y = y; return Erg;
            }
        }
    }
    Erg.x = -1; Erg.y = -1; return Erg;
}

function RGB2DWORD(r, g, b) {
    r = i32(r) & 255; g = i32(g) & 255; b = i32(b) & 255;
    let Erg;
    if (ddpf.dwRBitMask === 63488) {
        Erg = (r & 0xf8) >> 3; Erg <<= 6; Erg |= (g & 0xfc) >> 2; Erg <<= 5; Erg |= (b & 0xf8) >> 3;
    } else if (ddpf.dwRBitMask === 31744) {
        Erg = (r & 0xf8) >> 3; Erg <<= 5; Erg |= (g & 0xf8) >> 3; Erg <<= 5; Erg |= (b & 0xf8) >> 3;
    } else if (ddpf.dwRBitMask === 16711680) {
        Erg = r & 0xff; Erg <<= 8; Erg |= g & 0xff; Erg <<= 8; Erg |= b & 0xff;
    } else { Erg = 0; MessageBeep(); }
    return Erg >>> 0;
}

function DWORD2RGB(color) {
    color = color >>> 0;
    if (ddpf.dwRBitMask === 63488) {
        rgbStruct.r = (color & 0xf800) >> 8; rgbStruct.g = (color & 0x07e0) >> 3; rgbStruct.b = (color & 0x1f) << 3;
    } else if (ddpf.dwRBitMask === 31744) {
        rgbStruct.r = (color & 0x7c00) >> 7; rgbStruct.g = (color & 0x03e0) >> 2; rgbStruct.b = (color & 0x1f) << 3;
    } else if (ddpf.dwRBitMask === 16711680) {
        rgbStruct.r = (color & 0xff0000) >> 10; rgbStruct.g = (color & 0x00ff00) >> 8; rgbStruct.b = color & 0xff;
    }
}

function Blitten(lpDDSVon, lpDDSNach, Transp) {
    blitSurface(lpDDSVon, lpDDSNach, Boolean(Transp));
}
function PutPixel(x, y, color, surface) { (surface.surface || surface).putPixel(i16(x), i16(y), color); }
function GetPixel(x, y, surface) { (surface.surface || surface).getPixel(i16(x), i16(y)); }

function ZeichneBilder(x, y, i, Ziel, Reverse, Frucht) {
    x = i16(x); y = i16(y); i = i16(i); Frucht = i16(Frucht);
    const Phase = i16(Frucht === -1 ? Bmp[i].Phase : Frucht);
    rcRectsrc.assign(Bmp[i].rcSrc);
    if (!Reverse) rcRectsrc.top += Phase * Bmp[i].Hoehe;
    else rcRectsrc.top = Bmp[i].rcSrc.top + (Bmp[i].Anzahl - 1) * Bmp[i].Hoehe - Phase * Bmp[i].Hoehe;
    rcRectsrc.bottom = rcRectsrc.top + Bmp[i].Hoehe;
    rcRectdes.left = x; rcRectdes.top = y;
    rcRectdes.right = x + Bmp[i].Breite; rcRectdes.bottom = y + Bmp[i].Hoehe;
    Math.CalcRect(Ziel);
    Blitten(Bmp[i].Surface, lpDDSBack, true);
}

function objectSound(index) { return index >= 0 && index < BILDANZ ? Bmp[index].Sound : 0; }

function ZeichneObjekte() {
    for (let y = 0; y < MAXYKACH; y++) for (let x = 0; x < MAXXKACH; x++) {
        const s = Scape[x][y];
        let Guyzeichnen = Guy.Pos.x === x && Guy.Pos.y === y;
        if (!(s.xScreen > Camera.x + rcSpielflaeche.left - KXPIXEL &&
            s.xScreen < Camera.x + rcSpielflaeche.right + KXPIXEL &&
            s.yScreen > Camera.y + rcSpielflaeche.top - KYPIXEL &&
            s.yScreen < Camera.y + rcSpielflaeche.bottom + KYPIXEL &&
            s.Entdeckt && (s.Markiert || s.Objekt !== -1 || Guyzeichnen))) continue;

        if (s.Markiert) {
            worldRect(rcRectsrc, KXPIXEL * s.Typ, 2 * KYPIXEL, KXPIXEL * s.Typ + KXPIXEL, 3 * KYPIXEL);
            worldRect(rcRectdes, s.xScreen - Camera.x, s.yScreen - Camera.y,
                s.xScreen - Camera.x + KXPIXEL, s.yScreen - Camera.y + KYPIXEL);
            Math.CalcRect(rcSpielflaeche); Blitten(lpDDSMisc, lpDDSBack, true);
        }
        if ((s.Objekt !== -1 && LAnimation && s.Objekt <= SCHLEUSE6) || s.Objekt === FELD || s.Objekt === ROHR || s.Objekt === SOS) {
            if (s.Objekt !== -1 && Guy.Pos.x - 1 <= x && x <= Guy.Pos.x + 1 && Guy.Pos.y - 1 <= y && y <= Guy.Pos.y + 1) {
                if (x === Guy.Pos.x && y === Guy.Pos.y) Sound.PlaySound(objectSound(s.Objekt), 100);
                else if (objectSound(s.Objekt) !== objectSound(Scape[Guy.Pos.x][Guy.Pos.y].Objekt))
                    Sound.PlaySound(objectSound(s.Objekt), 90);
            }
            ZeichneBilder(s.xScreen + s.ObPos.x - Camera.x, s.yScreen + s.ObPos.y - Camera.y,
                s.Objekt, rcSpielflaeche, s.Reverse, i16(s.Phase));
        } else {
            if ((s.Objekt >= BAUM1 && s.Objekt <= BAUM4DOWN) || s.Objekt === BAUMGROSS || s.Objekt === FEUER ||
                s.Objekt === WRACK || s.Objekt === WRACK2 || s.Objekt >= ZELT) {
                if (s.Objekt !== -1 && Guy.Pos.x - 1 <= x && x <= Guy.Pos.x + 1 && Guy.Pos.y - 1 <= y && y <= Guy.Pos.y + 1) {
                    if (x === Guy.Pos.x && y === Guy.Pos.y) Sound.PlaySound(objectSound(s.Objekt), 100);
                    else if (objectSound(s.Objekt) !== objectSound(Scape[Guy.Pos.x][Guy.Pos.y].Objekt))
                        Sound.PlaySound(objectSound(s.Objekt), 90);
                }
                if (Guyzeichnen && Guy.PosScreen.y < s.yScreen + s.ObPos.y + objectHeight(s.Objekt)) {
                    ZeichneGuy(); Guyzeichnen = false;
                }
                ZeichneBilder(s.xScreen + s.ObPos.x - Camera.x, s.yScreen + s.ObPos.y - Camera.y,
                    s.Objekt, rcSpielflaeche, false, i16(s.Phase));
            }
        }
        if (Guyzeichnen) ZeichneGuy();
    }
}
function objectHeight(index) { return index >= 0 && index < BILDANZ ? Bmp[index].Hoehe : 0; }

function ZeichneGuy() {
    if (BootsFahrt) {
        if (Guy.Zustand === GUYSCHIFF) {
            ZeichneBilder(Guy.PosScreen.x - 30 - Camera.x, Guy.PosScreen.y - 28 - Camera.y,
                Guy.Zustand, rcSpielflaeche, false, -1);
        } else {
            ZeichneBilder(Guy.PosScreen.x - idiv(Bmp[Guy.Zustand].Breite, 2) - Camera.x,
                Guy.PosScreen.y - idiv(Bmp[Guy.Zustand].Hoehe, 2) - Camera.y,
                Guy.Zustand, rcSpielflaeche, false, -1);
        }
    } else {
        ZeichneBilder(Guy.PosScreen.x - idiv(Bmp[Guy.Zustand].Breite, 2) - Camera.x,
            Guy.PosScreen.y - Bmp[Guy.Zustand].Hoehe - Camera.y,
            Guy.Zustand, rcSpielflaeche, false, -1);
    }
    if (Guy.Aktiv) Sound.PlaySound(Bmp[Guy.Zustand].Sound, 100);
}

function ZeichnePapier() {
    worldRect(rcRectsrc, 0, 0, 464, 77);
    worldRect(rcRectdes, TextBereich[TXTPAPIER].rcText.left - 60, TextBereich[TXTPAPIER].rcText.top - 30,
        TextBereich[TXTPAPIER].rcText.left - 60 + 464, TextBereich[TXTPAPIER].rcText.top - 30 + 77);
    Blitten(lpDDSPapier, lpDDSBack, true);
    rcRectdes.left += 34; rcRectdes.top += 77;
    rcRectdes.bottom = TextBereich[TXTPAPIER].rcText.top + PapierText;
    lpDDSBack.fill(rcRectdes, RGB2DWORD(236, 215, 179));
    worldRect(rcRectsrc, 0, 77, 464, 154);
    rcRectdes.left = TextBereich[TXTPAPIER].rcText.left - 60;
    rcRectdes.top = rcRectdes.bottom - 47;
    rcRectdes.right = rcRectdes.left + 464; rcRectdes.bottom = rcRectdes.top + 77;
    Blitten(lpDDSPapier, lpDDSBack, true);
}

Object.assign(Renderer, { Fade, LimitScroll, GetKachel, RGB2DWORD, DWORD2RGB,
    Blitten, PutPixel, GetPixel, ZeichneBilder, ZeichneObjekte, ZeichneGuy, ZeichnePapier });

