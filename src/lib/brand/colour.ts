import type { Brand, Mode } from '../../services/types';
export const defaults: Brand = { primary: '#2F6F5E', accent: '#D9BE8C', neutral: '#1E293B', default: true };
export const meher: Brand = { primary: '#0C5A4E', accent: '#D4A359', neutral: '#1E293B' };
export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const rgb = (x: string) => { const n = parseInt(x.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255] as const; };
export function hsl(r: number, g: number, b: number): [
    number,
    number,
    number
] { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2; let h = 0, s = 0; if (M !== m) {
    const d = M - m;
    s = l > .5 ? d / (2 - M - m) : d / (M + m);
    h = M === r ? (g - b) / d + (g < b ? 6 : 0) : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
} return [h, s, l]; }
export function hex(h: number, s: number, l: number) { h = ((h % 360) + 360) % 360; const a = s * Math.min(l, 1 - l), f = (n: number) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join(''); }
const lum = (c: string) => { const [r, g, b] = rgb(c).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a: string, b: string) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
export const validHex = (x: string) => /^#[0-9a-f]{6}$/i.test(x);
export function derive(brand: Brand, mode: Mode): Record<string, string> { if (brand.default)
    return {}; const [ph, ps, pl] = hsl(...rgb(brand.primary)), [ah, as, al] = hsl(...rgb(brand.accent)), [nh, ns, nl] = hsl(...rgb(brand.neutral)); let l = mode === 'light' ? pl : al; const a = mode === 'light' ? ph : ah, s = clamp(mode === 'light' ? ps : as, .2, .7), panel = mode === 'light' ? '#FFFFFF' : hex(nh, .14, .105), bg = mode === 'light' ? hex(ph, .2, .96) : hex(nh, .16, .075); let accent = hex(a, s, l); while (contrast(accent, panel) < 4.5 && (mode === 'light' ? l > .12 : l < .85)) {
    l = clamp(l + (mode === 'light' ? -.02 : .02), .12, .85);
    accent = hex(a, s, l);
} let text = hex(nh, ns, nl), tl = nl; if (mode === 'light') {
    while (contrast(text, bg) < 7 && tl > 0) {
        tl = Math.max(0, tl - .02);
        text = hex(nh, ns, tl);
    }
}
else
    text = hex(nh, .15, .91); return { '--accent': accent, '--ink': mode === 'light' ? '#FFFFFF' : contrast(accent, '#000000') > contrast(accent, '#FFFFFF') ? '#000000' : '#FFFFFF', '--bg': bg, '--panel': panel, '--border': mode === 'light' ? hex(ph, .14, .88) : hex(nh, .12, .19), '--text': text, '--muted': mode === 'light' ? hex(nh, .1, .4) : hex(nh, .08, .62) }; }
export function detect(data: Uint8ClampedArray): Brand | null { type Bucket = {
    n: number;
    r: number;
    g: number;
    b: number;
    w: number;
    key: string;
}; const buckets = new Map<string, Bucket>(); const key = (r: number, g: number, b: number) => `${r >> 5}-${g >> 5}-${b >> 5}`; for (let i = 0; i < data.length; i += 4) {
    const [r, g, b, a] = data.slice(i, i + 4);
    const [, s, l] = hsl(r, g, b);
    if (a < 128 || s < .2 || l > .93 || l < .08)
        continue;
    const k = key(r, g, b), o = buckets.get(k) || { n: 0, r: 0, g: 0, b: 0, w: 0, key: k };
    o.n++;
    o.r += r;
    o.g += g;
    o.b += b;
    o.w += 1 + s;
    buckets.set(k, o);
} const chosen: {
    h: number;
    hex: string;
    key: string;
}[] = []; for (const o of [...buckets.values()].sort((a, b) => b.w - a.w)) {
    const c = [o.r, o.g, o.b].map(v => Math.round(v / o.n)) as [
        number,
        number,
        number
    ], hh = hsl(...c)[0];
    if (chosen.every(p => Math.min(Math.abs(p.h - hh), 360 - Math.abs(p.h - hh)) > 28)) {
        chosen.push({ h: hh, hex: '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''), key: o.key });
        if (chosen.length === 2)
            break;
    }
} if (!chosen.length)
    return null; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < data.length; i += 4) {
    const [R, G, B, A] = data.slice(i, i + 4), l = hsl(R, G, B)[2];
    if (A >= 128 && l >= .08 && l <= .30 && !chosen.some(c => c.key === key(R, G, B))) {
        r += R;
        g += G;
        b += B;
        n++;
    }
} const [h, s] = hsl(...rgb(chosen[0].hex)); return { primary: chosen[0].hex, accent: chosen[1]?.hex || hex(h, clamp(s, .2, .7), .7), neutral: n >= 20 ? '#' + [r, g, b].map(v => Math.round(v / n).toString(16).padStart(2, '0')).join('') : hex(h, .25, .17) }; }
export async function readLogo(file: File): Promise<{
    logo: string;
    colours: Brand | null;
}> { if (!/^(image\/(png|jpeg|svg\+xml|webp))$/.test(file.type) || file.size > 2 * 1024 * 1024)
    throw Error('Use a PNG, JPG, SVG or WebP file under 2 MB.'); let input: Blob = file; if (file.type === 'image/svg+xml') {
    const doc = new DOMParser().parseFromString(await file.text(), 'image/svg+xml');
    if (doc.querySelector('parsererror') || doc.documentElement.localName !== 'svg')
        throw Error('Use a valid SVG file.');
    doc.querySelectorAll('script,foreignObject,style,animate,set').forEach(n => n.remove());
    for (const el of Array.from(doc.querySelectorAll('*')))
        for (const attr of Array.from(el.attributes))
            if (/^on/i.test(attr.name) || (/href|src/i.test(attr.name) && !attr.value.startsWith('#')) || /url\s*\(\s*[^#]/i.test(attr.value))
                el.removeAttribute(attr.name);
    input = new Blob([new XMLSerializer().serializeToString(doc)], { type: 'image/svg+xml' });
} const url = URL.createObjectURL(input); try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d')!;
    const ratio = Math.min(256 / image.width, 256 / image.height);
    ctx.drawImage(image, (256 - image.width * ratio) / 2, (256 - image.height * ratio) / 2, image.width * ratio, image.height * ratio);
    const logo = c.toDataURL('image/png');
    c.width = c.height = 64;
    ctx.drawImage(image, 0, 0, 64, 64);
    let colours = null;
    try {
        colours = detect(ctx.getImageData(0, 0, 64, 64).data);
    }
    catch { /* no colours */ }
    return { logo, colours };
}
finally {
    URL.revokeObjectURL(url);
} }
