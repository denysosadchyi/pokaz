#!/usr/bin/env node
// Гейт дизайн-системи: design-system/tokens.css, components/*.css, index.css, вітрина, inventory.md.
// Правила — tools/ds/RULES.md. Код виходу 1 — є помилки. Попередження код виходу не змінюють.
//
//   node tools/ds/check.mjs                  перевірка
//   node tools/ds/check.mjs --hook           хук PostToolUse: JSON зі stdin, код 2 при помилках
//   node tools/ds/check.mjs --staged         pre-commit: ще й невідстежені файли
//   node tools/ds/check.mjs --accept-showcase записати поточну розмітку вітрини як еталон
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DS = join(ROOT, 'design-system');
const P = {
  tokens: join(DS, 'tokens.css'),
  index: join(DS, 'index.css'),
  comps: join(DS, 'components'),
  docs: join(DS, 'docs'),
  showcase: join(DS, 'docs', 'index.html'),
  docsCss: join(DS, 'docs', 'docs.css'),
  patterns: join(DS, 'docs', 'patterns.html'),
  frame: join(ROOT, 'wireframes', '_frame.css'),
  inventory: join(DS, 'inventory.md'),
  showcaseTags: join(ROOT, 'tools', 'ds', 'showcase-tags.txt'),
};
const ONE_OFF = 'one-off.css';
const BASE = 'base.css';
const RULE = 'Порядок — CLAUDE.md, «Внесок у систему»'; // цей хвіст мають помилки про внесок у систему
// Класи без стилю: їх бере скрипт. Причина обов'язкова
const HOOK_CLASSES = new Map([
  ['cx-submit', 'wireframes/_digits.js шукає за ним посилання подачі'],
]);
// Каркас сторінки: він складає екран, а не блок, тому вітрина його не показує. Причина обов'язкова
const SKELETON_CLASSES = new Map([
  ['wf-layout', 'сітка «робота і довідка» на весь екран'],
  ['wf-flow', 'службова смуга маршруту поза рамкою продукту'],
  ['wf-note', 'службова примітка поза рамкою продукту'],
  ['wf-menu-backdrop', 'затемнення всього екрана під меню рахунків'],
  ['wf-modal--menu', 'шар меню рахунків на весь екран'],
]);

const errors = [];
const warnings = [];
const err = (file, line, msg) => errors.push(`${rel(file)}${line ? ':' + line : ''}: ${msg}`);
const warn = (file, line, msg) => warnings.push(`${rel(file)}${line ? ':' + line : ''}: ${msg}`);
const rel = (f) => relative(ROOT, f);
const read = (f) => readFileSync(f, 'utf8');

// ── CSS-розбір ─────────────────────────────────────────────────────────
function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
}
// Дерево: {type:'rule', selector, body, line} | {type:'at', name, prelude, items, line}
//         | {type:'atrule', name, prelude, body, line} | {type:'stmt', text, line}
function parseCss(src) {
  const s = stripComments(src);
  let i = 0;
  const lineAt = (pos) => s.slice(0, pos).split('\n').length;
  const NESTED = /^@(media|container|supports|layer|scope)\b/;
  function skipString() {
    const q = s[i++];
    while (i < s.length && s[i] !== q) { if (s[i] === '\\') i++; i++; }
    i++;
  }
  function readBody() {
    const start = i;
    let depth = 1;
    while (i < s.length) {
      const c = s[i];
      if (c === '"' || c === "'") { skipString(); continue; }
      if (c === '{') depth++;
      if (c === '}' && --depth === 0) break;
      i++;
    }
    const body = s.slice(start, i);
    i++;
    return body;
  }
  function block() {
    const items = [];
    let bufStart = -1;
    while (i < s.length) {
      const c = s[i];
      if (bufStart < 0 && !/\s/.test(c) && c !== '}') bufStart = i;
      if (c === '"' || c === "'") { skipString(); continue; }
      if (c === '{') {
        const prelude = s.slice(bufStart, i).trim();
        const line = lineAt(bufStart);
        i++;
        if (NESTED.test(prelude)) {
          items.push({ type: 'at', name: prelude.match(/^@[\w-]+/)[0], prelude, items: block(), line });
        } else if (prelude.startsWith('@')) {
          items.push({ type: 'atrule', name: prelude.match(/^@[\w-]+/)[0], prelude, body: readBody(), line });
        } else {
          items.push({ type: 'rule', selector: prelude, body: readBody(), line });
        }
        bufStart = -1;
        continue;
      }
      if (c === '}') { i++; return items; }
      if (c === ';') {
        if (bufStart >= 0) items.push({ type: 'stmt', text: s.slice(bufStart, i).trim(), line: lineAt(bufStart) });
        bufStart = -1;
      }
      i++;
    }
    return items;
  }
  return block();
}
// Розділити рядок за роздільником поза дужками і лапками.
function splitTop(str, sep) {
  const out = [];
  let depth = 0, cur = '', q = null;
  for (let k = 0; k < str.length; k++) {
    const c = str[k];
    if (q) { cur += c; if (c === '\\') { cur += str[++k] ?? ''; } else if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { q = c; cur += c; continue; }
    if (c === '(' || c === '[') depth++;
    if (c === ')' || c === ']') depth--;
    if (c === sep && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += c;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter(Boolean);
}
function decls(body) {
  return splitTop(body, ';').map((d) => {
    const k = d.indexOf(':');
    return k < 0 ? null : { prop: d.slice(0, k).trim().toLowerCase(), value: d.slice(k + 1).trim() };
  }).filter(Boolean);
}
// Усі правила з контекстом @media / @container.
function flatRules(items, ctx = []) {
  const out = [];
  for (const it of items) {
    if (it.type === 'rule') out.push({ ...it, ctx: ctx.join(' ') });
    else if (it.type === 'at') out.push(...flatRules(it.items, [...ctx, it.prelude.replace(/\s+/g, ' ')]));
    else if (it.type === 'atrule') out.push({ ...it, ctx: ctx.join(' ') });
  }
  return out;
}
const varRefs = (v) => [...v.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]);

// ── Літерали ───────────────────────────────────────────────────────────
const RE_HEX = /(^|[^\w%&])#([0-9a-fA-F]{3,8})\b/g;
const RE_FN_COLOR = /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/i;
const RE_PX = /(-?\d*\.?\d+)px\b/g;
const RE_ABS = /(?<![\w.-])-?(?:\d+\.?\d*|\.\d+)(?:rem|pt|pc|cm|mm|in)\b/g;
const RE_TIME = /(?<![\w.-])(?:\d+\.?\d*|\.\d+)m?s\b/g;
const RE_EM = /(?<![\w.-])-?(?:\d+\.?\d*|\.\d+)(?:em|ex|ch|cap|ic)\b/g;
// Усі назви кольорів CSS
const NAMED_COLORS = new RegExp(`(?<![\\w-])(${('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen').replace(/ /g, '|')})(?![\\w-])`, 'i');
// Пласкі імена старого tokens.css. Їх немає ні в токенах, ні в компонентах
const OLD_NAMES = new Set('bg bg-grain bg-mesh bg-tint-1 color-accent color-accent-hover color-accent-ink color-bg color-on-accent color-surface color-surface-2 color-surface-hi glass-edge photo-band'.split(' ').map((n) => '--' + n));
const dropUrls = (v) => v.replace(/url\((?:"[^"]*"|'[^']*'|[^)]*)\)/g, 'url()');

function colorKey(lit) {
  let m = lit.match(/^#([0-9a-f]{3,8})$/i);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    const n = (k) => parseInt(h.slice(k, k + 2), 16);
    return { rgb: `${n(0)},${n(2)},${n(4)}`, a: h.length === 8 ? +(n(6) / 255).toFixed(3) : 1 };
  }
  m = lit.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i);
  if (m) {
    let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { rgb: `${+m[1]},${+m[2]},${+m[3]}`, a: +a.toFixed(4) };
  }
  return null;
}
function colorLiterals(v) {
  const out = [];
  const plain = dropUrls(v);
  for (const m of plain.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g)) out.push(m[0]);
  return out;
}
function pxLiterals(v) {
  return [...dropUrls(v).matchAll(RE_PX)].map((m) => Math.abs(parseFloat(m[1])));
}

// ── Токени ─────────────────────────────────────────────────────────────
function loadTokens() {
  const src = read(P.tokens);
  const tree = parseCss(src);
  const roots = tree.filter((it) => it.type === 'rule' && it.selector === ':root');
  const levels = ['primitive', 'semantic'];
  const map = new Map(); // name -> {level, value, line}
  if (roots.length !== 2) err(P.tokens, 0, `має бути два блоки :root (PRIMITIVE, SEMANTIC), знайдено ${roots.length}. Псевдонімів старих імен більше немає`);
  for (const it of tree) if (!roots.includes(it)) err(P.tokens, it.line, `зайве у файлі: ${(it.selector || it.prelude || it.text).slice(0, 60)}. Тут лише два блоки :root`);
  roots.slice(0, 2).forEach((r, k) => {
    for (const d of decls(r.body)) {
      if (!d.prop.startsWith('--')) continue;
      if (OLD_NAMES.has(d.prop)) err(P.tokens, lineOfToken(src, d.prop), `старе ім'я ${d.prop}. Бери роль SEMANTIC`);
      if (map.has(d.prop)) err(P.tokens, r.line, `токен ${d.prop} оголошено двічі`);
      map.set(d.prop, { level: levels[k], value: d.value.replace(/\s+/g, ' '), line: lineOfToken(src, d.prop) });
    }
  });
  return { src, map };
}
function lineOfToken(src, name) {
  const re = new RegExp(`^\\s*${name.replace(/[-]/g, '\\-')}\\s*:`, 'm');
  const m = re.exec(src);
  return m ? src.slice(0, m.index).split('\n').length : 0;
}
// Колір або зображення: літерал кольору, color-mix, url(), або посилання на такий токен.
function isColorToken(name, map, seen = new Set()) {
  const t = map.get(name);
  if (!t || seen.has(name)) return false;
  seen.add(name);
  const v = t.value;
  if (RE_FN_COLOR.test(v) || /#[0-9a-f]{3,8}\b/i.test(dropUrls(v)) || /color-mix\(|url\(|gradient\(/.test(v)) return true;
  if (/\btransparent\b|\bcurrentcolor\b/i.test(v)) return true;
  return varRefs(v).some((r) => isColorToken(r, map, seen));
}

// Коментар на рядку токена або на рядках його значення
function hasComment(lines, t) {
  for (let k = t.line - 1; k >= 0 && k < lines.length; k++) {
    if (/\/\*\s*[^\s*]/.test(lines[k])) return true;
    if (lines[k].includes(';')) return false;
  }
  return false;
}
function checkTokens(tok) {
  const { src, map } = tok;
  const lines = src.split('\n');
  for (const [name, t] of map) {
    if (t.level === 'semantic') {
      if (!/var\(/.test(t.value)) err(P.tokens, t.line, `SEMANTIC ${name}: значення без var(). Роль бере primitive через var()`);
      const plain = dropUrls(t.value);
      if (colorLiterals(plain).length || NAMED_COLORS.test(plain.replace(/var\([^)]*\)/g, '')))
        err(P.tokens, t.line, `SEMANTIC ${name}: літерал кольору. Колір має бути primitive-токеном`);
      if (!isColorToken(name, map)) err(P.tokens, t.line, `SEMANTIC ${name}: не колір. Геометрія семантичного рівня не має`);
      if (!hasComment(lines, t)) err(P.tokens, t.line, `SEMANTIC ${name}: немає коментаря. Коментар каже, де роль працює`);
    }
    for (const r of varRefs(t.value)) {
      if (!map.has(r)) err(P.tokens, t.line, `${name}: невідомий токен ${r}`);
      else if (map.get(r).level !== 'primitive')
        err(P.tokens, t.line, `${t.level.toUpperCase()} ${name} посилається на ${map.get(r).level} ${r}. Токен бере лише primitive`);
    }
  }
}

// Нове значення входить у систему лише як primitive-токен з коментарем, навіщо воно. Решта значень є в еталоні.
const BASE_COMMIT = '68f1f7e'; // останній коміт уроку 7: еталон значень. Не HEAD: після коміту уроку 8 цих файлів у HEAD немає
function baselineText() {
  const parts = [];
  const git = (path) => { 
    try { return execFileSync('git', ['show', `${BASE_COMMIT}:${path}`], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); }
    catch { err(join(ROOT, path), 0, `git не дав файл з коміту ${BASE_COMMIT}. Без еталона значень перевірка неповна`); return ''; }
  };
  parts.push(git('concept/tokens.css'));
  for (const f of ['wireframes/_concept.css', 'wireframes/_frame.css', 'wireframes/_concept-reading.css', 'wireframes/_concept-bill.css',
    'wireframes/_concept-cards.css', 'wireframes/_concept-account.css', 'wireframes/_concept-history.css']) parts.push(git(f));
  const frozen = join(ROOT, 'tools/ds/baseline-kit.txt'); // значення kit.css після його видалення
  if (existsSync(frozen)) parts.push(read(frozen));
  else err(frozen, 0, 'еталону значень kit.css немає');
  return stripComments(parts.join('\n'));
}
const FRAME_WIDTHS = new Set(['1200px', '380px']); // ширини вікна, на яких рамка показу стає вужчою. До продукту вони не належать
function checkNoNewValues(files, tok) {
  const base = baselineText();
  const colors = new Set(), rgbs = new Set(), px = new Set();
  for (const lit of colorLiterals(base)) { const c = colorKey(lit); if (c) { colors.add(`${c.rgb}/${c.a}`); rgbs.add(c.rgb); } }
  for (const n of pxLiterals(base)) px.add(n);
  const fresh = (value) => [
    ...colorLiterals(value).filter((lit) => { const c = colorKey(lit); return c && !colors.has(`${c.rgb}/${c.a}`) && !(c.a === 1 && rgbs.has(c.rgb)); }),
    ...pxLiterals(value).filter((n) => !px.has(n)).map((n) => `${n}px`),
  ];
  const lines = tok.src.split('\n');
  const passed = [];
  for (const [name, t] of tok.map) {
    const add = fresh(t.value);
    if (!add.length) continue;
    if (t.level !== 'primitive') err(P.tokens, t.line, `${name}: нове значення ${add.join(', ')} на рівні SEMANTIC. Додайте його як primitive, а роль нехай бере var(). ${RULE}`);
    else if (!hasComment(lines, t)) err(P.tokens, t.line, `${name}: нове значення ${add.join(', ')} без коментаря. Спершу шукайте наявний токен. Якщо його немає, допишіть у рядку /* навіщо це значення */. ${RULE}`);
    else passed.push(t.value);
  }
  for (const v of passed) {
    for (const lit of colorLiterals(v)) { const c = colorKey(lit); if (c) { colors.add(`${c.rgb}/${c.a}`); rgbs.add(c.rgb); } }
    for (const n of pxLiterals(v)) px.add(n);
  }
  // Умова @media не бере var(), а рамка має свої літерали. Тут значення мусить уже бути в еталоні або в tokens.css
  const where = `Спершу додайте його у design-system/tokens.css як primitive з коментарем. ${RULE}`;
  for (const f of [...files, P.frame]) for (const r of flatRules(parseCss(read(f)))) {
    if (r.ctx) for (const v of fresh(r.ctx)) if (f !== P.frame || !FRAME_WIDTHS.has(v)) err(f, r.line, `умова @media: нове значення ${v}. ${where}`);
    if (f === P.frame && r.body) for (const d of decls(r.body)) for (const v of fresh(dropUrls(d.value))) err(f, r.line, `${d.prop}: нове значення ${v}. ${where}`);
  }
}

// ── Компоненти ─────────────────────────────────────────────────────────
function componentFiles() {
  if (!existsSync(P.comps)) { err(P.comps, 0, 'теки components/ немає'); return []; }
  return readdirSync(P.comps).filter((f) => f.endsWith('.css')).sort().map((f) => join(P.comps, f));
}
function checkComponent(file, tok) {
  const src = read(file);
  const tree = parseCss(src);
  const stmts = (items) => items.flatMap((it) => it.type === 'stmt' ? [it] : it.type === 'at' ? stmts(it.items) : []);
  for (const it of stmts(tree)) err(file, it.line, `зайве у файлі: ${it.text.slice(0, 60)}. @import стоїть лише в index.css`);
  const rules = flatRules(tree);
  const local = new Set();
  for (const r of rules) if (r.type === 'rule') for (const d of decls(r.body)) if (d.prop.startsWith('--')) local.add(d.prop);
  for (const name of local) {
    if (OLD_NAMES.has(name)) err(file, 0, `старе ім'я ${name}. Бери роль SEMANTIC`);
    else if (tok.map.has(name)) err(file, 0, `${name} — токен. Компонент його не змінює`);
    else if (!/^--(cx|wf)-/.test(name)) err(file, 0, `локальна змінна ${name}. Її ім'я починається з --cx- або --wf-`);
  }
  for (const r of rules) {
    if (r.type === 'atrule') {
      if (r.name === '@font-face') continue; // підключення файлу шрифту — не клас
      checkValues(file, r.line, r.prelude + ' ' + r.body, tok, local, r.name);
      continue;
    }
    if (/:(hover|active|focus-visible)\b/.test(r.selector)) for (const d of decls(r.body))
      if (/^(transform|translate|scale|padding|margin|(min-|max-)?(width|height)|font-size|font-weight|border-width)(-|$)/.test(d.prop)) err(file, r.line, `${d.prop} у стані ${r.selector.slice(0, 50)}. Стан не змінює розмір і місце елемента`);
    if (/:root\b/.test(r.selector)) err(file, r.line, 'компонент не оголошує токени в :root. Токени — лише в tokens.css');
    for (const d of decls(r.body)) checkValues(file, r.line, d.value, tok, local, d.prop);
  }
}
function checkValues(file, line, value, tok, local, prop) {
  const plain = dropUrls(value);
  if (/url\(\s*["']?data:/.test(value)) err(file, line, `${prop}: data URL у класі. Зображення — токен у tokens.css`);
  for (const m of plain.matchAll(RE_HEX)) err(file, line, `${prop}: hex #${m[2]}. Колір — через semantic-токен`);
  if (RE_FN_COLOR.test(plain)) err(file, line, `${prop}: функція кольору. Колір — через semantic-токен`);
  if (/\bcolor-mix\(/i.test(plain)) err(file, line, `${prop}: color-mix(). Прозорий відтінок — semantic-токен у tokens.css`);
  for (const m of plain.matchAll(RE_ABS)) err(file, line, `${prop}: ${m[0]}. Геометрія — через primitive-токен`);
  for (const m of plain.matchAll(RE_EM)) if (m[0] !== '1em' && parseFloat(m[0]) !== 0) err(file, line, `${prop}: ${m[0]}. Частка кегля — через primitive-токен`);
  for (const m of plain.replace(/var\([^)]*\)/g, '').matchAll(RE_TIME)) if (parseFloat(m[0]) !== 0) err(file, line, `${prop}: ${m[0]}. Тривалість — через токен --time-*`);
  if (NAMED_COLORS.test(plain.replace(/var\([^)]*\)/g, '').replace(/"[^"]*"|'[^']*'/g, ''))) err(file, line, `${prop}: назва кольору`);
  for (const m of plain.matchAll(RE_PX)) err(file, line, `${prop}: ${m[0]}. Геометрія — через primitive-токен`);
  if (/^font(-family)?$/.test(prop) && /["']|[a-z]/i.test(value.replace(/var\([^)]*\)/g, '').replace(/\b(inherit|normal|italic)\b|!important/g, '')))
    err(file, line, `${prop}: назва шрифту. Шрифт — через токен --font-*`);
  if (prop === 'font-weight' && !/^(var\(--weight-[\w-]+\)|inherit)(\s*!important)?$/.test(value)) err(file, line, `font-weight: ${value}. Накреслення — через токен --weight-*`);
  for (const name of varRefs(value)) {
    if (local.has(name)) continue;
    const t = tok.map.get(name);
    if (!t) { err(file, line, `${prop}: невідомий токен ${name}`); continue; }
    if (t.level === 'primitive' && isColorToken(name, tok.map)) err(file, line, `${prop}: primitive-колір ${name}. Колір — лише через semantic-роль`);
  }
}

// ── index.css ──────────────────────────────────────────────────────────
function checkIndex(files) {
  if (!existsSync(P.index)) { err(P.index, 0, 'файлу немає'); return []; }
  // Дозволений лише запис @import "шлях"; без media, layer і supports: інакше стиль діє не завжди
  const RE_IMPORT = /@import\s+"([^"]+)"\s*;/g;
  const src = stripComments(read(P.index));
  const imports = [...src.matchAll(RE_IMPORT)].map((m) => m[1]);
  const rest = src.replace(RE_IMPORT, '').trim();
  if (rest) err(P.index, 0, `у файлі лише @import "шлях"; без умов. Зайве: ${rest.slice(0, 60)}`);
  for (const x of imports) if (x !== 'tokens.css' && !/^components\/[\w-]+\.css$/.test(x)) err(P.index, 0, `@import ${x}: дозволені лише tokens.css і components/*.css`);
  if (imports.filter((x) => x === 'tokens.css').length > 1) err(P.index, 0, '@import tokens.css двічі');
  if (imports[0] !== 'tokens.css') err(P.index, 0, 'перший @import — tokens.css');
  const listed = imports.filter((x) => x.startsWith('components/')).map((x) => x.slice('components/'.length));
  const names = files.map((f) => basename(f));
  for (const n of names) if (!listed.includes(n)) err(P.index, 0, `немає @import components/${n}`);
  for (const n of listed) if (!names.includes(n)) err(P.index, 0, `@import components/${n}: файлу немає`);
  const dup = listed.filter((x, k) => listed.indexOf(x) !== k);
  for (const d of dup) err(P.index, 0, `@import components/${d} двічі`);
  if (imports.at(-1) !== `components/${ONE_OFF}`) err(P.index, 0, `${ONE_OFF} — останній @import: «Разове» стоїть після компонентів`);
  return listed.map((n) => join(P.comps, n));
}

// ── inventory.md ───────────────────────────────────────────────────────
function checkInventory(files) {
  const md = read(P.inventory);
  const [main, oneOffPart = ''] = md.split(/^## Разове\s*$/m);
  const filesSection = (md.split(/^## Файли компонентів\s*$/m)[1] || '').split(/^## /m)[0];
  const tablePart = main.split(/^## Файли компонентів\s*$/m)[0];
  const components = [...tablePart.matchAll(/^\|\s*\*\*([^*]+)\*\*/gm)].map((m) => m[1].trim());
  if (!filesSection) { err(P.inventory, 0, 'немає розділу «Файли компонентів»'); return { oneOffClasses: new Set() }; }
  const rows = [...filesSection.matchAll(/^\|\s*([^|]+?)\s*\|\s*`components\/([\w.-]+\.css)`\s*\|/gm)].map((m) => ({ name: m[1].replace(/\*\*/g, '').trim(), file: m[2] }));
  const byName = new Map(rows.map((r) => [r.name, r.file]));
  for (const c of components) if (!byName.has(c)) err(P.inventory, 0, `компонент «${c}» не має рядка у «Файли компонентів»`);
  const names = new Set(files.map((f) => basename(f)));
  for (const r of rows) if (!names.has(r.file)) err(P.inventory, 0, `«${r.name}»: файлу components/${r.file} немає`);
  const listed = new Set(rows.map((r) => r.file));
  for (const n of names) if (!listed.has(n)) err(P.inventory, 0, `components/${n} не має рядка у «Файли компонентів»`);
  for (const r of rows) if (!components.includes(r.name) && ![BASE, ONE_OFF].includes(r.file))
    err(P.inventory, 0, `«${r.name}»: такого компонента в таблицях інвентаря немає`);
  // Один компонент — одна сторінка вітрини. Зміст вітрини має посилання на неї
  const contents = read(P.showcase);
  const paged = new Map();
  for (const line of filesSection.split('\n')) {
    const c = line.split('|').map((x) => x.trim());
    const m = (c[3] || '').match(/^\[docs\/([\w-]+\.html)\]\(docs\/\1\)$/);
    if (m) paged.set(c[1], m[1]);
  }
  for (const c of components) {
    const f = paged.get(c);
    if (!f) { err(P.inventory, 0, `компонент «${c}» не має сторінки вітрини у «Файли компонентів»`); continue; }
    if (!existsSync(join(P.docs, f))) err(P.inventory, 0, `«${c}»: сторінки docs/${f} немає`);
    else {
      if (!contents.includes(`href="${f}"`)) err(P.showcase, 0, `зміст вітрини не має посилання на ${f}`);
      checkStates(join(P.docs, f), c);
    }
  }
  // Класи «Разове», яких немає в таблицях компонентів.
  const cls = (t) => new Set([...t.matchAll(/\.((?:wf|cx)-[\w-]+)/g)].map((m) => m[1]));
  const common = cls(tablePart);
  const oneOffClasses = new Set([...cls(oneOffPart.split(/^## Файли компонентів/m)[0])].filter((c) => !common.has(c)));
  return { oneOffClasses };
}
// Сторінка компонента каже, як він відповідає на дію людини. Статичний компонент каже, чому станів немає
function checkStates(file, name) {
  const html = read(file).replace(/<!--[\s\S]*?-->/g, '');
  const part = html.split(/<h2 id="stany">Стани взаємодії<\/h2>/)[1];
  if (part === undefined) { err(file, 0, `«${name}»: немає блоку <h2 id="stany">Стани взаємодії</h2>. Покажіть hover, active, focus-visible, disabled або напишіть, чому станів немає. ${RULE}`); return; }
  if (!/<(p|table|figure|div)\b[^>]*>\s*\S/.test(part.split('</section>')[0])) err(file, 0, `«${name}»: блок «Стани взаємодії» порожній. ${RULE}`);
}
function stripNot(sel) {
  let out = '', i = 0;
  while (i < sel.length) {
    if (sel.startsWith(':not(', i)) {
      let depth = 0, j = i + 4;
      for (; j < sel.length; j++) { if (sel[j] === '(') depth++; else if (sel[j] === ')' && --depth === 0) break; }
      i = j + 1;
    } else out += sel[i++];
  }
  return out;
}
function checkOneOffPlacement(files, oneOffClasses) {
  for (const f of files) {
    if ([ONE_OFF, BASE].includes(basename(f))) continue;
    for (const r of flatRules(parseCss(read(f)))) {
      if (r.type !== 'rule') continue;
      // Клас усередині :not(…) — умова «без цього блоку», а не стиль блоку. Його гейт пропускає.
      for (const m of stripNot(r.selector).matchAll(/\.((?:wf|cx)-[\w-]+)/g))
        if (oneOffClasses.has(m[1])) err(f, r.line, `клас .${m[1]} — з «Разове». Його місце — ${ONE_OFF}`);
    }
  }
}

// ── Вітрина ────────────────────────────────────────────────────────────
// Сторінки вітрини: index.html — зміст, далі сторінка на компонент і why.html
const docPages = () => readdirSync(P.docs).filter((f) => f.endsWith('.html')).sort().map((f) => join(P.docs, f));
function showcaseTags() {
  return docPages().flatMap((f) => [`# ${basename(f)}`, ...pageTags(read(f))]);
}
function pageTags(html) {
  const body = html.slice(html.search(/<body[\s>]/), html.search(/<\/body>/));
  return [...body.matchAll(/<\/?[a-zA-Z][^>]*>/g)].map((m) => m[0].replace(/\s+/g, ' '))
    .filter((t) => !/^<\/?code\b/.test(t) && !/^<link\b/.test(t));
}
// Стилі сторінки. on: стиль справді діє. Не діють: preload, alternate, disabled, media=print, <template>, <noscript>, коментар
function styleLinks(html) {
  const live = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(template|noscript|script)\b[\s\S]*?<\/\1\s*>/gi, '');
  return [...live.matchAll(/<link\b[^>]*>/gi)].map((m) => {
    const at = {};
    for (const a of m[0].slice(5, -1).matchAll(/([\w-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) at[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4] ?? '';
    const relList = (at.rel || '').toLowerCase().split(/\s+/);
    return {
      href: (at.href || '').split(/[?#]/)[0],
      sheet: relList.includes('stylesheet'),
      on: relList.includes('stylesheet') && !relList.includes('alternate') && !('disabled' in at) && /^(all|screen)?$/i.test((at.media || '').trim()) && (!at.type || at.type === 'text/css'),
    };
  }).filter((l) => l.href);
}
// Сторінка бере рівно ці стилі, і _frame.css стоїть раніше за index.css: порядок задає каскад
function checkLinks(file, what, html, need, frame, index, ...extra) {
  const links = styleLinks(html);
  const on = links.filter((l) => l.on).map((l) => l.href);
  for (const n of need) if (!on.includes(n)) err(file, 0, `${what} не підключає ${n}`);
  for (const l of links) if (l.sheet && ![...need, ...extra].includes(l.href)) err(file, 0, `${what} підключає ${l.href}. Дозволено лише ${[...need, ...extra].join(', ')}`);
  for (const n of need) if (on.filter((h) => h === n).length > 1) err(file, 0, `${what} підключає ${n} двічі`);
  if (on.includes(frame) && on.includes(index) && on.indexOf(frame) > on.indexOf(index)) err(file, 0, `${index} стоїть раніше за ${frame}. Порядок: спершу ${frame}`);
}
// Екран бере дизайн-систему лише через index.css: kit.css, tokens.css і шари _concept*.css окремо не підключає
// Сіре посилання, яке можна натиснути, — дефект: вимкнене <a> не має href
function checkDisabledLinks(file, html) {
  for (const m of html.matchAll(/<a\b[^>]*>/gi))
    if (/\saria-disabled\s*=\s*["']?true/i.test(m[0]) && /\shref\s*=/i.test(m[0]))
      err(file, html.slice(0, m.index).split('\n').length, 'посилання з aria-disabled="true" має href. Вимкнений елемент не можна натиснути');
}
const SCREEN_CSS = ['_frame.css', '../concept/fonts/fixel.css', '../design-system/index.css'];
function checkScreens() {
  const wf = join(ROOT, 'wireframes');
  for (const f of readdirSync(wf)) {
    if (!f.endsWith('.html')) continue;
    const file = join(wf, f);
    const html = read(file).replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
    checkLinks(file, 'екран', html, SCREEN_CSS, '_frame.css', '../design-system/index.css', '../_nav/nav.css');
    checkDisabledLinks(file, html);
    if (/<style\b/i.test(html)) err(file, 0, 'екран має власний <style>. Стиль — у design-system/components/');
    // Атрибут style несе лише дані екрана: частку, рядок сітки, локальну змінну. Колір, px і шрифт — у компоненті
    for (const m of html.matchAll(/\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
      const v = m[1] ?? m[2];
      const bad = dropUrls(v);
      if (colorLiterals(bad).length || RE_FN_COLOR.test(bad) || /\dpx\b|\drem\b|color-mix\(|\bfont/.test(bad))
        err(file, html.slice(0, m.index).split('\n').length, `style="${v}": колір, розмір або шрифт у розмітці. Місце — компонент`);
    }
  }
}
function checkShowcase() {
  for (const f of docPages()) {
    const html = read(f);
    checkLinks(f, 'вітрина', html, ['../../wireframes/_frame.css', '../../concept/fonts/fixel.css', '../index.css', 'docs.css'], '../../wireframes/_frame.css', '../index.css', '../../_nav/nav.css', 'https://fonts.googleapis.com/css2');
    checkDisabledLinks(f, html);
    if (/<style\b/i.test(html.replace(/<!--[\s\S]*?-->/g, ''))) err(f, 0, 'вітрина має власний <style>. Стиль сторінок вітрини — docs/docs.css');
  }
  if (!existsSync(P.showcaseTags)) { err(P.showcaseTags, 0, 'еталону розмітки немає. Запустіть з --accept-showcase'); return; }
  const want = read(P.showcaseTags).split('\n').filter(Boolean);
  const got = showcaseTags();
  const n = Math.max(want.length, got.length);
  let page = P.showcase, start = 0;
  for (let k = 0; k < n; k++) {
    if (want[k] === got[k]) { if (got[k].startsWith('# ')) { page = join(P.docs, got[k].slice(2)); start = k; } continue; }
    err(page, 0, `розмітка змінилась, тег ${k - start}: було ${want[k] ?? '—'}, стало ${got[k] ?? '—'}`);
    break;
  }
}

// ── Внесок у систему ───────────────────────────────────────────────────
// Спершу стиль і вітрина, потім екран. Клас на екрані мусить мати стиль у системі і місце у вітрині
const cssClasses = (files) => new Set(files.flatMap((f) => flatRules(parseCss(read(f))).filter((r) => r.type === 'rule').flatMap((r) => [...r.selector.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map((m) => m[1]))));
function htmlClasses(src) {
  const live = src.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
  const out = new Map(); // клас -> рядок першої появи
  const take = (list, at) => { for (const c of list.split(/\s+/)) if (c && !/[${}]/.test(c) && !out.has(c)) out.set(c, live.slice(0, at).split('\n').length); };
  for (const m of live.matchAll(/\bclass(?:Name)?\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>;]+))/g)) take(m[1] ?? m[2] ?? (/^class\s*=/.test(m[0]) ? m[3] : ''), m.index);
  for (const m of live.matchAll(/classList\.(?:add|toggle|replace)\(([^)]*)\)/g)) for (const q of m[1].matchAll(/["']([^"']+)["']/g)) take(q[1], m.index);
  return out;
}
function checkContribution(files) {
  const system = cssClasses([...files, P.frame]);
  const shown = new Set(docPages().flatMap((f) => [...htmlClasses(read(f)).keys()]));
  const wf = join(ROOT, 'wireframes');
  const used = new Set();
  for (const f of readdirSync(wf).filter((x) => /\.(html|js)$/.test(x)).sort()) {
    const file = join(wf, f), js = f.endsWith('.js');
    for (const [c, line] of htmlClasses(read(file))) {
      used.add(c);
      if (HOOK_CLASSES.has(c)) continue;
      if (!system.has(c)) err(file, line, `клас .${c} не має стилю в системі. Спершу файл у design-system/components/ і сторінка в design-system/docs/, потім екран. ${RULE}`);
      else if (!js && !shown.has(c) && !SKELETON_CLASSES.has(c)) err(file, line, `класу .${c} немає у вітрині. Покажіть його на сторінці компонента або в docs/patterns.html. ${RULE}`);
    }
  }
  for (const c of [...HOOK_CLASSES.keys(), ...SKELETON_CLASSES.keys()]) if (!used.has(c)) err(join(ROOT, 'tools/ds/check.mjs'), 0, `виняток .${c} більше не потрібен: екрани його не беруть. Приберіть його зі списку`);
  checkPatterns(system);
}
// Патерн складається з наявних класів. Нового стилю він не приносить
function checkPatterns(system) {
  if (!existsSync(P.patterns)) { err(P.patterns, 0, `сторінки патернів немає. ${RULE}`); return; }
  if (!read(P.showcase).includes('href="patterns.html"')) err(P.showcase, 0, 'зміст вітрини не має посилання на patterns.html');
  const html = read(P.patterns);
  const site = new Set(['doc', 'lead', 'pager', 'ex', 'stage', 'device', 'job-ref']);
  for (const [c, line] of htmlClasses(html)) {
    if (system.has(c) || site.has(c) || HOOK_CLASSES.has(c) || /^stage--[\w-]+$/.test(c)) continue;
    err(P.patterns, line, `клас .${c} не з системи. Патерн бере лише класи з design-system/components/. Спершу додайте компонент. ${RULE}`);
  }
  for (const m of html.matchAll(/\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
    const v = m[1] ?? m[2];
    if (!/^\s*(left|width)\s*:\s*[\d.]+%\s*;?\s*$/.test(v)) err(P.patterns, html.slice(0, m.index).split('\n').length, `style="${v}": патерн не має власних стилів. Дозволено лише дані: left або width у відсотках. ${RULE}`);
  }
}

// ── Попередження ───────────────────────────────────────────────────────
function checkDead(files) {
  const pages = docPages().map(read);
  const wf = join(ROOT, 'wireframes');
  for (const f of readdirSync(wf)) if (f.endsWith('.html')) pages.push(read(join(wf, f)));
  const all = pages.join('\n');
  for (const f of files) {
    const seen = new Set();
    for (const r of flatRules(parseCss(read(f)))) {
      if (r.type !== 'rule') continue;
      for (const m of r.selector.matchAll(/\.((?:wf|cx)-[\w-]+)/g)) {
        if (seen.has(m[1])) continue;
        seen.add(m[1]);
        if (!new RegExp(`[\\s"']${m[1]}(?=[\\s"'])`).test(all)) warn(f, r.line, `клас .${m[1]} не стоїть ні у вітрині, ні на екранах`);
      }
    }
  }
}
// Semantic-токен, якого не бере жоден файл, — роль без місця
function checkUnusedTokens(files, tok) {
  const used = new Set();
  const take = (t) => { for (const n of varRefs(t)) used.add(n); };
  for (const f of [...files, join(ROOT, 'wireframes', '_frame.css'), P.docsCss, ...docPages(), join(ROOT, 'concept.html')]) if (existsSync(f)) take(stripComments(read(f)));
  for (const [, t] of tok.map) take(t.value);
  for (const [name, t] of tok.map) if (!used.has(name)) warn(P.tokens, t.line, `токен ${name} ніхто не бере`);
}
// Коміт (--staged): файли дизайн-системи, які екрани беруть, мусять бути в git або в цьому коміті
function checkStaged() {
  const git = (...a) => {
    try { return execFileSync('git', a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] }).toString().split('\0').filter(Boolean); }
    catch (e) { err(ROOT, 0, `git ${a[0]} не спрацював, склад коміту не перевірено: ${String(e.stderr || e.message).trim().split('\n')[0]}`); return []; }
  };
  const dirs = ['design-system', 'wireframes', 'tools/ds', 'concept/fonts', 'concept/img'];
  for (const f of git('ls-files', '-z', '--others', '--exclude-standard', '--', ...dirs))
    err(join(ROOT, f), 0, 'файл не додано до git. Екрани на сайті його не знайдуть');
  for (const f of git('diff', '--name-only', '-z', '--', ...dirs))
    err(join(ROOT, f), 0, 'є зміни поза комітом. Гейт перевіряє файли на диску, а не в коміті');
}
function checkForeignNames(tok) {
  const bad = /^--(color-(primary|secondary|tertiary|neutral)|surface-\d|gray-|grey-|neutral-|brand-primary|bg-primary|text-primary)/;
  for (const [name, t] of tok.map) if (bad.test(name)) warn(P.tokens, t.line, `ім'я ${name} схоже на ім'я з чужої системи. Ім'я ролі беремо з аудиту`);
}

// ── Запуск ─────────────────────────────────────────────────────────────
function run() {
  const tok = loadTokens();
  checkTokens(tok);
  const files = componentFiles();
  checkIndex(files);
  for (const f of files) checkComponent(f, tok);
  checkNoNewValues(files, tok);
  const { oneOffClasses } = checkInventory(files);
  checkOneOffPlacement(files, oneOffClasses);
  checkScreens();
  checkShowcase();
  checkContribution(files);
  checkDead(files);
  checkForeignNames(tok);
  checkUnusedTokens(files, tok);
  if (args.includes('--staged')) checkStaged();
}

if (args.includes('--accept-showcase')) {
  writeFileSync(P.showcaseTags, showcaseTags().join('\n') + '\n');
  console.log(`Еталон розмітки вітрини записано: ${rel(P.showcaseTags)}`);
  process.exit(0);
}
if (args.includes('--hook')) {
  let input = '';
  try { input = readFileSync(0, 'utf8'); } catch {}
  let path = '';
  try { path = JSON.parse(input).tool_input?.file_path || ''; } catch {}
  const watched = /design-system\/|tools\/ds\/|wireframes\//.test(path);
  if (!watched) process.exit(0);
}
run();
const quiet = args.includes('--quiet');
if (warnings.length && !quiet && !args.includes('--hook')) {
  console.log(`Попередження (${warnings.length}):`);
  for (const w of warnings) console.log('  ' + w);
}
if (errors.length) {
  const out = [`Гейт дизайн-системи: помилок ${errors.length} (правила — tools/ds/RULES.md)`, ...errors.map((e) => '  ' + e)].join('\n');
  console.error(out);
  process.exit(args.includes('--hook') ? 2 : 1);
}
console.log(`Гейт дизайн-системи: помилок 0, попереджень ${warnings.length}.`);
