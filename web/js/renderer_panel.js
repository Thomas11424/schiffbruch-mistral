// Renderer.cpp: Panel, Inventar und Anzeigen.
function drawPanelBmp(i, area = rcPanel, position = i) {
    ZeichneBilder(i16(Bmp[position].rcDes.left), i16(Bmp[position].rcDes.top), i, area, false, -1);
}

function ZeichnePanel() {
    worldRect(rcRectsrc, 0, 0, 2 * MAXXKACH, 2 * MAXYKACH);
    rcRectdes.assign(rcKarte); Blitten(lpDDSKarte, lpDDSBack, false);
    worldRect(rcRectdes, rcKarte.left + 2 * Guy.Pos.x, rcKarte.top + 2 * Guy.Pos.y,
        rcKarte.left + 2 * Guy.Pos.x + 2, rcKarte.top + 2 * Guy.Pos.y + 2);
    lpDDSBack.fill(rcRectdes, RGB2DWORD(255, 0, 0));

    worldRect(rcRectsrc, 205, 0, 270, 65);
    rcRectdes.left = rcKarte.left + idiv(Camera.x + 2 * Camera.y, idiv(KXPIXEL, 2)) - MAXXKACH - 2;
    rcRectdes.top = rcKarte.top + idiv(2 * Camera.y - Camera.x, idiv(KXPIXEL, 2)) + MAXYKACH - 21 - 2;
    rcRectdes.right = rcRectdes.left + 65; rcRectdes.bottom = rcRectdes.top + 65;
    Math.CalcRect(rcKarte); Blitten(lpDDSPanel, lpDDSBack, true);
    worldRect(rcRectsrc, 0, 0, 205, 720); rcRectdes.assign(rcPanel);
    Blitten(lpDDSPanel, lpDDSBack, true);

    Bmp[BUTTGITTER].Phase = Gitter ? 1 : 0; drawPanelBmp(BUTTGITTER);
    Bmp[BUTTSOUND].Phase = Soundzustand === 0 || Soundzustand === -1 ? 1 : 0; drawPanelBmp(BUTTSOUND);
    Bmp[BUTTANIMATION].Phase = !LAnimation ? 1 : 0; drawPanelBmp(BUTTANIMATION);
    drawPanelBmp(BUTTBEENDEN); drawPanelBmp(BUTTNEU); drawPanelBmp(BUTTTAGNEU);
    if (HauptMenue === Menu.ACTION) Bmp[BUTTAKTION].Phase = Bmp[BUTTAKTION].Anzahl;
    else if (Bmp[BUTTAKTION].Phase === Bmp[BUTTAKTION].Anzahl) Bmp[BUTTAKTION].Phase = 0;
    drawPanelBmp(BUTTAKTION);
    if (HauptMenue === Menu.BUILD) Bmp[BUTTBAUEN].Phase = Bmp[BUTTBAUEN].Anzahl;
    else if (Bmp[BUTTBAUEN].Phase === Bmp[BUTTBAUEN].Anzahl) Bmp[BUTTBAUEN].Phase = 0;
    drawPanelBmp(BUTTBAUEN);
    if (HauptMenue === Menu.INVENTORY) Bmp[BUTTINVENTAR].Phase = Bmp[BUTTINVENTAR].Anzahl;
    else if (Bmp[BUTTINVENTAR].Phase === Bmp[BUTTINVENTAR].Anzahl) Bmp[BUTTINVENTAR].Phase = 0;
    drawPanelBmp(BUTTINVENTAR);
    if (Bmp[BUTTWEITER].Phase !== -1) drawPanelBmp(BUTTWEITER);
    if (Bmp[BUTTSTOP].Phase !== -1) drawPanelBmp(BUTTSTOP);
    if (Bmp[BUTTABLEGEN].Phase !== -1) drawPanelBmp(BUTTABLEGEN);

    if (HauptMenue === Menu.ACTION) {
        for (let i = BUTTSUCHEN; i <= BUTTSCHLEUDER; i++) drawPanelBmp(Bmp[i].Phase === -1 ? BUTTFRAGEZ : i, rcPanel, i);
    } else if (HauptMenue === Menu.BUILD) {
        for (let i = BUTTZELT; i <= BUTTDESTROY; i++) drawPanelBmp(Bmp[i].Phase === -1 ? BUTTFRAGEZ : i, rcPanel, i);
    } else if (HauptMenue === Menu.INVENTORY) {
        drawPanelBmp(INVPAPIER);
        for (let i = ROHAST; i <= ROHSCHLEUDER; i++) {
            if (Guy.Inventar[i] <= 0) continue;
            drawPanelBmp(i);
            Bmp[ROEMISCH1].rcDes.top = Bmp[i].rcDes.top; Bmp[ROEMISCH2].rcDes.top = Bmp[i].rcDes.top;
            for (let j = 1; j <= Guy.Inventar[i]; j++) {
                if (j < 5) ZeichneBilder(i16(Bmp[i].rcDes.left) + 20 + j * 4, i16(Bmp[ROEMISCH1].rcDes.top), ROEMISCH1, rcPanel, false, -1);
                else if (j === 5) ZeichneBilder(i16(Bmp[i].rcDes.left) + 23, i16(Bmp[ROEMISCH2].rcDes.top), ROEMISCH2, rcPanel, false, -1);
                else if (j > 5 && j < 10) ZeichneBilder(i16(Bmp[i].rcDes.left) + 20 + j * 4, i16(Bmp[ROEMISCH1].rcDes.top), ROEMISCH1, rcPanel, false, -1);
                else if (j === 10) ZeichneBilder(i16(Bmp[i].rcDes.left) + 43, i16(Bmp[ROEMISCH2].rcDes.top), ROEMISCH2, rcPanel, false, -1);
            }
        }
    }

    let i = Bmp[SAEULE1].Hoehe - idiv(i16(Guy.Resource[WASSER]) * Bmp[SAEULE1].Hoehe, 100);
    rcRectsrc.assign(Bmp[SAEULE1].rcSrc); rcRectsrc.top += i;
    rcRectdes.assign(Bmp[SAEULE1].rcDes); rcRectdes.top += i;
    Blitten(Bmp[SAEULE1].Surface, lpDDSBack, true);
    i = Bmp[SAEULE2].Hoehe - idiv(i16(Guy.Resource[NAHRUNG]) * Bmp[SAEULE2].Hoehe, 100);
    rcRectsrc.assign(Bmp[SAEULE2].rcSrc); rcRectsrc.top += i;
    rcRectdes.assign(Bmp[SAEULE2].rcDes); rcRectdes.top += i;
    Blitten(Bmp[SAEULE2].Surface, lpDDSBack, true);
    i = Bmp[SAEULE3].Hoehe - idiv(i16(Guy.Resource[GESUNDHEIT]) * Bmp[SAEULE3].Hoehe, 100);
    rcRectsrc.assign(Bmp[SAEULE3].rcSrc); rcRectsrc.top += i;
    rcRectdes.assign(Bmp[SAEULE3].rcDes); rcRectdes.top += i;
    Blitten(Bmp[SAEULE3].Surface, lpDDSBack, true);

    const diffx = idiv(Bmp[SONNE].rcDes.right - Bmp[SONNE].rcDes.left - Bmp[SONNE].Breite, 2);
    const diffy = Bmp[SONNE].rcDes.bottom - Bmp[SONNE].rcDes.top - idiv(Bmp[SONNE].Hoehe, 2);
    const TagesZeit = Stunden * 10 + idiv(Minuten * 10, 60);
    ZeichneBilder(i16(Bmp[SONNE].rcDes.left + diffx * cos(pi - pi * TagesZeit / 120) + diffx),
        i16(Bmp[SONNE].rcDes.top + (-diffy * sin(pi - pi * TagesZeit / 120) + diffy)),
        SONNE, Bmp[SONNE].rcDes, false, -1);

    let Ringtmp;
    if (Chance < 100) Ringtmp = i16(100 * sin(pi / 200 * Chance)); else Ringtmp = 100;
    if (Ringtmp > 100) Ringtmp = 100;
    ZeichneBilder(i16(Bmp[RING].rcDes.left), i16(Bmp[RING].rcDes.top + Ringtmp), RING, rcPanel, false, -1);
    Textloeschen(TXTCHANCE); TextBereich[TXTCHANCE].Aktiv = true;
    TextBereich[TXTCHANCE].rcText.top = Bmp[RING].rcDes.top + Ringtmp + Bmp[RING].Hoehe;
    TextBereich[TXTCHANCE].rcText.bottom = TextBereich[TXTCHANCE].rcText.top + S2YPIXEL;
    StdString = Chance.toFixed(1);
    DrawString(StdString, i16(TextBereich[TXTCHANCE].rcText.left), i16(TextBereich[TXTCHANCE].rcText.top), 2);
    worldRect(rcRectsrc, 0, 0, 605, 20); worldRect(rcRectdes, 0, MAXY - 20, MAXX - 195, MAXY);
    Blitten(lpDDSTextFeld, lpDDSBack, false);
}

function DrawString(string, x, y, Art) {
    x = i16(x); y = i16(y); Art = i16(Art);
    let Breite = 0, Hoehe = 0;
    if (Art === 1) { Breite = S1XPIXEL; Hoehe = S1YPIXEL; }
    if (Art === 2) { Breite = S2XPIXEL; Hoehe = S2YPIXEL; }
    string = String(string);
    for (let index = 0; index < string.length; index++) {
        const code = string.charCodeAt(index), cindex = i16(code - 32);
        if (code >= 32 && code <= 47) { rcRectsrc.left = cindex * Breite; rcRectsrc.top = 0; }
        if (code >= 48 && code <= 63) { rcRectsrc.left = (cindex - 16) * Breite; rcRectsrc.top = Hoehe; }
        if (code >= 64 && code <= 79) { rcRectsrc.left = (cindex - 32) * Breite; rcRectsrc.top = 2 * Hoehe; }
        if (code >= 80 && code <= 95) { rcRectsrc.left = (cindex - 48) * Breite; rcRectsrc.top = 3 * Hoehe; }
        if (code > 95 && code <= 111) { rcRectsrc.left = (cindex - 64) * Breite; rcRectsrc.top = 4 * Hoehe; }
        if (code >= 112 && code <= 126) { rcRectsrc.left = (cindex - 80) * Breite; rcRectsrc.top = 5 * Hoehe; }
        rcRectsrc.right = rcRectsrc.left + Breite; rcRectsrc.bottom = rcRectsrc.top + Hoehe;
        worldRect(rcRectdes, x, y, x + Breite, y + Hoehe);
        if (Art === 1) { Blitten(lpDDSSchrift1, lpDDSSchrift, true); x += S1ABSTAND; }
        if (Art === 2) { Blitten(lpDDSSchrift2, lpDDSSchrift, true); x += S2ABSTAND; }
    }
}

function DrawText(TEXT, Bereich, Art) {
    TEXT = i32(TEXT); Bereich = i16(Bereich); Art = i16(Art);
    let BBreite = 0, BHoehe = 0;
    if (Art === 1) { BBreite = S1ABSTAND; BHoehe = S1YPIXEL; }
    if (Art === 2) { BBreite = S2ABSTAND; BHoehe = S2YPIXEL; }
    Textloeschen(Bereich); TextBereich[Bereich].Aktiv = true;
    const Text = LoadString(TEXT);
    let Posx = i16(TextBereich[Bereich].rcText.left), Posy = i16(TextBereich[Bereich].rcText.top);
    let Pos = 0;
    while (true) {
        StdString = "";
        let Posnext = Text.indexOf(" ", Pos + 1);
        if (Posnext < 0) Posnext = null;
        const slash = Text.indexOf("/", Pos + 1);
        const Posnext2 = slash < 0 ? null : slash;
        if (Posnext !== null && Posnext2 !== null && Posnext2 <= Posnext) {
            const scratch = Text[Posnext2 + 1];
            let StdString2 = "", Anzahl = 0;
            if (scratch === "a") {
                StdString2 = " " + Tag; Anzahl = StdString2.length;
                DrawString(StdString2, Posx, Posy, Art); Posx += BBreite * Anzahl;
            } else if (scratch === "b") {
                StdString2 = " " + i16(Guy.Resource[GESUNDHEIT]); Anzahl = StdString2.length;
                DrawString(StdString2, Posx, Posy, Art); Posx += BBreite * Anzahl;
            } else if (scratch === "c") {
                StdString2 = " " + Chance.toFixed(2); Anzahl = StdString2.length;
                DrawString(StdString2, Posx, Posy, Art); Posx += BBreite * Anzahl;
            } else if (scratch === "d") {
                Frage = 0;
                rcRectsrc.assign(Bmp[JA].rcSrc);
                worldRect(rcRectdes, i16(TextBereich[Bereich].rcText.left) + 50, Posy + 50,
                    i16(TextBereich[Bereich].rcText.left) + 50 + Bmp[JA].Breite, Posy + 50 + Bmp[JA].Hoehe);
                Bmp[JA].rcDes.assign(rcRectdes); Blitten(Bmp[JA].Surface, lpDDSSchrift, false);
                rcRectsrc.assign(Bmp[NEIN].rcSrc);
                worldRect(rcRectdes, i16(TextBereich[Bereich].rcText.left) + 220, Posy + 50,
                    i16(TextBereich[Bereich].rcText.left) + 220 + Bmp[NEIN].Breite, Posy + 50 + Bmp[NEIN].Hoehe);
                Bmp[NEIN].rcDes.assign(rcRectdes); Blitten(Bmp[NEIN].Surface, lpDDSSchrift, false);
                Posy += 115;
            } else if (scratch === "z") {
                Posx = i16(TextBereich[Bereich].rcText.left) - BBreite; Posy += BHoehe + 3;
            }
            Pos += 3; Posnext = Posnext2 + 2;
        }
        if (Posnext === null) Posnext = Text.length;
        const count = Posnext - Pos;
        StdString = Text.substr(Pos, count);
        if (Posx + BBreite * count > TextBereich[Bereich].rcText.right) {
            Posx = i16(TextBereich[Bereich].rcText.left) - BBreite; Posy += BHoehe + 3;
        }
        DrawString(StdString, Posx, Posy, Art);
        if (Posnext >= Text.length) break;
        Posx += BBreite * count;
        Pos = Posnext;
    }
    let Erg = i16(Posy + BHoehe - TextBereich[Bereich].rcText.top);
    if (Erg < 100) Erg = 100;
    return Erg;
}

function Textloeschen(Bereich) {
    Bereich = i16(Bereich); TextBereich[Bereich].Aktiv = false;
    lpDDSSchrift.fill(TextBereich[Bereich].rcText, RGB2DWORD(255, 0, 255));
}

function DrawSchatzkarte() {
    Textloeschen(TXTPAPIER); TextBereich[TXTPAPIER].Aktiv = true; PapierText = SKARTEY;
    worldRect(rcRectsrc, 0, 0, SKARTEX, SKARTEY);
    worldRect(rcRectdes, TextBereich[TXTPAPIER].rcText.left, TextBereich[TXTPAPIER].rcText.top,
        TextBereich[TXTPAPIER].rcText.left + SKARTEX, TextBereich[TXTPAPIER].rcText.top + SKARTEY);
    Blitten(lpDDSSchatzkarte, lpDDSSchrift, false);
}

Object.assign(Renderer, { ZeichnePanel, DrawString, DrawText, Textloeschen, DrawSchatzkarte });


