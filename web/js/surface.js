// DirectDraw-Surface-Entsprechung auf HTML5 Canvas.
function colorCss(color) {
    const c = color >>> 0;
    return `rgb(${((c >>> 16) & 255)}, ${((c >>> 8) & 255)}, ${c & 255})`;
}

class Surface {
    constructor(width, height, colorKey = null, canvas = null) {
        this.width = i32(width); this.height = i32(height); this.colorKey = colorKey;
        this.canvas = canvas || document.createElement("canvas");
        this.canvas.width = this.width; this.canvas.height = this.height;
        this.ctx = this.canvas.getContext("2d", { willReadFrequently: true });
        this.ctx.imageSmoothingEnabled = false;
    }
    static async load(path, colorKey = null) {
        const image = new Image();
        image.src = path;
        try { await image.decode(); }
        catch (error) { throw new Error("Bild kann nicht dekodiert werden: " + path, { cause: error }); }
        const surface = new Surface(image.naturalWidth, image.naturalHeight, colorKey);
        surface.ctx.drawImage(image, 0, 0);
        return surface;
    }
    fill(rect, color) {
        this.ctx.fillStyle = colorCss(color);
        this.ctx.fillRect(rect.left, rect.top, rect.right - rect.left, rect.bottom - rect.top);
    }
    getPixel(x, y) {
        if (x < 0 || y < 0 || x >= this.width || y >= this.height) {
            rgbStruct.assign({ r: 0, g: 0, b: 0 }); return;
        }
        const p = this.ctx.getImageData(i32(x), i32(y), 1, 1).data;
        const color = ((p[0] << 16) | (p[1] << 8) | p[2]) >>> 0;
        Renderer.DWORD2RGB(color);
    }
    putPixel(x, y, color) {
        if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
        this.ctx.fillStyle = colorCss(color);
        this.ctx.fillRect(i32(x), i32(y), 1, 1);
    }
}

let blitScratch = null;
function blitSurface(source, destination, transparent) {
    let sx = rcRectsrc.left, sy = rcRectsrc.top;
    let sw = rcRectsrc.right - rcRectsrc.left, sh = rcRectsrc.bottom - rcRectsrc.top;
    let dx = rcRectdes.left, dy = rcRectdes.top;
    let dw = rcRectdes.right - rcRectdes.left, dh = rcRectdes.bottom - rcRectdes.top;
    if (sw <= 0 || sh <= 0 || dw <= 0 || dh <= 0) return;
    const scaleX = dw / sw, scaleY = dh / sh;

    // DirectDraw clippt Quelle und Ziel; die Anpassungen erfolgen in beiden Räumen.
    if (dx < 0) { const cut = -dx; dx = 0; sx += cut / scaleX; sw -= cut / scaleX; dw -= cut; }
    if (dy < 0) { const cut = -dy; dy = 0; sy += cut / scaleY; sh -= cut / scaleY; dh -= cut; }
    if (dx + dw > destination.width) { const cut = dx + dw - destination.width; dw -= cut; sw -= cut / scaleX; }
    if (dy + dh > destination.height) { const cut = dy + dh - destination.height; dh -= cut; sh -= cut / scaleY; }
    if (sx < 0) { const cut = -sx; sx = 0; dx += cut * scaleX; dw -= cut * scaleX; sw -= cut; }
    if (sy < 0) { const cut = -sy; sy = 0; dy += cut * scaleY; dh -= cut * scaleY; sh -= cut; }
    if (sx + sw > source.width) { const cut = sx + sw - source.width; sw -= cut; dw -= cut * scaleX; }
    if (sy + sh > source.height) { const cut = sy + sh - source.height; sh -= cut; dh -= cut * scaleY; }
    if (sw <= 0 || sh <= 0 || dw <= 0 || dh <= 0) return;

    const width = NativeMath.max(1, NativeMath.ceil(dw));
    const height = NativeMath.max(1, NativeMath.ceil(dh));
    if (!blitScratch) blitScratch = document.createElement("canvas");
    if (blitScratch.width < width) blitScratch.width = width;
    if (blitScratch.height < height) blitScratch.height = height;
    const ctx = blitScratch.getContext("2d", { willReadFrequently: true });
    ctx.clearRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source.canvas, sx, sy, sw, sh, 0, 0, dw, dh);

    if (transparent && source.colorKey !== null) {
        const key = source.colorKey;
        const image = ctx.getImageData(0, 0, width, height);
        const data = image.data;
        for (let i = 0; i < data.length; i += 4) {
            if (data[i] === ((key >>> 16) & 255) && data[i + 1] === ((key >>> 8) & 255) && data[i + 2] === (key & 255)) {
                data[i + 3] = 0;
            }
        }
        ctx.putImageData(image, 0, 0);
    }
    destination.ctx.imageSmoothingEnabled = false;
    destination.ctx.drawImage(blitScratch, 0, 0, dw, dh, dx, dy, dw, dh);
}
