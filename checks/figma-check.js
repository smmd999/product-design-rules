// Product design checker: binary PASS / FAIL for the rules a script can measure.
// Read-only: it never changes the file.
// How to run: paste this whole file as the `code` of one use_figma call on the
// project's Figma file. Set PAGE to the page name if the screens aren't on the first page.
// Naming the checker relies on: call the prompt bar frame "Prompt bar", its send
// button "Send", the sidebar "Sidebar", and slides "Slide / <screen>".

const PAGE = null; // e.g. "Redesign"; null = first page

const page = PAGE ? figma.root.children.find(p => p.name === PAGE) : figma.root.children[0];
if (!page) return `FAIL  page "${PAGE}" not found`;
await figma.setCurrentPageAsync(page);

// ---------- helpers ----------
const hsl = ({ r, g, b }) => {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return { h: 0, s: 0, l };
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s, l };
};
const hex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
const vis = n => n.visible !== false;
const solid = n => {
  if (!('fills' in n) || n.fills === figma.mixed || !Array.isArray(n.fills)) return null;
  const f = [...n.fills].reverse().find(f => f.visible !== false && f.type === 'SOLID' && (f.opacity ?? 1) > 0.5);
  return f ? f.color : null;
};
const hasGradient = n => 'fills' in n && Array.isArray(n.fills) && n.fills.some(f => f.visible !== false && f.type.startsWith('GRADIENT'));
const hasImage = n => 'fills' in n && Array.isArray(n.fills) && n.fills.some(f => f.visible !== false && f.type === 'IMAGE');
const underlineOnly = n => typeof n.strokeTopWeight === 'number' && n.strokeTopWeight === 0 && n.strokeLeftWeight === 0 && n.strokeRightWeight === 0 && n.strokeBottomWeight > 0;
const strokeW = n => ('strokes' in n && Array.isArray(n.strokes) && n.strokes.some(s => s.visible !== false) && typeof n.strokeWeight === 'number') ? n.strokeWeight : 0;
const shadows = n => ('effects' in n ? n.effects : []).filter(e => e.visible !== false && e.type === 'DROP_SHADOW');
const radius = n => typeof n.cornerRadius === 'number' ? n.cornerRadius : ('topLeftRadius' in n ? n.topLeftRadius : 0);
const box = n => n.absoluteBoundingBox || { x: n.x, y: n.y, width: n.width, height: n.height };
const bgBehind = n => { let p = n.parent; while (p && p.type !== 'PAGE') { const c = solid(p); if (c) return c; p = p.parent; } return { r: 1, g: 1, b: 1 }; };
const lum = c => { const f = v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const named = (n, re) => re.test(n.name || '') || (n.type === 'INSTANCE' && n.mainComponent && re.test((n.mainComponent.parent && n.mainComponent.parent.type === 'COMPONENT_SET' ? n.mainComponent.parent.name : '') + ' ' + n.mainComponent.name));
const inside = (n, re) => { let p = n.parent; while (p && p.type !== 'PAGE') { if (re.test(p.name || '')) return true; p = p.parent; } return false; };

// ---------- find screens and slides ----------
const top = [];
for (const c of page.children) { if (c.type === 'SECTION') top.push(...c.children); else top.push(c); }
const frames = top.filter(n => vis(n) && (n.type === 'FRAME' || n.type === 'COMPONENT' || n.type === 'INSTANCE'));
const sz = (n, w, h) => Math.round(n.width) === w && Math.round(n.height) === h;
const isSlide = n => sz(n, 1080, 1080) || (/slide/i.test(n.name) && !sz(n, 1600, 900));
const isBefore = n => /before|original|\bog\b/i.test(n.name);
const slides = frames.filter(isSlide);
const screens = frames.filter(n => !isSlide(n) && !isBefore(n) && n.width >= 1000);
const R = {}; // check number -> array of failure strings
const fail = (k, s) => { (R[k] = R[k] || []).push(s); };
const at = (scr, n) => `${scr.name} › ${n.name}`;
const allFonts = new Map();

// ---------- per screen ----------
for (const scr of screens) {
  const S = box(scr), area = S.width * S.height;
  const nodes = scr.findAll(() => true).filter(n => { let p = n; while (p && p !== scr) { if (!vis(p)) return false; p = p.parent; } return true; });
  const sizes = new Set();
  let outlined = 0, alFrames = 0, multiFrames = 0;

  // 26 size
  if (Math.round(scr.width) !== 1600 || Math.round(scr.height) !== 900) fail(26, `${scr.name} is ${Math.round(scr.width)}×${Math.round(scr.height)}`);
  // 27 not a pasted image
  if (hasImage(scr) || nodes.some(n => hasImage(n) && box(n).width * box(n).height > area * 0.5 && !/photo|image|video|preview|thumb|media|cover/i.test(n.name))) fail(27, `${scr.name} looks like a flat image`);
  // 32 no v2 copies
  if (/\bv[2-9]\b|copy|\(\d+\)/i.test(scr.name)) fail(32, `${scr.name} (only fine if the user asked for a new version)`);

  for (const n of nodes) {
    const b = box(n), a = b.width * b.height;

    if (n.type === 'TEXT') {
      const segs = n.getStyledTextSegments(['fontName', 'fontSize', 'textCase', 'letterSpacing', 'fills']);
      const txt = n.characters.trim();
      for (const sg of segs) {
        const fam = sg.fontName.family, style = sg.fontName.style, fs = sg.fontSize;
        sizes.add(fs);
        allFonts.set(fam, (allFonts.get(fam) || 0) + 1);
        const t = sg.characters.trim(); const letters = t.replace(/[^A-Za-z]/g, '');
        const ls = sg.letterSpacing.unit === 'PERCENT' ? sg.letterSpacing.value : sg.letterSpacing.value / fs * 100;
        // 1 caps / spaced labels
        if ((sg.textCase === 'UPPER' && letters.length > 3) || (letters.length > 3 && t === t.toUpperCase() && !/^[A-Z]{2,5}$/.test(t) && /\s|[A-Z]{6,}/.test(t)) || (ls >= 4 && fs < 20)) fail(1, `${at(scr, n)}: "${t.slice(0, 40)}"`);
        // 4 mono outside code
        if (/mono|code|courier|menlo|consolas|jetbrains|fira|plex mono/i.test(fam) && !inside(n, /code|snippet|terminal|curl|json/i)) fail(4, `${at(scr, n)}: ${fam}`);
        // 5 stock Inter
        if (fam === 'Inter') fail(5, `${at(scr, n)} uses stock Inter (use Inter Variable or another font)`);
        // 6 big bold titles
        if (fs >= 28 && /bold|black|heavy|extra/i.test(style)) fail(6, `${at(scr, n)}: ${fs}px ${style}`);
      }
      // 2 emojis
      if (/\p{Extended_Pictographic}/u.test(txt) && !inside(n, /reaction|emoji/i)) fail(2, `${at(scr, n)}: "${txt.slice(0, 30)}"`);
      // 3 placeholders
      if (/lorem|ipsum|john doe|jane doe|\bacme\b|example\.com|placeholder|\bfoo\b|\btbd\b|xxx/i.test(txt)) fail(3, `${at(scr, n)}: "${txt.slice(0, 40)}"`);
      // 9 floating muted text
      const words = txt.split(/\s+/).length, fc = solid(n);
      if (fc && words >= 2 && words <= 12 && contrast(fc, bgBehind(n)) < 4.6) {
        let p = n.parent, contained = false;
        while (p && p !== scr) { if ((solid(p) && p !== scr) || strokeW(p) || /tooltip|chip|badge|row|card|cell|field|input|button|menu|item|tab/i.test(p.name)) { contained = true; break; } p = p.parent; }
        if (!contained) fail(9, `${at(scr, n)}: "${txt.slice(0, 40)}"`);
      }
      // 25 counts in segmented controls, tabs and nav / dashboard items
      if (/^\d[\d,.]*k?$/i.test(txt) && n.fontSize !== figma.mixed && n.fontSize <= 15 && n.parent && box(n.parent).height <= 44 && inside(n, /\b(segment(ed)?|tabs?|toggle|switch|sidebar|nav|navigation)\b/i)) fail(25, `${at(scr, n)}: "${txt}"`);
      // 31 initials avatars
      if (/^[A-Z]{1,2}$/.test(txt)) { const p = n.parent; if (p && (named(p, /avatar/i) || (Math.abs(p.width - p.height) < 2 && p.width <= 56 && radius(p) >= p.width / 2 - 1))) fail(31, at(scr, p)); }
      continue;
    }

    // 10 banned icon sets / 11 sparkles / 12 paperclip
    if (named(n, /lucide|tabler|feather|heroicon/i)) fail(10, at(scr, n));
    if (named(n, /sparkle|magic|wand|ai[-_ ]?star|stars\b/i)) fail(11, at(scr, n));
    if (b.width <= 32 && b.height <= 32 && named(n, /paperclip|paper-clip|attach/i)) fail(12, at(scr, n));

    // 13 tinted greys / 16 big brand-colour fills
    const c = solid(n);
    if (c && a > area * 0.15) {
      const { s, l } = hsl(c);
      if ((l < 0.22 || l > 0.86) && s > 0.2 && Math.abs(c.r - c.g) + Math.abs(c.g - c.b) + Math.abs(c.r - c.b) > 0.03) fail(13, `${at(scr, n)} ${hex(c)} is a grey tinted too far toward a colour`);
      if (s > 0.35 && l > 0.18 && l < 0.82) fail(16, `${at(scr, n)} ${hex(c)} fills ${Math.round(a / area * 100)}% of the screen`);
    }
    // 15 gradient backgrounds
    if (hasGradient(n) && a > area * 0.2) fail(15, at(scr, n));

    // 19 prompt bar shadow / 23 prompt bar height / 24 concentric send
    if (/prompt|composer|chat input|ask bar/i.test(n.name) && n.type !== 'TEXT' && b.width > 300) {
      if (shadows(n).length) fail(19, at(scr, n));
      if (b.height > 150) fail(23, `${at(scr, n)} is ${Math.round(b.height)}px tall`);
      const send = 'findOne' in n ? n.findOne(x => /send|submit/i.test(x.name) && x.type !== 'TEXT') : null;
      if (send) {
        const sb = box(send), gap = Math.min(b.x + b.width - (sb.x + sb.width), b.y + b.height - (sb.y + sb.height));
        const want = radius(send) + gap;
        if (gap >= 0 && gap <= 16 && Math.abs(radius(n) - want) > 1.5) fail(24, `${at(scr, n)}: radius ${radius(n)}, send radius ${radius(send)} + gap ${Math.round(gap)} = ${Math.round(want)}`);
      }
    }
    // 20 heavy shadows
    for (const e of shadows(n)) if (e.radius > 12 || (e.radius > 2 && e.color.a > 0.12)) { fail(20, `${at(scr, n)}: blur ${e.radius}, ${Math.round(e.color.a * 100)}%`); break; }

    // 21 borders on small elements / 22 outlined boxes
    const sw = strokeW(n);
    if (sw && !underlineOnly(n) && ['FRAME', 'INSTANCE', 'RECTANGLE', 'ELLIPSE', 'COMPONENT'].includes(n.type)) {
      if (b.height <= 40 && b.width <= 240 && !/input|search|field|prompt|checkbox|radio|switch|toggle|divider|line|chip|tag|pill|token|file|attachment/i.test(n.name)) fail(21, at(scr, n));
      if (a > 6000) outlined++;
    }

    // 17 sidebar hover/selected state direction
    if (/sidebar/i.test(n.name) && !inside(n, /sidebar/i) && 'findAll' in n) {
      const sc = solid(n) || bgBehind(n), sl = hsl(sc).l;
      for (const row of n.findAll(x => x.type !== 'TEXT' && /selected|active|hover|current/i.test(x.name))) {
        const rc = solid(row); if (!rc) continue;
        const rl = hsl(rc).l;
        if (sl > 0.5 ? rl >= sl : rl <= sl) fail(17, `${at(scr, row)} ${hex(rc)} on sidebar ${hex(sc)}`);
      }
    }

    // 18 siblings with mismatched fills / 27 auto-layout / 30 2px grid / 28 overflow / 29 nested panels
    if ('children' in n && n.type !== 'INSTANCE') {
      const kids = n.children.filter(vis);
      if (kids.length >= 2 && n.type === 'FRAME') { multiFrames++; if (n.layoutMode && n.layoutMode !== 'NONE') alFrames++; }
      if (n.layoutMode && n.layoutMode !== 'NONE') {
        for (let i = 0; i + 1 < kids.length; i++) {
          const x = kids[i], y = kids[i + 1], cx = solid(x), cy = solid(y);
          if (!cx || !cy || Math.abs(x.height - y.height) > 1 || x.type === 'TEXT' || y.type === 'TEXT') continue;
          const hx = hsl(cx), hy = hsl(cy);
          if (hx.s < 0.3 && hy.s < 0.3 && hex(cx) !== hex(cy) && Math.abs(hx.l - hy.l) < 0.2) fail(18, `${at(scr, x)} ${hex(cx)} vs ${y.name} ${hex(cy)}`);
        }
        const vals = [n.itemSpacing, n.paddingLeft, n.paddingRight, n.paddingTop, n.paddingBottom].filter(v => typeof v === 'number');
        if (vals.some(v => Math.round(v) % 2 !== 0)) fail(30, `${at(scr, n)}: ${vals.join('/')}`);
      }
      for (const k of kids) {
        const kb = box(k);
        if (n === scr || !n.clipsContent) {
          if (kb.x < S.x - 1 || kb.y < S.y - 1 || kb.x + kb.width > S.x + S.width + 1 || kb.y + kb.height > S.y + S.height + 1) fail(28, `${at(scr, k)} is cut off by the screen edge`);
        }
        if ((solid(k) || strokeW(k)) && radius(k) > 0 && radius(n) > 0 && (solid(n) || strokeW(n))) {
          const g = [kb.x - b.x, kb.y - b.y, b.x + b.width - kb.x - kb.width, b.y + b.height - kb.y - kb.height];
          if (Math.max(...g) <= 24 && Math.min(...g) >= 0) {
            if (Math.max(...g) - Math.min(...g) > 1) fail(29, `${at(scr, k)} gaps ${g.map(Math.round).join('/')}`);
            else if (Math.abs(radius(n) - (radius(k) + g[0])) > 1.5) fail(29, `${at(scr, k)} radius ${radius(n)} ≠ ${radius(k)} + ${Math.round(g[0])}`);
            else if (strokeW(n) !== strokeW(k)) fail(29, `${at(scr, k)} stroke ${strokeW(k)} vs outer ${strokeW(n)}`);
          }
        }
      }
    }
  }
  if (sizes.size > 5) fail(7, `${scr.name} uses ${sizes.size} text sizes: ${[...sizes].sort((a, b) => a - b).join(', ')}`);
  if (outlined > 8) fail(22, `${scr.name} has ${outlined} outlined boxes`);
  if (multiFrames && alFrames / multiFrames < 0.6) fail(27, `${scr.name}: only ${alFrames} of ${multiFrames} frames use auto-layout`);
}

// 5 font families
const fams = [...allFonts.keys()].filter(f => !/mono|code|courier|menlo|consolas|jetbrains|fira/i.test(f));
if (fams.length > 3) fail(5, `${fams.length} families: ${fams.join(', ')}`);
if (!screens.length) fail(26, 'no screens found (expected top-level 1600×900 frames)');

// ---------- slides ----------
const CHECK_SLIDES = false; // Set true only when presentation exports are requested.
if (CHECK_SLIDES) {
const after = slides.filter(sl => !isBefore(sl));
if (after.length !== screens.length) fail(34, 'Expected one redesign slide per screen');
if (!slides.some(isBefore)) fail(34, 'Missing blank before slide');
for (const sl of slides) {
  if (!sz(sl, 1080, 1080)) fail(33, `${sl.name} is ${Math.round(sl.width)}×${Math.round(sl.height)}`);
  if (!solid(sl) || radius(sl) || strokeW(sl) || shadows(sl).length || hasGradient(sl) || ('fills' in sl && sl.fills.filter(f => f.visible !== false).length !== 1)) fail(33, `${sl.name} needs one flat fill, no radius, stroke or shadow`);
  const [k] = sl.children;
  if (isBefore(sl)) {
    if (sl.children.length) fail(34, sl.name + ' must be blank');
  } else if (sl.children.length !== 1 || !vis(k) || !hasImage(k)) {
    fail(34, sl.name + ' needs exactly one visible redesign image');
  } else {
    const paint = k.fills.find(f => f.visible !== false && f.type === 'IMAGE');
    const image = paint.imageHash && figma.getImageByHash(paint.imageHash);
    const size = image && await image.getSizeAsync();
    if (!size || !screens.some(scr => sz(size, scr.width * 4, scr.height * 4)))
      fail(34, sl.name + ' needs a 4× export matching a source screen');
    if (Math.abs(k.height - 575) > 0.01 || !k.constrainProportions ||
        (size && Math.abs(k.width - 575 * size.width / size.height) > 0.1) ||
        Math.abs(k.x + k.width / 2 - 540) > 0.1 || Math.abs(k.y + k.height / 2 - 540) > 0.1)
      fail(34, sl.name + ' must be centred at 575 px tall with proportions locked');
  }
  const c = solid(sl);
  if (c) { const { s, l } = hsl(c); if (!((l >= 0.85 && s <= 0.45 && (s <= 0.08 || (hsl(c).h >= 20 && hsl(c).h <= 60))) || (l < 0.85 && s <= 0.06))) fail(35, `${sl.name} ${hex(c)} (use neutral, or soft cream/beige)`); }
}

}

// ---------- report ----------
const labels = {
  1: 'No ALL CAPS or letter-spaced labels', 2: 'No emojis (unless the feature needs them)', 3: 'No placeholder text',
  4: 'No mono outside real code', 5: 'At most 3 font families, no stock Inter', 6: 'No big bold titles',
  7: 'At most 5 text sizes per screen', 9: 'No floating muted text outside containers',
  10: 'No Lucide, Tabler, Feather or Heroicons', 11: 'No sparkle icons', 12: '"+" for attachments, not a paperclip',
  13: 'No greys tinted too far toward a colour', 15: 'No gradient background filler', 16: 'No big brand-colour fills',
  17: 'Sidebar selected/hover state darker in light mode, lighter in dark', 18: 'Side-by-side siblings share one fill',
  19: 'No drop shadow on the prompt bar', 20: 'No heavy floating shadows', 21: 'No borders on small elements',
  22: 'At most 8 outlined boxes per screen', 23: 'Prompt bar not too tall', 24: 'Send button corner concentric with the prompt bar',
  25: 'No counts in tabs, segmented controls or nav items', 26: 'Screens are 1600×900', 27: 'Editable auto-layout, not a flat image',
  28: 'Nothing sticking out of its frame', 29: 'Nested panels: equal gaps, concentric corners, matching strokes', 30: 'Spacing on a 2px grid',
  31: 'No initials avatars', 32: 'No v2 copies unless asked', 33: 'Slides 1080×1080, one flat fill, no radius/stroke/shadow',
  34: 'Blank before slides and centred 4× redesigns at 575 px tall with locked proportions', 35: 'Slide fill neutral or soft cream/beige',
};
const out = [`Checked ${screens.length} screens and ${slides.length} slides on "${page.name}"`];
let fails = 0;
for (const k of Object.keys(labels).map(Number)) {
  if (!CHECK_SLIDES && [33, 34, 35].includes(k)) continue;
  const f = R[k];
  if (!f) out.push(`PASS  ${k}. ${labels[k]}`);
  else { fails++; out.push(`FAIL  ${k}. ${labels[k]}`); for (const s of [...new Set(f)].slice(0, 4)) out.push(`        - ${s}`); if (new Set(f).size > 4) out.push(`        - and ${new Set(f).size - 4} more`); }
}
out.push(`Fonts used: ${[...allFonts.entries()].map(([f, n]) => `${f} (${n})`).join(', ')}`);
out.push(fails ? `${fails} FAIL. Fix them and run again before showing anything.` : 'ALL PASS');
return out.join('\n');
