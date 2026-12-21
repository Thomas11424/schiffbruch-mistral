// Renderer.cpp: Spiel-, Intro-, Logo- und Abspannansichten.
function flip() {
    const ctx = lpDDSPrimary.ctx;
    ctx.save();
    ctx.filter = gammaRP === 100 && gammaGP === 100 && gammaBP === 100 ? "none" : "url(#gammaFilter)";
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(lpDDSBack.canvas, 0, 0);
    ctx.restore();
}
function clearBack(color = 0) {
    worldRect(rcRectdes, 0, 0, MAXX, MAXY); lpDDSBack.fill(rcRectdes, color);
}
function drawTextSurface() {
    for (let i = 0; i < TEXTANZ; i++) {
        if (!TextBereich[i].Aktiv) continue;
        rcRectsrc.assign(TextBereich[i].rcText); rcRectdes.assign(TextBereich[i].rcText);
        Blitten(lpDDSSchrift, lpDDSBack, true);
    }
}

function Zeige() {
    worldRect(rcRectsrc, Camera.x + rcSpielflaeche.left, Camera.y + rcSpielflaeche.top,
        Camera.x + rcSpielflaeche.right, Camera.y + rcSpielflaeche.bottom);
    rcRectdes.assign(rcSpielflaeche); Blitten(lpDDSScape, lpDDSBack, false);
    ZeichneObjekte(); ZeichnePanel();

    Textloeschen(TXTTAGESZEIT); TextBereich[TXTTAGESZEIT].Aktiv = true;
    StdString = (Stunden + 6 < 10 ? "0" : "") + (Stunden + 6) + ":" + (Minuten < 10 ? "0" : "") + Minuten;
    DrawString(StdString, i16(TextBereich[TXTTAGESZEIT].rcText.left), i16(TextBereich[TXTTAGESZEIT].rcText.top), 2);
    if (PapierText !== -1) ZeichnePapier();
    drawTextSurface();

    if (Nacht) {
        clearBack(0);
        if (PapierText !== -1) {
            ZeichnePapier(); rcRectsrc.assign(TextBereich[TXTPAPIER].rcText);
            rcRectdes.assign(TextBereich[TXTPAPIER].rcText); Blitten(lpDDSSchrift, lpDDSBack, true);
        }
        Fade(100, 100, 100);
    }
    if (CursorTyp === CUPFEIL) ZeichneBilder(MousePosition.x, MousePosition.y, CursorTyp, rcGesamt, false, -1);
    else ZeichneBilder(MousePosition.x - idiv(Bmp[CursorTyp].Breite, 2),
        MousePosition.y - idiv(Bmp[CursorTyp].Hoehe, 2), CursorTyp, rcGesamt, false, -1);
    flip();
    if (Nacht) Fade(100, 100, 100);
}

function ZeigeIntro() {
    clearBack(0);
    worldRect(rcRectsrc, Camera.x + rcSpielflaeche.left, Camera.y + rcSpielflaeche.top,
        Camera.x + rcSpielflaeche.right, Camera.y + rcSpielflaeche.bottom);
    rcRectdes.assign(rcSpielflaeche); Blitten(lpDDSScape, lpDDSBack, false);
    ZeichneObjekte();
    if (PapierText !== -1) ZeichnePapier();
    drawTextSurface(); flip();
}

function ZeigeAbspann() {
    PlaySound(Sound.OUTRO, 100); clearBack(0);
    if (AbspannZustand === 0) {
        const heading = AbspannListe[AbspannNr][0].Bild;
        ZeichneBilder(idiv(MAXX, 2) - idiv(Bmp[heading].Breite, 2), 100, heading, rcGesamt, false, -1);
        for (let z = 1; z < 10; z++) {
            if (AbspannListe[AbspannNr][z].Aktiv) {
                const bild = AbspannListe[AbspannNr][z].Bild;
                const aktivIndex = Number(AbspannListe[AbspannNr][z].Aktiv);
                const prozent = i16(100 * sin(pi / MAXY * (Bmp[bild].rcDes.top + idiv(Bmp[aktivIndex].Hoehe, 2))));
                AbspannBlt(bild, prozent);
            }
        }
    } else if (AbspannZustand === 1) {
        rcRectsrc.assign(Bmp[AbspannNr].rcSrc);
        rcRectsrc.top += Bmp[AbspannNr].Phase * Bmp[AbspannNr].Hoehe;
        rcRectsrc.bottom = rcRectsrc.top + Bmp[AbspannNr].Hoehe;
        worldRect(rcRectdes, 2, 2, Bmp[AbspannNr].Breite + 2, Bmp[AbspannNr].Hoehe + 2);
        Blitten(Bmp[AbspannNr].Surface, lpDDSBack, true);

        worldRect(rcRectsrc, 0, 0, Bmp[AbspannNr].Breite + 4, Bmp[AbspannNr].Hoehe + 4);
        rcRectdes.left = idiv(MAXX, 2) - idiv(rcRectsrc.right * 10, 2);
        rcRectdes.top = idiv(MAXY, 2) - idiv(rcRectsrc.bottom * 10, 2);
        rcRectdes.right = rcRectdes.left + rcRectsrc.right * 10;
        rcRectdes.bottom = rcRectdes.top + rcRectsrc.bottom * 10;
        Blitten(lpDDSBack, lpDDSBack, false);

        worldRect(rcRectsrc, 100, 2, 100 + Bmp[AbspannNr].Breite + 2, Bmp[AbspannNr].Hoehe + 2);
        worldRect(rcRectdes, 2, 2, Bmp[AbspannNr].Breite + 2, Bmp[AbspannNr].Hoehe + 2);
        Blitten(lpDDSBack, lpDDSBack, false);
    }
    flip();
}

function ZeigeLogo() {
    clearBack(0);
    worldRect(rcRectsrc, 0, 0, 500, 500);
    worldRect(rcRectdes, idiv(MAXX, 2) - 250, idiv(MAXY, 2) - 250, idiv(MAXX, 2) + 250, idiv(MAXY, 2) + 250);
    Blitten(lpDDSLogo, lpDDSBack, false); PlaySound(Sound.LOGO, 100); flip();
}

function AbspannBlt(Bild, Prozent) {
    Bild = i16(Bild); Prozent = i16(Prozent);
    const surface = Bmp[Bild].Surface;
    const source = surface.ctx.getImageData(0, 0, surface.width, surface.height);
    const destination = lpDDSBack.ctx.getImageData(0, 0, MAXX, MAXY);
    for (let x = 0; x < Bmp[Bild].Breite; x++) for (let y = 0; y < Bmp[Bild].Hoehe; y++) {
        const dx = x + Bmp[Bild].rcDes.left, dy = y + Bmp[Bild].rcDes.top;
        if (dx >= MAXX || dx <= 0 || dy >= MAXY || dy <= 0) continue;
        const index = dy * MAXX + dx;
        const rgbalt = readDataRGB(destination.data, index, MAXX, dx, dy);
        const rgb = readDataRGB(source.data, 0, surface.width,
            x + Bmp[Bild].rcSrc.left, y + Bmp[Bild].rcSrc.top);
        if (rgb.r === 0 && rgb.g === 0 && rgb.b === 0) continue;
        writeDataColor(destination.data, index, RGB2DWORD(
            rgbalt.r + idiv((rgb.r - rgbalt.r) * Prozent, 100),
            rgbalt.g + idiv((rgb.g - rgbalt.g) * Prozent, 100),
            rgbalt.b + idiv((rgb.b - rgbalt.b) * Prozent, 100)));
    }
    lpDDSBack.ctx.putImageData(destination, 0, 0);
}

Object.assign(Renderer, { Zeige, ZeigeIntro, ZeigeAbspann, ZeigeLogo, AbspannBlt });

