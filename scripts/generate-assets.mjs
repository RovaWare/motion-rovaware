import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { projects } from './catalog-source.mjs';

const ROOT = process.cwd();
const OUT_PREVIEWS = path.join(ROOT, 'public/images/previews');
const OUT_MEDIA = path.join(ROOT, 'public/images/media');
fs.mkdirSync(OUT_PREVIEWS, { recursive: true });
fs.mkdirSync(OUT_MEDIA, { recursive: true });

const W = 1600;
const H = 1000;

// ── Source map: local art plates + curated Pexels photography ──────────────
const sourceFiles = {};
for (const f of fs.readdirSync(path.join(ROOT, 'asset-sources/raw')).filter(f => f.endsWith('.jpg'))) {
  sourceFiles[f.replace('.jpg', '')] = path.join(ROOT, 'asset-sources/raw', f);
}
for (const f of fs.readdirSync(path.join(ROOT, 'asset-sources/pexels')).filter(f => f.endsWith('.jpg'))) {
  sourceFiles[f.replace('.jpg', '')] = path.join(ROOT, 'asset-sources/pexels', f);
}

// ── Color & typography helpers ─────────────────────────────────────────────
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}
function lum(hex) {
  const { r, g, b } = hexToRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}
function rgba(hex, alpha) {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}
function contrast(bgHex) {
  return lum(bgHex) > 0.55
    ? { ink: '#1B1A17', muted: '#6F6A5F', soft: '#E6E1D6', line: 'rgba(28,26,22,0.14)', card: '#FFFFFF', btnText: '#FFFFFF' }
    : { ink: '#F4F1EA', muted: '#A7A297', soft: '#23252B', line: 'rgba(244,241,234,0.14)', card: '#1B1E24', btnText: '#17150F' };
}
function esc(s = '') {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function cleanLabel(s = '') {
  return String(s).replace(/\s+concept$/i, '').trim();
}
function fitSize(text, maxWidth, baseSize, factor = 0.56) {
  if (!text) return baseSize;
  const len = text.length * factor * baseSize;
  return len > maxWidth ? Math.max(30, Math.floor(baseSize * (maxWidth / len))) : baseSize;
}
function wrapWords(text, maxChars) {
  const words = String(text).split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length <= maxChars) cur = (cur + ' ' + w).trim();
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function svgDoc(inner, w = W, h = H) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
}
function textEl(x, y, content, { font = 'Space Grotesk', size = 40, weight = 500, fill = '#fff', style = '', anchor = 'start', spacing = 0, opacity = 1 } = {}) {
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${fill}" ${style ? `font-style="${style}"` : ''} text-anchor="${anchor}" ${spacing ? `letter-spacing="${spacing}"` : ''} ${opacity !== 1 ? `opacity="${opacity}"` : ''}>${esc(content)}</text>`;
}
function arrowIcon(x, y, color, size = 14) {
  return `<path d="M${x - size / 2} ${y} H${x + size / 2} M${x + size * 0.12} ${y - size * 0.42} L${x + size / 2} ${y} L${x + size * 0.12} ${y + size * 0.42}" stroke="${color}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function checkIcon(x, y, color) {
  return `<path d="M${x - 7} ${y} l5 5 l11 -11" stroke="${color}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function sparkle(x, y, r, color, opacity = 1) {
  return `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z" fill="${color}" opacity="${opacity}"/>`;
}

// Ordered layer list builders: each layer draws cleanly over the ones before it.
function layerSvg(inner, x = 0, y = 0, w = W, h = H) {
  return { kind: 'svg', x, y, w, h, inner };
}
function layerImg(key, x, y, w, h, opts = {}) {
  return { kind: 'img', key, x, y, w, h, ...opts };
}

function navBar(p, c, { darkSurface = false, y = 0, marginX = 80, rightLabel } = {}) {
  const fg = c.ink;
  const bg = darkSurface ? 'rgba(14,15,18,0.42)' : 'transparent';
  const btnFill = p.palette.accent;
  const btnInk = lum(btnFill) > 0.62 ? '#181611' : '#FFFFFF';
  const items = p.nav.slice(0, 4);
  let out = `<rect x="0" y="${y}" width="${W}" height="112" fill="${bg}"/>`;
  out += textEl(marginX, y + 68, p.brand, { font: 'Space Grotesk', size: 26, weight: 700, fill: fg, spacing: 1.5 });
  const startX = 640;
  items.forEach((label, i) => {
    out += textEl(startX + i * 150, y + 64, label, { font: 'Manrope', size: 17, weight: 600, fill: fg, opacity: 0.9 });
  });
  if (rightLabel) {
    out += textEl(1340, y + 64, rightLabel, { font: 'JetBrains Mono', size: 15, fill: fg, opacity: 0.8 });
  } else {
    const bw = 182, bh = 44, bx = W - marginX - bw, by = y + 34;
    out += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${p.styles.includes('Brutalist') ? 0 : 22}" fill="${btnFill}"/>`;
    out += textEl(bx + bw / 2, by + 29, p.nav[0], { font: 'Manrope', size: 15, weight: 800, fill: btnInk, anchor: 'middle' });
  }
  out += `<line x1="${marginX}" y1="${y + 112}" x2="${W - marginX}" y2="${y + 112}" stroke="${c.line}" stroke-width="1.5"/>`;
  return out;
}

function ctaPill(x, y, label, p, c, { primary = true, width } = {}) {
  const w = width || Math.max(220, Math.round(label.length * 11 + 88));
  const h = 62;
  const fill = primary ? p.palette.accent : 'rgba(255,255,255,0.06)';
  const stroke = primary ? 'none' : c.line;
  const tcol = primary ? (lum(p.palette.accent) > 0.6 ? '#1B1710' : '#FFFFFF') : c.ink;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${p.styles.includes('Brutalist') ? 0 : h / 2}" fill="${fill}" ${stroke !== 'none' ? `stroke="${stroke}" stroke-width="1.5"` : ''}/>`
    + textEl(x + 34, y + 39, label, { font: 'Manrope', size: 18, weight: 800, fill: tcol })
    + arrowIcon(x + w - 34, y + h / 2, tcol, 16);
}

// ── Layout renderers ───────────────────────────────────────────────────────
function buildCinematic(p) {
  const c = { ink: '#F7F4EC', muted: 'rgba(247,244,236,0.78)', line: 'rgba(247,244,236,0.24)' };
  const hSize = fitSize(p.headline, 1040, 112, 0.52);
  const itSize = fitSize(p.headlineItalic || p.brand, 1040, 118, 0.44);
  const steps = [
    layerImg(p.mediaKeys[0], 0, 0, W, H, { brightness: 0.88, sat: 0.94 }),
    layerSvg(`
      <defs><linearGradient id="cs" x1="0" y1="0" x2="0.7" y2="1">
        <stop offset="0%" stop-color="#0A0B0E" stop-opacity="0.58"/>
        <stop offset="45%" stop-color="#0A0B0E" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#0A0B0E" stop-opacity="0.86"/>
      </linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#cs)"/>
      ${navBar(p, c, {})}
      ${textEl(80, 300, `${p.category.toUpperCase()}  /  CONCEPT STUDY`, { font: 'JetBrains Mono', size: 17, fill: p.palette.accent, spacing: 3 })}
      ${textEl(76, 448, p.headline, { font: 'Space Grotesk', size: hSize, weight: 700, fill: c.ink, spacing: -2 })}
      ${p.headlineItalic ? textEl(80, 584, p.headlineItalic, { font: 'Instrument Serif', size: itSize, style: 'italic', fill: c.ink }) : ''}
      ${textEl(84, 660, p.subline, { font: 'Manrope', size: 24, fill: 'rgba(247,244,236,0.88)' })}
      ${ctaPill(80, 720, p.ctaLabel, p, c)}
      <circle cx="1462" cy="736" r="58" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.38)" stroke-width="1.5"/>
      <path d="M1452 712 L1490 736 L1452 760 Z" fill="#F7F4EC"/>
      ${textEl(1462, 826, 'PLAY FILM', { font: 'JetBrains Mono', size: 13, fill: c.muted, anchor: 'middle', spacing: 2 })}
      <line x1="80" y1="896" x2="1520" y2="896" stroke="${c.line}"/>
      ${p.stats.map((s, i) => textEl(80 + i * 260, 952, `${s.value}  ·  ${cleanLabel(s.label)}`, { font: 'Manrope', size: 19, weight: 600, fill: c.ink })).join('')}
      ${textEl(1520, 952, '01 / 03', { font: 'JetBrains Mono', size: 18, fill: c.ink, anchor: 'end' })}
    `),
  ];
  return steps;
}

function buildEditorial(p) {
  const c = contrast(p.palette.bg);
  const isDark = p.theme === 'dark';
  const hSize = fitSize(p.headline, 720, 92, 0.53);
  const itSize = fitSize(p.headlineItalic, 720, 104, 0.44);
  const steps = [
    layerSvg(`
      ${navBar(p, c, {})}
      ${textEl(80, 186, `ISSUE ${p.id.slice(-2)} — ${p.category.toUpperCase()}`, { font: 'JetBrains Mono', size: 15, fill: c.muted, spacing: 2 })}
      ${textEl(76, 300, p.headline, { font: 'Space Grotesk', size: hSize, weight: 700, fill: c.ink, spacing: -2 })}
      ${p.headlineItalic ? textEl(80, 406, p.headlineItalic, { font: 'Instrument Serif', size: itSize, style: 'italic', fill: p.palette.accent }) : ''}
      ${wrapWords(p.subline, 36).slice(0, 2).map((ln, i) => textEl(80, 476 + i * 34, ln, { font: 'Manrope', size: 22, fill: c.muted })).join('')}
      ${ctaPill(80, 560, p.ctaLabel, p, c)}
      <rect x="834" y="142" width="692" height="722" rx="${isDark ? 4 : 18}" fill="${c.soft}"/>
      <rect x="80" y="758" width="706" height="106" fill="none" stroke="${c.line}" stroke-width="1.5"/>
      ${textEl(104, 802, p.cards[0].title, { font: 'Space Grotesk', size: 24, weight: 700, fill: c.ink })}
      ${textEl(104, 838, p.cards[0].subtitle, { font: 'Manrope', size: 17, fill: c.muted })}
      ${arrowIcon(750, 811, p.palette.accent, 22)}
      ${textEl(80, 922, `${p.stats[0].value}  ·  ${cleanLabel(p.stats[0].label)}`, { font: 'JetBrains Mono', size: 15, fill: c.muted })}
      ${textEl(1520, 922, 'ROVAWARE CONCEPT INDEX', { font: 'JetBrains Mono', size: 13, fill: c.muted, anchor: 'end', spacing: 2 })}
    `),
    layerImg(p.mediaKeys[0], 846, 154, 668, 698, { r: isDark ? 2 : 12 }),
  ];
  return steps;
}

function buildSplit(p) {
  const bgLeft = p.palette.bg;
  const c = contrast(bgLeft);
  const hSize = fitSize(p.headline, 720, 102, 0.53);
  const itSize = fitSize(p.headlineItalic, 720, 112, 0.44);
  const steps = [
    layerSvg(`
      ${textEl(72, 76, p.brand, { font: 'Space Grotesk', size: 25, weight: 700, fill: c.ink, spacing: 2 })}
      ${p.nav.slice(0, 3).map((n, i) => textEl(270 + i * 135, 74, n, { font: 'Manrope', size: 15, weight: 600, fill: c.muted })).join('')}
      <line x1="72" y1="120" x2="828" y2="120" stroke="${c.line}"/>
      ${textEl(72, 266, p.category.toUpperCase(), { font: 'JetBrains Mono', size: 16, fill: p.palette.accent, spacing: 3 })}
      ${textEl(68, 386, p.headline, { font: 'Space Grotesk', size: hSize, weight: 700, fill: c.ink, spacing: -3 })}
      ${p.headlineItalic ? textEl(72, 504, p.headlineItalic, { font: 'Instrument Serif', size: itSize, style: 'italic', fill: p.palette.accent }) : ''}
      ${wrapWords(p.subline, 38).slice(0, 2).map((ln, i) => textEl(72, 568 + i * 32, ln, { font: 'Manrope', size: 21, fill: c.muted })).join('')}
      ${ctaPill(72, 658, p.ctaLabel, p, c)}
      <line x1="72" y1="836" x2="828" y2="836" stroke="${c.line}"/>
      ${p.stats.map((s, i) => textEl(72 + i * 252, 904, cleanLabel(s.value), { font: 'Space Grotesk', size: 38, weight: 700, fill: c.ink }) + textEl(72 + i * 252, 938, cleanLabel(s.label), { font: 'Manrope', size: 15, fill: c.muted })).join('')}
    `),
    layerImg(p.mediaKeys[0], 880, 0, 720, H, { brightness: 0.92 }),
    layerSvg(`
      <defs><linearGradient id="spg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.6"/></linearGradient></defs>
      <rect x="880" y="650" width="720" height="350" fill="url(#spg)"/>
      <rect x="936" y="748" width="592" height="172" rx="20" fill="${p.theme === 'light' ? '#1B1C20' : '#F3EFE6'}" fill-opacity="0.92"/>
      ${textEl(972, 800, p.cards[0].tag.toUpperCase(), { font: 'JetBrains Mono', size: 14, fill: p.palette.accent, spacing: 2 })}
      ${textEl(972, 852, p.cards[0].title, { font: 'Space Grotesk', size: 34, weight: 700, fill: p.theme === 'light' ? '#F5F2EB' : '#1C1A16' })}
      ${textEl(972, 890, p.cards[0].subtitle, { font: 'Manrope', size: 19, fill: p.theme === 'light' ? '#A9A296' : '#6D675C' })}
    `),
  ];
  return steps;
}

function buildMinimal(p) {
  const c = contrast(p.palette.bg);
  const hSize = fitSize(p.headline, 1300, 82, 0.5);
  const itSize = fitSize(p.headlineItalic, 1300, 88, 0.44);
  const steps = [
    layerSvg(`
      ${textEl(800, 76, p.brand, { font: 'Space Grotesk', size: 26, weight: 700, fill: c.ink, anchor: 'middle', spacing: 3 })}
      ${textEl(80, 74, 'MENU  ☰'.replace('☰', ''), { font: 'JetBrains Mono', size: 15, fill: c.ink, spacing: 2 })}
      <g stroke="${c.ink}" stroke-width="2"><line x1="80" y1="68" x2="104" y2="68"/><line x1="80" y1="77" x2="100" y2="77"/></g>
      ${textEl(1520, 74, 'EN  /  INDEX', { font: 'JetBrains Mono', size: 14, fill: c.muted, anchor: 'end' })}
      <line x1="80" y1="110" x2="1520" y2="110" stroke="${c.line}"/>
      ${textEl(800, 204, `${p.category.toUpperCase()}  —  ${p.styles[0].toUpperCase()}`, { font: 'JetBrains Mono', size: 14, fill: p.palette.accent, anchor: 'middle', spacing: 3 })}
      ${textEl(800, 304, p.headline, { font: 'Space Grotesk', size: hSize, weight: 700, fill: c.ink, anchor: 'middle', spacing: -2 })}
      ${p.headlineItalic ? textEl(800, 396, p.headlineItalic, { font: 'Instrument Serif', size: itSize, style: 'italic', fill: c.ink, anchor: 'middle' }) : ''}
      ${textEl(800, 456, p.subline, { font: 'Manrope', size: 20, fill: c.muted, anchor: 'middle' })}
      ${(() => {
        const w = Math.max(210, Math.round(p.ctaLabel.length * 10 + 80));
        return `<rect x="${800 - w / 2}" y="484" width="${w}" height="54" rx="27" fill="${c.ink}"/>` +
          textEl(800, 518, p.ctaLabel, { font: 'Manrope', size: 16, weight: 800, fill: lum(p.palette.bg) > 0.55 ? '#F6F3EC' : '#181816', anchor: 'middle' });
      })()}
    `),
    layerImg(p.mediaKeys[0], 110, 586, 1380, 344, { r: 16, brightness: 0.96 }),
    layerSvg(`
      <rect x="142" y="860" width="360" height="46" rx="23" fill="${p.palette.bg}" fill-opacity="0.94"/>
      ${textEl(166, 889, `${p.cards[0].title}  ·  ${p.cards[0].tag}`, { font: 'Manrope', size: 15, weight: 600, fill: lum(p.palette.bg) > 0.55 ? '#22201B' : '#F4F1EA' })}
      ${textEl(1460, 914, `01  —  0${p.cards.length}`, { font: 'JetBrains Mono', size: 14, fill: '#F4F1EA', anchor: 'end' })}
    `),
  ];
  return steps;
}

function buildProduct(p) {
  const c = contrast(p.palette.bg);
  const hSize = fitSize(p.headline, 660, 86, 0.52);
  const itSize = fitSize(p.headlineItalic, 660, 96, 0.44);
  const steps = [
    layerSvg(`
      <defs><radialGradient id="pglow" cx="70%" cy="48%" r="50%">
        <stop offset="0%" stop-color="${p.palette.accent}" stop-opacity="${p.theme === 'light' ? 0.28 : 0.22}"/>
        <stop offset="100%" stop-color="${p.palette.bg}" stop-opacity="0"/>
      </radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#pglow)"/>
      ${navBar(p, c, { marginX: 84 })}
      ${textEl(800, 560, p.brand.toUpperCase().slice(0, 14), { font: 'Space Grotesk', size: 196, weight: 700, fill: c.ink, opacity: 0.05, anchor: 'middle', spacing: 8 })}
    `),
    layerImg(p.mediaKeys[0], 790, 140, 730, 690, { r: 22, brightness: p.theme === 'light' ? 1.0 : 1.12, sat: p.theme === 'light' ? 0.9 : 0.65 }),
    layerSvg(`
      ${textEl(84, 226, 'FLAGSHIP SERIES  /  01', { font: 'JetBrains Mono', size: 15, fill: p.palette.accent, spacing: 3 })}
      ${textEl(80, 334, p.headline, { font: 'Space Grotesk', size: hSize, weight: 700, fill: c.ink, spacing: -2 })}
      ${p.headlineItalic ? textEl(84, 438, p.headlineItalic, { font: 'Instrument Serif', size: itSize, style: 'italic', fill: c.ink }) : ''}
      ${wrapWords(p.subline, 34).slice(0, 2).map((ln, i) => textEl(84, 504 + i * 32, ln, { font: 'Manrope', size: 21, fill: c.muted })).join('')}
      <g>${['#1E1F22', '#C8A96A', '#7A3E2C'].map((col, i) => `<circle cx="${106 + i * 44}" cy="626" r="${i === 1 ? 16 : 13}" fill="${col}" stroke="${i === 1 ? c.ink : 'none'}" stroke-width="2"/>`).join('')}</g>
      ${ctaPill(84, 688, p.ctaLabel, p, c)}
      <line x1="84" y1="856" x2="1516" y2="856" stroke="${c.line}"/>
      ${p.stats.map((s, i) => textEl(84 + i * 480, 918, cleanLabel(s.value), { font: 'Space Grotesk', size: 34, weight: 700, fill: c.ink }) + textEl(290 + i * 480, 915, cleanLabel(s.label), { font: 'Manrope', size: 17, fill: c.muted })).join('')}
    `),
  ];
  return steps;
}

function buildGlass(p) {
  const steps = [
    layerImg(p.mediaKeys[0], 0, 0, W, H, { brightness: 0.78, sat: 0.95 }),
    layerSvg(`
      <defs><radialGradient id="gl" cx="50%" cy="30%" r="70%"><stop offset="0%" stop-color="#0C0D10" stop-opacity="0.08"/><stop offset="100%" stop-color="#0C0D10" stop-opacity="0.78"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#gl)"/>
      <rect x="180" y="40" width="1240" height="72" rx="36" fill="rgba(18,20,25,0.52)" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/>
      ${textEl(224, 86, p.brand, { font: 'Space Grotesk', size: 22, weight: 700, fill: '#F5F2EA' })}
      ${p.nav.map((n, i) => textEl(540 + i * 155, 84, n, { font: 'Manrope', size: 15, weight: 600, fill: '#E9E5DC' })).join('')}
      <circle cx="1368" cy="76" r="16" fill="${p.palette.accent}"/>
      ${textEl(800, 232, p.category.toUpperCase(), { font: 'JetBrains Mono', size: 15, fill: p.palette.accent, anchor: 'middle', spacing: 4 })}
      ${textEl(800, 332, p.headline, { font: 'Space Grotesk', size: fitSize(p.headline, 1340, 96, 0.5), weight: 700, fill: '#F6F3EC', anchor: 'middle', spacing: -2 })}
      ${p.headlineItalic ? textEl(800, 432, p.headlineItalic, { font: 'Instrument Serif', size: fitSize(p.headlineItalic, 1300, 110, 0.43), style: 'italic', fill: '#F6F3EC', anchor: 'middle' }) : ''}
      ${textEl(800, 498, p.subline, { font: 'Manrope', size: 21, fill: 'rgba(246,243,236,0.78)', anchor: 'middle' })}
      ${[0, 1, 2].map(i => `<rect x="${110 + i * 474}" y="568" width="432" height="340" rx="26" fill="rgba(16,18,23,0.6)" stroke="rgba(255,255,255,0.2)" stroke-width="1.5"/>`).join('')}
    `),
    ...[0, 1, 2].map(i => layerImg(p.mediaKeys[(i + 1) % p.mediaKeys.length] || p.mediaKeys[0], 126 + i * 474, 584, 400, 192, { r: 16, brightness: 1.05 })),
    layerSvg(`
      ${[0, 1, 2].map(i => {
        const x = 126 + i * 474;
        const card = p.cards[i % p.cards.length];
        return textEl(x, 826, card.title, { font: 'Space Grotesk', size: 25, weight: 700, fill: '#F6F3EC' })
          + textEl(x, 862, card.subtitle, { font: 'Manrope', size: 17, fill: 'rgba(246,243,236,0.66)' })
          + sparkle(x + 382, 826, 9, p.palette.accent);
      }).join('')}
      ${textEl(800, 958, 'REAL-TIME  ·  WEBGL  ·  CONCEPT INTERFACE', { font: 'JetBrains Mono', size: 13, fill: 'rgba(246,243,236,0.6)', anchor: 'middle', spacing: 3 })}
    `),
  ];
  return steps;
}

function buildBrutalist(p) {
  const c = contrast(p.palette.bg);
  const isDark = p.theme === 'dark';
  const accent = p.palette.accent;
  const l1 = fitSize(p.headline, 1440, 126, 0.62);
  const l2 = fitSize(p.headlineItalic || 'IN MOTION', 1440, 132, 0.62);
  return [
    layerSvg(`
      <rect x="0" y="0" width="${W}" height="118" fill="${isDark ? '#F3EFE6' : '#161614'}"/>
      ${textEl(56, 78, `${p.brand}®`, { font: 'Space Grotesk', size: 34, weight: 700, fill: isDark ? '#161614' : '#F3EFE6' })}
      ${p.nav.map((n, i) => textEl(560 + i * 210, 74, `[0${i + 1}] ${n.toUpperCase()}`, { font: 'JetBrains Mono', size: 16, weight: 600, fill: isDark ? '#161614' : '#F3EFE6' })).join('')}
      <line x1="0" y1="118" x2="1600" y2="118" stroke="${c.ink}" stroke-width="2"/>
      <line x1="0" y1="580" x2="1600" y2="580" stroke="${c.ink}" stroke-width="2"/>
      <rect x="0" y="580" width="1600" height="66" fill="${accent}"/>
      ${textEl(56, 623, `${p.ctaLabel.toUpperCase()}   ✦   ${p.subline.slice(0, 58).toUpperCase()}`, { font: 'Space Grotesk', size: 24, weight: 700, fill: lum(accent) > 0.6 ? '#161614' : '#FFFFFF' }).replace('✦', '*')}
      <rect x="0" y="646" width="620" height="354" fill="${isDark ? '#19191B' : '#EAE6DC'}"/>
      <line x1="620" y1="646" x2="620" y2="1000" stroke="${c.ink}" stroke-width="2"/>
      <line x1="1040" y1="646" x2="1040" y2="1000" stroke="${c.ink}" stroke-width="2"/>
      ${textEl(56, 196, p.headline, { font: 'Space Grotesk', size: l1, weight: 700, fill: c.ink, spacing: -3 })}
      ${textEl(56, 348, p.headlineItalic || 'IN MOTION', { font: 'Space Grotesk', size: l2, weight: 700, fill: accent, spacing: -2 })}
      ${textEl(56, 520, p.subline, { font: 'Manrope', size: 24, weight: 600, fill: c.muted })}
      <rect x="36" y="676" width="548" height="86" fill="${c.ink}"/>
      ${textEl(64, 730, p.ctaLabel.toUpperCase(), { font: 'Space Grotesk', size: 26, weight: 700, fill: isDark ? '#161614' : '#F3EFE6' })}
      ${textEl(40, 836, cleanLabel(p.stats[0].value) + ' — ' + cleanLabel(p.stats[0].label).toUpperCase(), { font: 'JetBrains Mono', size: 17, fill: c.ink })}
      ${textEl(40, 878, cleanLabel(p.stats[1].value) + ' — ' + cleanLabel(p.stats[1].label).toUpperCase(), { font: 'JetBrains Mono', size: 17, fill: c.muted })}
      ${textEl(40, 946, p.id + ' / RW MOTION', { font: 'JetBrains Mono', size: 15, fill: p.palette.accent })}
      <rect x="1056" y="880" width="520" height="88" fill="${c.soft}" stroke="${c.ink}" stroke-width="2"/>
      ${textEl(1080, 936, p.cards[0].title.toUpperCase(), { font: 'Space Grotesk', size: 24, weight: 700, fill: c.ink })}
    `),
    layerImg(p.mediaKeys[0], 648, 674, 364, 292, { r: 0, brightness: 1.06, sat: 0.85 }),
    layerImg(p.mediaKeys[1] || p.mediaKeys[0], 1056, 674, 504, 192, { r: 0, brightness: 1.06, sat: 0.9 }),
  ];
}

function buildGallery(p) {
  const c = contrast(p.palette.bg);
  const hSize = fitSize(p.headline, 1440, 112, 0.52);
  const itSize = fitSize(p.headlineItalic, 900, 96, 0.44);
  return [
    layerSvg(`
      ${navBar(p, c, {})}
      ${textEl(72, 258, p.headline, { font: 'Space Grotesk', size: hSize, weight: 700, fill: c.ink, spacing: -3 })}
      ${p.headlineItalic ? textEl(72 + Math.min(980, p.headline.length * hSize * 0.53), 256, p.headlineItalic, { font: 'Instrument Serif', size: Math.min(itSize, 74), style: 'italic', fill: p.palette.accent }) : ''}
      ${textEl(74, 316, `${p.subline}`, { font: 'Manrope', size: 20, fill: c.muted })}
      <rect x="72" y="348" width="464" height="528" rx="10" fill="${c.soft}"/>
      <rect x="556" y="348" width="486" height="252" rx="10" fill="${c.soft}"/>
      <rect x="1062" y="348" width="466" height="528" rx="10" fill="${c.soft}"/>
      <rect x="556" y="620" width="486" height="256" rx="10" fill="${c.soft}"/>
      ${textEl(72, 918, 'SELECTED INDEX  /  ' + p.category.toUpperCase(), { font: 'JetBrains Mono', size: 14, fill: c.muted, spacing: 2 })}
      ${textEl(1528, 918, 'VIEW ALL  →'.replace('→', '') + '', { font: 'JetBrains Mono', size: 14, fill: c.ink, anchor: 'end' })}
    `),
    layerImg(p.mediaKeys[0], 72, 348, 464, 460, { r: 10 }),
    layerImg(p.mediaKeys[1] || p.mediaKeys[0], 556, 348, 486, 214, { r: 10 }),
    layerImg(p.mediaKeys[2] || p.mediaKeys[0], 1062, 348, 466, 460, { r: 10 }),
    layerImg(p.mediaKeys[0], 556, 620, 486, 188, { r: 10, position: 'center' }),
    layerSvg(`
      ${[0, 1, 2].map((i) => {
        const xs = [72, 556, 1062];
        const card = p.cards[i % p.cards.length];
        return textEl(xs[i], 844, card.title, { font: 'Space Grotesk', size: 20, weight: 700, fill: c.ink })
          + textEl(xs[i], 872, card.tag, { font: 'Manrope', size: 14, fill: c.muted });
      }).join('')}
    `),
  ];
}

function buildBento(p) {
  const c = contrast(p.palette.bg);
  const tileBg = p.theme === 'light' ? '#FFFFFF' : p.palette.surface;
  return [
    layerSvg(`
      ${navBar(p, c, {})}
      ${textEl(80, 208, p.headline + (p.headlineItalic ? ' ' : ''), { font: 'Space Grotesk', size: fitSize(p.headline, 920, 62, 0.52), weight: 700, fill: c.ink, spacing: -2 })}
      ${p.headlineItalic ? textEl(80, 282, p.headlineItalic, { font: 'Instrument Serif', size: 66, style: 'italic', fill: p.palette.accent }) : ''}
      ${wrapWords(p.subline, 52).slice(0, 2).map((ln, i) => textEl(80, 326 + i * 26, ln, { font: 'Manrope', size: 19, fill: c.muted })).join('')}
      ${ctaPill(80, 404, p.ctaLabel, p, c)}
      <!-- Bento tiles -->
      <rect x="760" y="166" width="368" height="380" rx="26" fill="${tileBg}" stroke="${c.line}" stroke-width="1.5"/>
      <rect x="1152" y="166" width="368" height="380" rx="26" fill="${p.palette.accent}"/>
      <rect x="80" y="512" width="600" height="392" rx="26" fill="${tileBg}" stroke="${c.line}" stroke-width="1.5"/>
      <rect x="704" y="570" width="424" height="334" rx="26" fill="${tileBg}" stroke="${c.line}" stroke-width="1.5"/>
      <rect x="1152" y="570" width="368" height="334" rx="26" fill="${tileBg}" stroke="${c.line}" stroke-width="1.5"/>
      <!-- Decorative bento graphics -->
      <circle cx="1336" cy="318" r="88" fill="none" stroke="${lum(p.palette.accent) > 0.6 ? '#1D1A13' : '#FFFFFF'}" stroke-width="2" opacity="0.55"/>
      <circle cx="1336" cy="318" r="58" fill="none" stroke="${lum(p.palette.accent) > 0.6 ? '#1D1A13' : '#FFFFFF'}" stroke-width="2" opacity="0.7"/>
      <circle cx="1336" cy="318" r="28" fill="${lum(p.palette.accent) > 0.6 ? '#1D1A13' : '#FFFFFF'}"/>
      ${textEl(1190, 492, p.cards[1 % p.cards.length].title, { font: 'Space Grotesk', size: 26, weight: 700, fill: lum(p.palette.accent) > 0.6 ? '#1D1A13' : '#FFFFFF' })}
      ${textEl(1186, 860, cleanLabel(p.stats[0].value), { font: 'Space Grotesk', size: 58, weight: 700, fill: c.ink })}
      ${textEl(1186, 848 + 44, cleanLabel(p.stats[0].label), { font: 'Manrope', size: 17, fill: c.muted })}
      <!-- Mini bar chart in tile 4 -->
      ${[0.42, 0.66, 0.52, 0.88, 0.72, 0.96].map((v, i) => `<rect x="${746 + i * 58}" y="${820 - v * 170}" width="36" height="${v * 170}" rx="8" fill="${i === 5 ? p.palette.accent : c.soft}" stroke="${c.line}"/>`).join('')}
      ${textEl(746, 620, p.cards[1 % p.cards.length].title, { font: 'Space Grotesk', size: 24, weight: 700, fill: c.ink })}
      ${textEl(112, 848, p.cards[2 % p.cards.length].title, { font: 'Space Grotesk', size: 26, weight: 700, fill: c.ink })}
      ${textEl(112, 880, p.cards[2 % p.cards.length].subtitle, { font: 'Manrope', size: 17, fill: c.muted })}
    `),
    layerImg(p.mediaKeys[0], 780, 186, 328, 236, { r: 16 }),
    layerImg(p.mediaKeys[1] || p.mediaKeys[0], 100, 536, 560, 254, { r: 16 }),
    layerSvg(`
      ${textEl(780, 478, p.cards[0].title, { font: 'Space Grotesk', size: 24, weight: 700, fill: c.ink })}
      ${textEl(780, 512, p.cards[0].tag.toUpperCase(), { font: 'JetBrains Mono', size: 13, fill: p.palette.accent, spacing: 1 })}
    `),
  ];
}

function buildPricing(p) {
  const c = contrast(p.palette.bg);
  const cardBg = p.theme === 'light' ? '#FFFFFF' : p.palette.surface;
  const prices = ['$0', '$49', 'Custom'];
  return [
    layerSvg(`
      ${navBar(p, c, {})}
      ${textEl(800, 198, p.category.toUpperCase() + ' PLANS', { font: 'JetBrains Mono', size: 14, fill: p.palette.accent, anchor: 'middle', spacing: 3 })}
      ${textEl(800, 284, p.headline, { font: 'Space Grotesk', size: fitSize(p.headline, 1260, 72, 0.52), weight: 700, fill: c.ink, anchor: 'middle', spacing: -2 })}
      ${p.headlineItalic ? textEl(800, 358, p.headlineItalic, { font: 'Instrument Serif', size: 72, style: 'italic', fill: p.palette.accent, anchor: 'middle' }) : ''}
      <rect x="640" y="396" width="320" height="52" rx="26" fill="${c.soft}"/>
      <rect x="646" y="402" width="164" height="40" rx="20" fill="${c.ink}"/>
      ${textEl(728, 429, 'Monthly', { font: 'Manrope', size: 15, weight: 700, fill: p.palette.bg, anchor: 'middle' })}
      ${textEl(872, 429, 'Annual', { font: 'Manrope', size: 15, weight: 700, fill: c.ink, anchor: 'middle' })}
      <!-- 3 cards -->
      ${[0, 1, 2].map(i => {
        const x = 110 + i * 474, y = i === 1 ? 486 : 504, h = i === 1 ? 456 : 422;
        const isMid = i === 1;
        const bg = isMid ? (p.theme === 'light' ? '#191D1B' : '#2A2E38') : cardBg;
        const ink = isMid ? '#F5F2EA' : c.ink;
        const muted = isMid ? 'rgba(245,242,234,0.64)' : c.muted;
        const card = p.cards[i % p.cards.length];
        const feats = ['Core workspace modules', 'Realtime sync & insights', 'Priority studio support', 'Custom integrations'];
        return `<rect x="${x}" y="${y}" width="432" height="${h}" rx="24" fill="${bg}" stroke="${isMid ? p.palette.accent : c.line}" stroke-width="${isMid ? 2.5 : 1.5}"/>`
          + (isMid ? `<rect x="${x + 258}" y="${y - 16}" width="152" height="32" rx="16" fill="${p.palette.accent}"/>` + textEl(x + 334, y + 6, 'RECOMMENDED', { font: 'JetBrains Mono', size: 11, weight: 600, fill: lum(p.palette.accent) > 0.6 ? '#181510' : '#FFFFFF', anchor: 'middle' }) : '')
          + textEl(x + 36, y + 58, card.title, { font: 'Space Grotesk', size: 26, weight: 700, fill: ink })
          + textEl(x + 36, y + 136, prices[i], { font: 'Space Grotesk', size: 62, weight: 700, fill: ink })
          + textEl(x + 36, y + 172, card.subtitle, { font: 'Manrope', size: 16, fill: muted })
          + `<rect x="${x + 30}" y="${y + 202}" width="372" height="50" rx="25" fill="${isMid ? p.palette.accent : c.soft}"/>`
          + textEl(x + 216, y + 234, 'Choose ' + card.title, { font: 'Manrope', size: 15, weight: 800, fill: isMid ? (lum(p.palette.accent) > 0.6 ? '#181510' : '#FFFFFF') : c.ink, anchor: 'middle' })
          + feats.map((f, k) => checkIcon(x + 46, y + 298 + k * 36, p.palette.accent) + textEl(x + 68, y + 304 + k * 36, f, { font: 'Manrope', size: 15, fill: muted })).join('');
      }).join('')}
      ${textEl(800, 972, '14-DAY TRIAL CONCEPT  ·  NO CREDIT CARD REQUIRED  ·  CANCEL ANYTIME', { font: 'JetBrains Mono', size: 12, fill: c.muted, anchor: 'middle', spacing: 2 })}
    `),
  ];
}

function buildDashboard(p) {
  const c = contrast(p.palette.bg);
  const dark = p.theme === 'dark';
  const panel = dark ? '#171C24' : '#FFFFFF';
  const line = dark ? 'rgba(255,255,255,0.07)' : 'rgba(20,28,24,0.09)';
  const acc = p.palette.accent;
  const navExtra = ['Automations', 'API & Webhooks', 'Billing', 'Team Settings'];
  const allNav = [...p.nav, ...navExtra];
  const kpis = p.stats.map(s => ({ label: cleanLabel(s.label), value: cleanLabel(s.value) })).concat([{ label: 'Active now', value: '1,284' }, { label: 'Efficiency', value: '97.4%' }]).slice(0, 4);
  const smoothPath = 'M0,210 C70,205 110,150 175,158 C240,166 275,92 350,104 C425,116 460,50 535,64 C610,78 650,22 730,32';
  return [
    layerSvg(`
      <rect x="0" y="0" width="236" height="${H}" fill="${dark ? '#12161D' : p.palette.surface}"/>
      <line x1="236" y1="0" x2="236" y2="1000" stroke="${line}"/>
      <rect x="28" y="34" width="32" height="32" rx="9" fill="${acc}"/>
      ${textEl(72, 58, p.brand, { font: 'Space Grotesk', size: 22, weight: 700, fill: c.ink })}
      ${textEl(28, 126, 'WORKSPACE', { font: 'JetBrains Mono', size: 11, fill: c.muted, spacing: 2 })}
      ${allNav.map((n, i) => {
        const y = 162 + i * 52;
        const active = i === 0;
        return (active ? `<rect x="16" y="${y - 26}" width="204" height="42" rx="10" fill="${rgba(acc, dark ? 0.16 : 0.14)}"/>` : '')
          + `<rect x="30" y="${y - 15}" width="14" height="14" rx="4" fill="${active ? acc : c.muted}" opacity="${active ? 1 : 0.5}"/>`
          + textEl(58, y - 3, n, { font: 'Manrope', size: 15, weight: active ? 700 : 500, fill: active ? c.ink : c.muted });
      }).join('')}
      <rect x="20" y="900" width="196" height="68" rx="14" fill="${panel}" stroke="${line}"/>
      <circle cx="50" cy="934" r="17" fill="${acc}"/>
      ${textEl(78, 930, 'Studio Demo', { font: 'Manrope', size: 14, weight: 700, fill: c.ink })}
      ${textEl(78, 950, 'Admin workspace', { font: 'Manrope', size: 12, fill: c.muted })}

      <!-- Topbar -->
      ${textEl(276, 58, p.category + '  /  Overview', { font: 'Manrope', size: 14, weight: 600, fill: c.muted })}
      <rect x="1040" y="28" width="320" height="42" rx="21" fill="${panel}" stroke="${line}"/>
      <circle cx="1066" cy="48" r="7" fill="none" stroke="${c.muted}" stroke-width="2"/>
      ${textEl(1084, 54, 'Search metrics, reports...', { font: 'Manrope', size: 13, fill: c.muted })}
      <rect x="1380" y="28" width="180" height="42" rx="21" fill="${acc}"/>
      ${textEl(1470, 54, 'Export report', { font: 'Manrope', size: 13, weight: 800, fill: lum(acc) > 0.6 ? '#181510' : '#FFFFFF', anchor: 'middle' })}

      <!-- Heading -->
      ${textEl(276, 148, p.headline, { font: 'Space Grotesk', size: 42, weight: 700, fill: c.ink })}
      ${textEl(276, 184, p.subline, { font: 'Manrope', size: 16, fill: c.muted })}
      <rect x="1260" y="124" width="92" height="36" rx="18" fill="${c.soft}"/>
      ${textEl(1306, 147, '24H', { font: 'JetBrains Mono', size: 13, weight: 600, fill: c.ink, anchor: 'middle' })}
      <rect x="1362" y="124" width="96" height="36" rx="18" fill="${rgba(acc, 0.18)}"/>
      ${textEl(1410, 147, '7 DAYS', { font: 'JetBrains Mono', size: 13, weight: 600, fill: acc, anchor: 'middle' })}
      <rect x="1468" y="124" width="92" height="36" rx="18" fill="${c.soft}"/>
      ${textEl(1514, 147, '30D', { font: 'JetBrains Mono', size: 13, weight: 600, fill: c.ink, anchor: 'middle' })}

      <!-- KPI cards -->
      ${kpis.map((k, i) => {
        const x = 276 + i * 326;
        return `<rect x="${x}" y="214" width="304" height="152" rx="18" fill="${panel}" stroke="${line}"/>`
          + textEl(x + 22, 250, k.label, { font: 'Manrope', size: 14, weight: 600, fill: c.muted })
          + textEl(x + 22, 304, k.value, { font: 'Space Grotesk', size: 38, weight: 700, fill: c.ink })
          + `<polyline points="${x + 190},340 ${x + 212},320 ${x + 232},328 ${x + 252},302 ${x + 272},310 ${x + 286},284" fill="none" stroke="${acc}" stroke-width="2.5" stroke-linecap="round"/>`;
      }).join('')}

      <!-- Main chart -->
      <rect x="276" y="392" width="844" height="362" rx="20" fill="${panel}" stroke="${line}"/>
      ${textEl(304, 438, p.cards[0].title, { font: 'Space Grotesk', size: 20, weight: 700, fill: c.ink })}
      ${textEl(304, 464, 'Live stream vs. previous period', { font: 'Manrope', size: 13, fill: c.muted })}
      <circle cx="996" cy="432" r="5" fill="${acc}"/>
      ${textEl(1008, 437, 'Current', { font: 'Manrope', size: 13, fill: c.muted })}
      <defs>
        <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${acc}" stop-opacity="0.32"/><stop offset="100%" stop-color="${acc}" stop-opacity="0"/></linearGradient>
      </defs>
      ${[0, 1, 2, 3].map(i => `<line x1="304" y1="${502 + i * 56}" x2="1092" y2="${502 + i * 56}" stroke="${line}" stroke-dasharray="4 4"/>`).join('')}
      <g transform="translate(304, 488)">
        <path d="${smoothPath} L730,246 L0,246 Z" fill="url(#ag)"/>
        <path d="${smoothPath}" fill="none" stroke="${acc}" stroke-width="3.5" stroke-linecap="round"/>
        <circle cx="535" cy="64" r="6" fill="${panel}" stroke="${acc}" stroke-width="3"/>
      </g>
      ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => textEl(318 + i * 124, 736, d, { font: 'JetBrains Mono', size: 12, fill: c.muted })).join('')}

      <!-- Donut card -->
      <rect x="1144" y="392" width="416" height="362" rx="20" fill="${panel}" stroke="${line}"/>
      ${textEl(1172, 438, p.cards[1].title, { font: 'Space Grotesk', size: 20, weight: 700, fill: c.ink })}
      <circle cx="1274" cy="562" r="68" fill="none" stroke="${c.soft}" stroke-width="20"/>
      <circle cx="1274" cy="562" r="68" fill="none" stroke="${acc}" stroke-width="20" stroke-dasharray="270 427" stroke-dashoffset="-40" stroke-linecap="round" transform="rotate(-90 1274 562)"/>
      ${textEl(1274, 570, '72%', { font: 'Space Grotesk', size: 28, weight: 700, fill: c.ink, anchor: 'middle' })}
      ${p.cards.slice(0, 3).map((cd, i) => `<rect x="1376" y="${514 + i * 46}" width="12" height="12" rx="3" fill="${[acc, c.muted, c.soft][i]}" stroke="${c.muted}" stroke-width="${i === 2 ? 1 : 0}"/>` + textEl(1398, 525 + i * 46, cd.title.slice(0, 17), { font: 'Manrope', size: 13, weight: 600, fill: c.ink })).join('')}
      <line x1="1172" y1="680" x2="1532" y2="680" stroke="${line}"/>
      ${textEl(1172, 718, 'Updated live · simulated concept data', { font: 'Manrope', size: 12, fill: c.muted })}

      <!-- Bottom feed -->
      <rect x="276" y="778" width="1284" height="180" rx="20" fill="${panel}" stroke="${line}"/>
      ${textEl(304, 818, 'Activity stream', { font: 'Space Grotesk', size: 19, weight: 700, fill: c.ink })}
      ${p.cards.map((cd, i) => {
        const x = 304 + i * 420;
        return `<circle cx="${x + 12}" cy="${876}" r="10" fill="${rgba(acc, 0.2)}"/>`
          + `<circle cx="${x + 12}" cy="${876}" r="4" fill="${acc}"/>`
          + textEl(x + 34, 880, cd.title.slice(0, 26), { font: 'Manrope', size: 14, weight: 700, fill: c.ink })
          + textEl(x + 34, 908, cd.tag + ' · just now', { font: 'Manrope', size: 12, fill: c.muted });
      }).join('')}
    `),
  ];
}

function buildSectionHero(p) {
  const c = contrast(p.palette.bg);
  const steps = [
    layerSvg(`
      ${navBar(p, c, {})}
      <!-- Left content for section study -->
      ${textEl(96, 268, `SECTION STUDY  /  ${p.focusSection ? p.focusSection.toUpperCase() : 'HERO'}`, { font: 'JetBrains Mono', size: 14, fill: p.palette.accent, spacing: 3 })}
      ${textEl(92, 384, p.headline, { font: 'Space Grotesk', size: fitSize(p.headline, 760, 84, 0.52), weight: 700, fill: c.ink, spacing: -2 })}
      ${p.headlineItalic ? textEl(96, 480, p.headlineItalic, { font: 'Instrument Serif', size: fitSize(p.headlineItalic, 740, 96, 0.43), style: 'italic', fill: p.palette.accent }) : ''}
      ${wrapWords(p.subline, 36).slice(0, 3).map((ln, i) => textEl(96, 552 + i * 32, ln, { font: 'Manrope', size: 21, fill: c.muted })).join('')}
      ${ctaPill(96, 688, p.ctaLabel, p, c)}
      <rect x="860" y="152" width="640" height="680" rx="28" fill="${c.soft}"/>
      <!-- Section spec chips floating -->
      <rect x="820" y="780" width="304" height="96" rx="20" fill="${p.palette.bg}" stroke="${c.line}" stroke-width="1.5"/>
      ${textEl(846, 820, p.stats[0].value, { font: 'Space Grotesk', size: 30, weight: 700, fill: c.ink })}
      ${textEl(846, 852, cleanLabel(p.stats[0].label), { font: 'Manrope', size: 14, fill: c.muted })}
    `),
    layerImg(p.mediaKeys[0], 876, 168, 608, 648, { r: 20 }),
    layerSvg(`
      <rect x="1140" y="208" width="320" height="50" rx="25" fill="rgba(18,18,20,0.72)"/>
      ${textEl(1300, 239, p.cards[0].tag, { font: 'JetBrains Mono', size: 14, fill: '#F5F2EA', anchor: 'middle' })}
      ${textEl(96, 924, `${p.stats.map(s => cleanLabel(s.value)).join('   ·   ')}`, { font: 'JetBrains Mono', size: 15, fill: c.muted })}
    `),
  ];
  return steps;
}

function buildSectionStory(p) {
  const c = contrast(p.palette.bg);
  const isPricing = p.focusSection === 'pricing';
  if (isPricing) return buildPricing({ ...p, layout: 'pricing' });
  const steps = [
    layerSvg(`
      ${navBar(p, c, {})}
      ${textEl(80, 198, p.category.toUpperCase() + ' SECTION', { font: 'JetBrains Mono', size: 14, fill: p.palette.accent, spacing: 3 })}
      ${textEl(76, 286, p.headline, { font: 'Space Grotesk', size: fitSize(p.headline, 940, 76, 0.52), weight: 700, fill: c.ink, spacing: -2 })}
      ${p.headlineItalic ? textEl(80 + Math.min(760, p.headline.length * 40), 286, p.headlineItalic, { font: 'Instrument Serif', size: 80, style: 'italic', fill: p.palette.accent }) : ''}
      ${textEl(1520, 278, 'VIEW ALL  (0' + p.cards.length + ')', { font: 'JetBrains Mono', size: 14, fill: c.ink, anchor: 'end' })}
      <line x1="80" y1="326" x2="1520" y2="326" stroke="${c.line}"/>
      <!-- 3 feature cards shells -->
      ${[0, 1, 2].map(i => `<rect x="${80 + i * 496}" y="364" width="464" height="528" rx="20" fill="${p.theme === 'light' ? '#FFFFFF' : p.palette.surface}" stroke="${c.line}"/>`).join('')}
    `),
    ...[0, 1, 2].map(i => layerImg(p.mediaKeys[i % p.mediaKeys.length], 96 + i * 496, 380, 432, 330, { r: 12 })),
    layerSvg(`
      ${[0, 1, 2].map(i => {
        const x = 108 + i * 496, y = 754, card = p.cards[i % p.cards.length];
        return `<rect x="${x}" y="${y - 22}" width="${Math.max(96, card.tag.length * 10 + 30)}" height="32" rx="16" fill="${rgba(p.palette.accent, 0.16)}"/>`
          + textEl(x + 14, y, card.tag, { font: 'JetBrains Mono', size: 12, weight: 600, fill: p.palette.accent })
          + textEl(x, y + 58, card.title, { font: 'Space Grotesk', size: 28, weight: 700, fill: c.ink })
          + textEl(x, y + 96, card.subtitle.slice(0, 34), { font: 'Manrope', size: 16, fill: c.muted });
      }).join('')}
      ${textEl(80, 960, 'INTERACTIVE SECTION PREVIEW AVAILABLE ON THE DETAIL PAGE', { font: 'JetBrains Mono', size: 12, fill: c.muted, spacing: 2 })}
    `),
  ];
  return steps;
}

function buildRetro(p) {
  const cream = '#F2E7D3';
  const ink = '#2A190F';
  const terra = '#C8502C';
  const ochre = '#D89B3D';
  return [
    layerSvg(`
      <rect width="${W}" height="${H}" fill="${cream}"/>
      <circle cx="1130" cy="410" r="310" fill="${terra}"/>
      <circle cx="1130" cy="410" r="250" fill="${ochre}" opacity="0.55"/>
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${700}" y="${430 + i * 42}" width="860" height="${10 + i * 3}" fill="${cream}"/>`).join('')}
      <rect x="0" y="0" width="${W}" height="110" fill="${ink}"/>
      ${textEl(64, 70, p.brand, { font: 'Space Grotesk', size: 32, weight: 700, fill: cream, spacing: 2 })}
      ${p.nav.map((n, i) => textEl(600 + i * 220, 68, n.toUpperCase(), { font: 'JetBrains Mono', size: 17, fill: cream })).join('')}
      <rect x="0" y="780" width="1600" height="220" fill="${ink}"/>
      ${textEl(64, 196, 'ARCHIVE  /  CHAMPIONSHIP HERITAGE', { font: 'JetBrains Mono', size: 17, fill: terra, spacing: 3 })}
      ${textEl(60, 318, p.headline, { font: 'Space Grotesk', size: fitSize(p.headline, 820, 92, 0.58), weight: 700, fill: ink, spacing: -2 })}
      ${textEl(64, 422, p.headlineItalic || 'Born on sun', { font: 'Instrument Serif', size: 96, style: 'italic', fill: terra })}
      ${wrapWords(p.subline, 32).slice(0, 3).map((ln, i) => textEl(64, 490 + i * 34, ln, { font: 'Manrope', size: 23, weight: 600, fill: ink })).join('')}
      <rect x="64" y="640" width="340" height="68" fill="${terra}"/>
      ${textEl(234, 684, p.ctaLabel.toUpperCase(), { font: 'Space Grotesk', size: 22, weight: 700, fill: cream, anchor: 'middle' })}
      ${p.stats.map((s, i) => textEl(64 + i * 510, 862, cleanLabel(s.value), { font: 'Space Grotesk', size: 62, weight: 700, fill: cream }) + textEl(66 + i * 510, 906, cleanLabel(s.label).toUpperCase(), { font: 'JetBrains Mono', size: 15, fill: ochre, spacing: 2 })).join('')}
      <circle cx="1480" cy="206" r="70" fill="none" stroke="${terra}" stroke-width="3" stroke-dasharray="6 6"/>
      <circle cx="1480" cy="206" r="56" fill="${cream}"/>
      ${textEl(1480, 202, 'EST.', { font: 'JetBrains Mono', size: 14, weight: 600, fill: ink, anchor: 'middle' })}
      ${textEl(1480, 226, '1974', { font: 'Space Grotesk', size: 26, weight: 700, fill: terra, anchor: 'middle' })}
    `),
  ];
}

function buildBackground(p) {
  const style = p.backgroundStyle || 'silk';
  const extra = {
    contours: `
      ${Array.from({ length: 16 }, (_, i) => {
        const pts = Array.from({ length: 21 }, (_, j) => {
          const x = j * 86 - 40;
          const y = 80 + i * 58 + Math.sin(j * 0.42 + i * 0.55) * 34 + Math.cos(j * 0.2 - i * 0.4) * 26;
          return `${x.toFixed(0)},${y.toFixed(0)}`;
        });
        return `<polyline points="${pts.join(' ')}" fill="none" stroke="${i % 4 === 0 ? p.palette.accent : '#3A3328'}" stroke-opacity="${i % 4 === 0 ? 0.65 : 0.28}" stroke-width="${i % 4 === 0 ? 2.2 : 1.4}"/>`;
      }).join('')}
      <circle cx="1180" cy="470" r="190" fill="none" stroke="${p.palette.accent}" stroke-width="1.5" stroke-opacity="0.5"/>
      <circle cx="1180" cy="470" r="340" fill="none" stroke="${p.palette.accent}" stroke-width="1" stroke-opacity="0.3"/>
    `,
    mist: `
      <defs>
        <radialGradient id="m1" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#E6C690" stop-opacity="0.75"/><stop offset="100%" stop-color="#E6C690" stop-opacity="0"/></radialGradient>
        <radialGradient id="m2" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#C9D4C4" stop-opacity="0.65"/><stop offset="100%" stop-color="#C9D4C4" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="520" cy="430" rx="640" ry="420" fill="url(#m1)"/>
      <ellipse cx="1120" cy="620" rx="680" ry="440" fill="url(#m2)"/>
    `,
    silk: `
      <defs><radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="40%" stop-color="#0B0C0F" stop-opacity="0"/><stop offset="100%" stop-color="#0B0C0F" stop-opacity="0.72"/></radialGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#vig)"/>
    `,
    chrome: `<rect width="${W}" height="${H}" fill="#0B0D12" opacity="0.16"/>`,
    prism: `<rect width="${W}" height="${H}" fill="#0D0F14" opacity="0.12"/>`,
    retro: '',
  }[style] || '';

  return [
    layerImg(p.mediaKeys[0], 0, 0, W, H, {
      brightness: p.theme === 'light' ? 1.02 : 0.94,
      sat: style === 'silk' ? 1.08 : 1,
      position: 'center',
    }),
    layerSvg(`
      ${extra}
      <!-- Subtle technical frame marks typical of motion background libraries -->
      <g stroke="${p.theme === 'light' ? 'rgba(35,30,24,0.38)' : 'rgba(246,241,229,0.4)'}" stroke-width="2" fill="none">
        <path d="M40 72 V40 H72 M1528 40 H1560 V72 M40 928 V960 H72 M1528 960 H1560 V928"/>
      </g>
      ${textEl(92, 944, `${p.brand}   ·   ${p.headline.toUpperCase()}`, { font: 'JetBrains Mono', size: 15, fill: p.theme === 'light' ? 'rgba(35,30,24,0.6)' : 'rgba(246,241,229,0.68)', spacing: 2 })}
      ${textEl(1508, 944, 'LIVE AMBIENT BACKGROUND', { font: 'JetBrains Mono', size: 14, fill: p.theme === 'light' ? 'rgba(35,30,24,0.55)' : 'rgba(246,241,229,0.62)', anchor: 'end', spacing: 2 })}
    `),
  ];
}

function getSteps(p) {
  if (p.kind === 'background') return buildBackground(p);
  switch (p.layout) {
    case 'cinematic': return buildCinematic(p);
    case 'editorial': return buildEditorial(p);
    case 'split': return buildSplit(p);
    case 'minimal': return buildMinimal(p);
    case 'product': return buildProduct(p);
    case 'glass': return buildGlass(p);
    case 'brutalist': return buildBrutalist(p);
    case 'gallery': return buildGallery(p);
    case 'bento': return buildBento(p);
    case 'pricing': return buildPricing(p);
    case 'dashboard': return buildDashboard(p);
    case 'retro': return buildRetro(p);
    case 'section-hero': return buildSectionHero(p);
    case 'section-story': return buildSectionStory(p);
    default: return buildEditorial(p);
  }
}

async function renderLayerBuffer(layer) {
  if (layer.kind === 'svg') {
    const svg = svgDoc(layer.inner, layer.w, layer.h);
    return sharp(Buffer.from(svg)).resize(Math.round(layer.w), Math.round(layer.h)).png().toBuffer();
  }
  const srcPath = sourceFiles[layer.key];
  if (!srcPath || !fs.existsSync(srcPath)) throw new Error(`Missing source image key: ${layer.key}`);
  const w = Math.round(layer.w), h = Math.round(layer.h);
  let pipe = sharp(srcPath).resize(w, h, { fit: 'cover', position: layer.position || 'attention' });
  const brightness = layer.brightness ?? 1;
  const sat = layer.sat ?? 1;
  if (brightness !== 1 || sat !== 1) pipe = pipe.modulate({ brightness, saturation: sat });
  const base = await pipe.ensureAlpha().png().toBuffer();
  if (layer.r && layer.r > 0) {
    const mask = Buffer.from(svgDoc(`<rect x="0" y="0" width="${w}" height="${h}" rx="${layer.r}" ry="${layer.r}" fill="#000"/>`, w, h));
    const maskPng = await sharp(mask).resize(w, h).png().toBuffer();
    return sharp(base).composite([{ input: maskPng, left: 0, top: 0, blend: 'dest-in' }]).png().toBuffer();
  }
  return base;
}

async function renderProject(p) {
  const steps = getSteps(p);
  const buffers = await Promise.all(steps.map(renderLayerBuffer));
  const composites = steps.map((s, i) => ({ input: buffers[i], left: Math.round(s.x), top: Math.round(s.y) }));
  const full = await sharp({ create: { width: W, height: H, channels: 4, background: p.palette.bg } })
    .composite(composites)
    .webp({ quality: 84, effort: 5 })
    .toBuffer();
  fs.writeFileSync(path.join(OUT_PREVIEWS, `${p.slug}.webp`), full);
  const thumb = await sharp(full).resize(800, 500, { fit: 'cover' }).webp({ quality: 80, effort: 5 }).toBuffer();
  fs.writeFileSync(path.join(OUT_PREVIEWS, `${p.slug}-thumb.webp`), thumb);
}

async function buildMediaLibrary() {
  for (const [key, srcPath] of Object.entries(sourceFiles)) {
    if (!fs.existsSync(srcPath)) continue;
    await sharp(srcPath).resize(1280, 900, { fit: 'cover', position: 'attention' }).webp({ quality: 80, effort: 4 }).toFile(path.join(OUT_MEDIA, `${key}.webp`));
    await sharp(srcPath).resize(640, 450, { fit: 'cover', position: 'attention' }).webp({ quality: 78, effort: 4 }).toFile(path.join(OUT_MEDIA, `${key}-sm.webp`));
  }
}

async function main() {
  console.log('Building local WebP media library...');
  await buildMediaLibrary();
  console.log('Rendering 42 concept website previews...');
  const queue = [...projects];
  async function worker() {
    while (queue.length) {
      const p = queue.shift();
      await renderProject(p);
      process.stdout.write('.');
    }
  }
  await Promise.all(Array.from({ length: 5 }, worker));
  console.log('\nWriting src/data/catalog.json');
  fs.writeFileSync(path.join(ROOT, 'src/data/catalog.json'), JSON.stringify(projects, null, 2) + '\n');
  console.log('Done:', projects.length, 'projects');
}

main().catch(err => { console.error(err); process.exit(1); });
