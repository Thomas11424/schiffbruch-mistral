// DirectDraw-Anteile von World.cpp.
function worldRect(rect, left, top, right, bottom) {
    rect.left = left; rect.top = top; rect.right = right; rect.bottom = bottom;
}

function Generate() {
    worldRect(rcRectdes, 0, 0, 2 * MAXXKACH, 2 * MAXYKACH);
    lpDDSKarte.fill(rcRectdes, Renderer.RGB2DWORD(247, 222, 191));
    worldRect(rcRectdes, 0, 0, MAXSCAPEX, MAXSCAPEY);
    lpDDSScape.fill(rcRectdes, Renderer.RGB2DWORD(0, 0, 0));

    for (let y = 0; y < MAXYKACH; y++) for (let x = 0; x < MAXXKACH; x++) {
        const s = Scape[x][y];
        if (!s.Entdeckt) continue;
        worldRect(rcRectdes, s.xScreen, s.yScreen, s.xScreen + KXPIXEL, s.yScreen + KYPIXEL);
        if (s.Art === 4) {
            worldRect(rcRectsrc, KXPIXEL * s.Typ, 0, KXPIXEL * s.Typ + KXPIXEL, KYPIXEL);
        } else if (s.Art === 0) {
            worldRect(rcRectsrc, KXPIXEL * s.Typ, 4 * KYPIXEL, KXPIXEL * s.Typ + KXPIXEL, 5 * KYPIXEL);
        } else {
            if (s.Typ === 0 && s.Art === 1) worldRect(rcRectsrc, 0, 3 * KYPIXEL, KXPIXEL, 4 * KYPIXEL);
            if (s.Typ === 0 && s.Art === 2) worldRect(rcRectsrc, KXPIXEL, 3 * KYPIXEL, 2 * KXPIXEL, 4 * KYPIXEL);
            if (s.Typ === 0 && s.Art === 3) worldRect(rcRectsrc, 2 * KXPIXEL, 3 * KYPIXEL, 3 * KXPIXEL, 4 * KYPIXEL);
        }
        Renderer.Blitten(lpDDSMisc, lpDDSScape, true);
        if (Gitter) {
            worldRect(rcRectsrc, KXPIXEL * s.Typ, KYPIXEL, KXPIXEL * s.Typ + KXPIXEL, 2 * KYPIXEL);
            Renderer.Blitten(lpDDSMisc, lpDDSScape, true);
        }
        if (!LAnimation && s.Objekt !== -1 && s.Objekt >= MEERWELLEN && s.Objekt <= SCHLEUSE6) {
            const b = Bmp[s.Objekt];
            rcRectsrc.left = b.rcSrc.left; rcRectsrc.right = b.rcSrc.right;
            if (s.Objekt === MEERWELLEN) {
                const i = rand() % 6;
                rcRectsrc.top = b.rcSrc.top + i * b.Hoehe;
                rcRectsrc.bottom = b.rcSrc.bottom + i * b.Hoehe;
            } else {
                rcRectsrc.top = b.rcSrc.top; rcRectsrc.bottom = b.rcSrc.bottom;
            }
            worldRect(rcRectdes, s.xScreen + b.rcDes.left, s.yScreen + b.rcDes.top,
                s.xScreen + b.rcDes.right, s.yScreen + b.rcDes.bottom);
            Renderer.Blitten(lpDDSAnimation, lpDDSScape, true);
        }

        worldRect(rcRectdes, 2 * x, 2 * y, 2 * x + 2, 2 * y + 2);
        let color;
        if (s.Art === 1 && s.Typ === 0) color = Renderer.RGB2DWORD(228, 207, 182);
        else if (s.Typ === 0 && (s.Art === 2 || s.Art === 3)) color = Renderer.RGB2DWORD(112, 103, 93);
        else color = Renderer.RGB2DWORD(139 + s.Hoehe * 20, 128 + s.Hoehe * 20, 115 + s.Hoehe * 20);
        lpDDSKarte.fill(rcRectdes, color);
    }
}

function dataColor(data, index, width, x, y) {
    if (x < 0 || y < 0 || x >= width || y >= (data.length / 4 / width)) return 0;
    const i = (i32(y) * width + i32(x)) * 4;
    return ((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]) >>> 0;
}
function writeDataColor(data, index, color) {
    const c = color >>> 0, i = index * 4;
    data[i] = (c >>> 16) & 255; data[i + 1] = (c >>> 8) & 255;
    data[i + 2] = c & 255; data[i + 3] = 255;
}
function readDataRGB(data, index, width, x, y) {
    Renderer.DWORD2RGB(dataColor(data, index, width, x, y));
    return rgbStruct.copy();
}

function Schatz() {
    while (true) {
        const x = rand() % (MAXXKACH - 1), y = rand() % (MAXYKACH - 1);
        if (Scape[x][y].Objekt !== -1 || Scape[x][y].Typ !== 0 || Scape[x][y].Art === 3) continue;
        if (SchatzPos.x === -1) { SchatzPos.x = x; SchatzPos.y = y; }
        const origin = Scape[SchatzPos.x][SchatzPos.y];
        const source = lpDDSScape.ctx.getImageData(0, 0, lpDDSScape.width, lpDDSScape.height);
        const map = lpDDSSchatzkarte.ctx.getImageData(0, 0, SKARTEX, SKARTEY);
        for (let i = 0; i < SKARTEX; i++) for (let j = 0; j < SKARTEY; j++) {
            const sx = i + origin.xScreen - idiv(SKARTEX, 2) + idiv(KXPIXEL, 2);
            const sy = j + origin.yScreen - idiv(SKARTEY, 2) + 30;
            const rgb = readDataRGB(source.data, j * SKARTEX + i, lpDDSScape.width, sx, sy);
            const sum = rgb.r * 30 + rgb.g * 59 + rgb.b * 11;
            const gray = idiv(sum, 100);
            writeDataColor(map.data, j * SKARTEX + i, Renderer.RGB2DWORD(gray, gray, idiv(gray * 3, 4)));
        }
        lpDDSSchatzkarte.ctx.putImageData(map, 0, 0);

        rcRectsrc.assign(Bmp[KREUZ].rcSrc);
        const left = idiv(SKARTEX, 2) - idiv(Bmp[KREUZ].Breite, 2);
        const top = idiv(SKARTEY, 2) - idiv(Bmp[KREUZ].Hoehe, 2);
        worldRect(rcRectdes, left, top, left + Bmp[KREUZ].Breite, top + Bmp[KREUZ].Hoehe);
        Renderer.Blitten(Bmp[KREUZ].Surface, lpDDSSchatzkarte, true);

        const blur = lpDDSSchatzkarte.ctx.getImageData(0, 0, SKARTEX, SKARTEY);
        for (let i = 0; i < SKARTEX; i++) for (let j = 0; j < SKARTEY; j++) {
            if (i <= 0 || i >= SKARTEX - 1 || j <= 0 || j >= SKARTEY - 1) continue;
            const index = j * SKARTEX + i;
            const leftRGB = readDataRGB(blur.data, index, SKARTEX, i - 1, j);
            const topRGB = readDataRGB(blur.data, index, SKARTEX, i, j - 1);
            const rightRGB = readDataRGB(blur.data, index, SKARTEX, i + 1, j);
            const bottomRGB = readDataRGB(blur.data, index, SKARTEX, i, j + 1);
            const centerRGB = readDataRGB(blur.data, index, SKARTEX, i, j);
            writeDataColor(blur.data, index, Renderer.RGB2DWORD(
                idiv(leftRGB.r + topRGB.r + rightRGB.r + bottomRGB.r + centerRGB.r, 5),
                idiv(leftRGB.g + topRGB.g + rightRGB.g + bottomRGB.g + centerRGB.g, 5),
                idiv(leftRGB.b + topRGB.b + rightRGB.b + bottomRGB.b + centerRGB.b, 5)));
        }
        lpDDSSchatzkarte.ctx.putImageData(blur, 0, 0);
        break;
    }
}

Object.assign(World, { Generate, Schatz });

