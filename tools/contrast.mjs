#!/usr/bin/env node
// Таблиця контрасту WCAG 2.2 AA для токенів design-system/tokens.css.
// Читає тему :root (світла, єдина), рахує кожну пару
// і пише concept/contrast.md та таблицю в concept.html між мітками contrast:start / contrast:end.
// Запуск: node tools/contrast.mjs   (код виходу 1, якщо хоч одна пара не проходить. Погоджений виняток код не змінює)
//
// Пара = колір тексту або графіки, фон, поріг, де пара є на екранах.
// Пороги: текст 4.5; великий текст (≥ 24 px або ≥ 18.66 px жирний) 3; графіка і межі контролів 3.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(root, "design-system/tokens.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

// Усі блоки селектора разом: tokens.css має рівні PRIMITIVE, SEMANTIC і псевдоніми, кожен у своєму :root
function block(selector) {
  const vars = {};
  for (const b of css.matchAll(new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*\\{([^}]*)\\}", "g")))
    for (const m of b[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) vars[m[1]] = m[2].trim();
  // Семантичний токен і псевдонім посилаються на primitive через var(): розгортаємо до сирого значення
  const resolve = (v, seen = []) => v.replace(/var\((--[\w-]+)\)/g, (_, n) => {
    if (seen.includes(n) || !(n in vars)) throw new Error("Змінну не розгорнуто: " + n);
    return resolve(vars[n], [...seen, n]);
  });
  for (const k in vars) vars[k] = resolve(vars[k]);
  return vars;
}
const light = block(":root");

function parse(v) {
  v = v.trim();
  let m = v.match(/^#([0-9a-f]{6})$/i);
  if (m) return { r: parseInt(m[1].slice(0, 2), 16), g: parseInt(m[1].slice(2, 4), 16), b: parseInt(m[1].slice(4), 16), a: 1 };
  m = v.match(/^rgba?\(([^)]+)\)$/);
  if (m) { const [r, g, b, a = 1] = m[1].split(",").map(Number); return { r, g, b, a }; }
  // Натиснутий стан: color-mix(in srgb, A N%, B) з непрозорих кольорів
  m = v.match(/^color-mix\(in srgb, (.+) (\d+)%, (.+)\)$/);
  if (m) { const [a, b] = [parse(m[1]), parse(m[3])]; return over({ ...a, a: m[2] / 100 }, b); }
  throw new Error("Колір не розібрано: " + v);
}
const over = (c, bg) => ({ r: c.r * c.a + bg.r * (1 - c.a), g: c.g * c.a + bg.g * (1 - c.a), b: c.b * c.a + bg.b * (1 - c.a), a: 1 });
const lum = ({ r, g, b }) => [r, g, b].map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; })
  .reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x); return (l1 + 0.05) / (l2 + 0.05); };

// Погоджений виняток з AA: білий текст з тінню на головній кнопці (concept.md, дефект 12)
const EXCEPTION = "виняток: дефект 12";
// [передній план, фон, поріг, вид, де, погоджений виняток]
const PAIRS = [
  ["--color-text", "--color-page", 4.5, "текст", "заголовок екрана, текст на фоні"],
  ["--color-text", "--color-glass", 4.5, "текст", "текст у зоні"],
  ["--color-text", "--color-quiet", 4.5, "текст", "поточний пункт меню, чип, плитка в зоні"],
  ["--color-text-muted", "--color-page", 4.5, "текст", "рядок під заголовком екрана, період"],
  ["--color-text-muted", "--color-glass", 4.5, "текст", "підпис у зоні, мітка плитки, шкала графіка"],
  ["--color-text-muted", "--color-quiet", 4.5, "текст", "підпис у плитці на підкладці"],
  ["--color-text-muted", "--color-panel", 4.5, "текст", "підпис у білій лівій панелі"],
  ["--color-icon", "--color-glass", 3, "графіка", "лінійна іконка в зоні"],
  ["--color-icon", "--color-quiet", 3, "графіка", "іконка в поточному пункті меню"],
  ["--color-on-action", "--color-action", 4.5, "текст", "головна кнопка", EXCEPTION],
  ["--color-on-action", "--color-action-hover", 4.5, "текст", "головна кнопка, наведення", EXCEPTION],
  ["--color-on-action", "--color-action-from", 4.5, "текст", "кнопка з адресою, світлий край", EXCEPTION],
  ["--color-on-action", "--color-action-to", 4.5, "текст", "кнопка з адресою, темний край", EXCEPTION],
  ["--color-on-lamp", "--color-lamp", 4.5, "текст", "поточний крок, «сьогодні»"],
  ["--color-on-lamp", "--color-lamp-light", 4.5, "текст", "поточний крок, «сьогодні», світлий край"],
  ["--color-link", "--color-glass", 4.5, "текст", "посилання в зоні"],
  ["--color-wait-text", "--color-wait-bg", 4.5, "текст", "статус «чекає показників»"],
  ["--color-brand", "--color-glass", 3, "графіка", "знак продукту на шапці"],
  ["--color-focus", "--color-glass", 3, "графіка", "кільце фокуса на зоні"],
  ["--color-focus", "--color-page", 3, "графіка", "кільце фокуса на фоні"],
  ["--color-line-strong", "--color-glass", 3, "графіка", "межа поля і вторинної кнопки"],
  ["--color-success-text", "--color-success-bg", 4.5, "текст", "статус «прийнято»"],
  ["--color-error-text", "--color-error-bg", 4.5, "текст", "підказка під полем з помилкою"],
  ["--color-error-text", "--color-glass", 4.5, "текст", "заголовок зони з помилкою"],
  ["--color-off", "--color-glass", 3, "графіка", "година без світла в графіку"],
  ["--color-off", "--color-on", 3, "графіка", "година без світла поруч з годиною зі світлом"],
  ["--color-text", "--color-panel", 4.5, "текст", "текст у меню рахунків, на білому аркуші рахунку"],
  ["--color-error-text", "--color-panel", 4.5, "текст", "підказка і межа поля з помилкою на білому"],
  ["--color-error-text", "--color-recess", 4.5, "текст", "різниця «менше за попередні» під полем показника в картці шляху"],
  ["--color-on-danger", "--color-danger", 4.5, "текст", "кнопка «Видалити» в поп-апі картки"],
  ["--color-on-danger", "--color-danger-hover", 4.5, "текст", "кнопка «Видалити», наведення"],
  ["--color-on-wallet", "--color-wallet", 4.5, "текст", "кнопки Apple Pay і Google Pay"],
  ["--color-on-wallet", "--color-wallet-hover", 4.5, "текст", "кнопки гаманців, наведення"],
  ["--color-panel", "--color-success-text", 3, "графіка", "галочка в печатці квитанції"],
  ["--color-brand", "--color-panel", 3, "графіка", "пін поточної адреси, іконка «день»"],
  ["--color-selected", "--color-panel", 3, "графіка", "межа вибраної картки, радіо і чекбокс"],
  ["--color-off", "--color-panel", 3, "графіка", "іконка «ніч» у білому кружку"],
  ["--color-line-strong", "--color-panel", 3, "графіка", "межа поля на білій картці"],
  ["--color-text", "--color-recess", 4.5, "текст", "картка в картці: плитки історії і рахунку, шляхи подачі, розрахунок"],
  ["--color-text-muted", "--color-recess", 4.5, "текст", "підпис у картці в картці"],
  ["--color-success-text", "--color-glass", 3, "графіка", "галочка в заголовку стану «успіх»"],
  ["--color-focus", "--color-panel", 3, "графіка", "кільце фокуса в лівому меню, поп-апі й на білому аркуші"],
  ["--color-focus", "--color-recess", 3, "графіка", "кільце фокуса на картці в картці"],
  ["--color-focus", "--bg-hover-panel", 3, "графіка", "кільце фокуса на пункті меню під курсором"],
  ["--color-text", "--bg-hover", 4.5, "текст", "вторинна кнопка, рядок меню, наведення"],
  ["--color-text", "--bg-active", 4.5, "текст", "вторинна кнопка, рядок меню, натиск"],
  ["--color-text", "--bg-hover-quiet", 4.5, "текст", "рядок картки, поточний рядок меню, наведення"],
  ["--color-text", "--bg-active-quiet", 4.5, "текст", "рядок картки, поточний рядок меню, натиск"],
  ["--color-text", "--bg-hover-panel", 4.5, "текст", "пункт лівого меню, наведення"],
  ["--color-text", "--bg-active-panel", 4.5, "текст", "пункт лівого меню, натиск"],
  ["--color-text-muted", "--bg-hover-panel", 4.5, "текст", "підпис у картці графіка, наведення"],
  ["--color-text-muted", "--bg-active-panel", 4.5, "текст", "підпис у картці графіка, натиск"],
  ["--color-link", "--bg-hover", 4.5, "текст", "посилання в тексті, наведення"],
  ["--color-link", "--bg-active", 4.5, "текст", "посилання в тексті, натиск"],
  ["--color-on-action", "--color-action-active", 4.5, "текст", "головна кнопка, натиск", EXCEPTION],
  ["--color-on-wallet", "--color-wallet-active", 4.5, "текст", "кнопки гаманців, натиск"],
  ["--color-on-danger", "--color-danger-active", 4.5, "текст", "кнопка «Видалити», натиск"],
];

function rows(vars, theme) {
  return PAIRS.map(([fg, bg, min, kind, where, exception]) => {
    const f = parse(vars[fg]);
    // Скло: напівпрозорий фон кладемо на найтемнішу точку градієнта (--color-page).
    // --color-quiet лежить на склі --color-glass, тож рахуємо обидва шари.
    const base = parse(vars["--color-page"]);
    const glass = over(parse(vars["--color-glass"]), base);
    let b = parse(vars[bg]);
    if (b.a < 1) b = over(b, bg === "--color-quiet" || bg === "--color-on" || bg === "--color-recess" || bg === "--color-wait-bg" ? glass : base);
    const r = ratio(over(f, b), b);
    return { theme, fg, fgv: vars[fg], bg, bgv: vars[bg], r, min, ok: r >= min, exception, kind, where };
  });
}
const all = rows(light, "світла");
const verdict = (x, strong) => x.ok ? "проходить" : x.exception || strong("не проходить");
const fmt = r => r.toFixed(2).replace(".", ",");

const md = [
  "# Контраст токенів",
  "",
  "Таблицю пише скрипт `node tools/contrast.mjs` з [design-system/tokens.css](../design-system/tokens.css). Руками її не правимо.",
  "Пороги WCAG 2.2 AA: текст 4,5:1; великий текст, графіка і межі контролів 3:1.",
  "Картки — скло. Фон картки рахуємо поверх найтемнішої точки градієнта `--color-page`, плитку — поверх скла.",
  "",
  "| Колір тексту або графіки | Фон | Контраст | Поріг | Результат | Де |",
  "|---|---|---|---|---|---|",
  ...all.map(x => `| \`${x.fg}\` ${x.fgv} | \`${x.bg}\` ${x.bgv} | ${fmt(x.r)}:1 | ${fmt(x.min)} | ${verdict(x, t => `**${t}**`)} | ${x.where} |`),
  "",
].join("\n");
writeFileSync(join(root, "concept/contrast.md"), md);

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const html = [
  '<table class="contrast">',
  "<thead><tr><th>Текст або графіка</th><th>Фон</th><th>Контраст</th><th>Поріг</th><th>Результат</th><th>Де</th></tr></thead>",
  "<tbody>",
  ...all.map(x => `<tr><td><i class="chip" style="background:${esc(x.fgv)}"></i><code>${x.fg}</code> ${esc(x.fgv)}</td><td><i class="chip" style="background:${esc(x.bgv)}"></i><code>${x.bg}</code> ${esc(x.bgv)}</td><td>${fmt(x.r)}:1</td><td>${fmt(x.min)}</td><td>${verdict(x, t => `<b>${t}</b>`)}</td><td>${x.where}</td></tr>`),
  "</tbody></table>",
].join("\n");
const page = join(root, "concept.html");
try {
  const src = readFileSync(page, "utf8");
  const out = src.replace(/(<!-- contrast:start -->)[\s\S]*?(<!-- contrast:end -->)/, `$1\n${html}\n$2`);
  writeFileSync(page, out);
} catch { /* сторінки ще немає */ }

const bad = all.filter(x => !x.ok && !x.exception);
const exc = all.filter(x => !x.ok && x.exception);
console.log(`Пар: ${all.length}. Не проходять: ${bad.length}. Погоджені винятки: ${exc.length}.`);
for (const x of bad) console.log(`  ${x.fg} на ${x.bg} = ${fmt(x.r)} < ${x.min}`);
process.exit(bad.length ? 1 : 0);
