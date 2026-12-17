#!/usr/bin/env node
// Негативні тести гейта: кожна поломка в тимчасовій копії репо мусить дати свою помилку.
// Запуск: node tools/ds/test.mjs   (код виходу 1, якщо гейт щось пропустив)
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TMP = mkdtempSync(join(tmpdir(), 'ds-gate-'));
const gate = (...a) => { const r = spawnSync('node', [join(TMP, 'tools/ds/check.mjs'), ...a], { encoding: 'utf8' }); return { code: r.status, out: r.stdout + r.stderr }; };

const BTN = 'design-system/components/button.css';
const TOK = 'design-system/tokens.css';
const IDX = 'design-system/index.css';
const SCR = 'wireframes/month.html';
const DOC = 'design-system/docs/index.html';
const INV = 'design-system/inventory.md';
const PAGE = 'design-system/docs/button.html';
const add = (css) => (s) => s + '\n' + css + '\n';
const swap = (a, b) => (s) => { if (!s.includes(a)) throw new Error('немає тексту: ' + a); return s.replace(a, () => b); };
const semantic = (line) => (s) => { const i = s.lastIndexOf('}'); return s.slice(0, i) + '  ' + line + '\n' + s.slice(i); };
const PAT = 'design-system/docs/patterns.html';
const FRAME = 'wireframes/_frame.css';
const primitive = (line) => (s) => s.replace(/:root\s*\{/, (m) => m + '\n  ' + line);
const LINK = '<link rel="stylesheet" href="../design-system/index.css">';

// [назва, файл, поломка, текст помилки, другий файл, друга зміна]
const CASES = [
  ['зсув у стані hover', BTN, add('.wf-button:hover { transform: none; }'), /Стан не змінює розмір/],
  ['вимкнене посилання з href', 'wireframes/month.html', (s) => s.replace('</body>', '<a href="#" aria-disabled="true">x</a></body>'), /aria-disabled/],
  ['hex у компоненті', BTN, add('.wf-button { color: #123456; }'), /#123456/],
  ['px у компоненті', BTN, add('.wf-button { padding: 13px; }'), /13px/],
  ['rem у компоненті', BTN, add('.wf-button { padding: 2rem; }'), /2rem/],
  ['color-mix у компоненті', BTN, add('.wf-button { color: color-mix(in srgb, var(--color-text) 50%, transparent); }'), /color-mix\(\)/],
  ['тривалість без токена', BTN, add('.wf-button { transition: opacity .3s; }'), /--time-/],
  ['primitive-колір у компоненті', BTN, add('.wf-button { color: var(--violet-950); }'), /violet-950/],
  ['невідома змінна', BTN, add('.wf-button { color: var(--color-nope); }'), /--color-nope/],
  ['semantic бере semantic', TOK, semantic('--color-test: var(--color-text); /* тест */'), /--color-test посилається на semantic/],
  ['semantic без коментаря', TOK, semantic('--color-test: var(--violet-950);'), /--color-test: немає коментаря/],
  ['semantic з літералом', TOK, semantic('--color-test: #FFFFFF; /* тест */'), /--color-test/],
  ['правило в index.css', IDX, add('.wf-button { color: inherit; }'), /лише @import/],
  ['компонент без @import', IDX, swap('@import "components/button.css";', ''), /button\.css/],
  ['екран без index.css', SCR, swap(LINK, ''), /не підключає \.\.\/design-system\/index\.css/],
  ['index.css у HTML-коментарі', SCR, swap(LINK, `<!-- ${LINK} -->`), /не підключає \.\.\/design-system\/index\.css/],
  ['екран без _frame.css', SCR, swap('<link rel="stylesheet" href="_frame.css">', ''), /не підключає _frame\.css/],
  ['kit.css в одинарних лапках', SCR, swap(LINK, LINK + "<link rel='stylesheet' href='../design-system/kit.css'>"), /kit\.css/],
  ['tokens.css на екрані', SCR, swap(LINK, LINK + '<link rel="stylesheet" href="../design-system/tokens.css">'), /tokens\.css/],
  ['<style> на екрані', SCR, swap(LINK, LINK + '<style>.a{}</style>'), /власний <style>/],
  ['колір в атрибуті style', SCR, swap('<body', '<body style="color: #123456"'), /style="color: #123456"/],
  ['kit.css у вітрині', DOC, swap('<link rel="stylesheet" href="../index.css">', '<link rel="stylesheet" href="../index.css"><link rel="stylesheet" href="../kit.css">'), /kit\.css/],
  ['kit.css на сторінці компонента', PAGE, swap('<link rel="stylesheet" href="../index.css">', '<link rel="stylesheet" href="../index.css"><link rel="stylesheet" href="../kit.css">'), /button\.html: вітрина підключає \.\.\/kit\.css/],
  ['сторінка компонента без docs.css', PAGE, swap('<link rel="stylesheet" href="docs.css">', ''), /button\.html: вітрина не підключає docs\.css/],
  ['<style> на сторінці компонента', PAGE, swap('</head>', '<style>.a{}</style></head>'), /вітрина має власний <style>/],
  ['розмітка сторінки компонента', PAGE, swap('</body>', '<hr></body>'), /button\.html: розмітка змінилась/],
  ['компонент без сторінки вітрини', INV, swap('[docs/button.html](docs/button.html)', '—'), /«Вторинна кнопка» не має сторінки/],
  ['сторінки вітрини немає на диску', INV, swap('[docs/button.html](docs/button.html)', '[docs/nope.html](docs/nope.html)'), /сторінки docs\/nope\.html немає/],
  ['зміст без посилання на сторінку', DOC, (s) => s.replaceAll('href="button.html"', 'href="#"'), /зміст вітрини не має посилання на button\.html/],
  ['локальна змінна зі старим ім’ям', BTN, add('.wf-button { --color-bg: var(--color-panel); }'), /старе ім'я --color-bg/],
  ['локальна змінна змінює токен', BTN, add('.wf-button { --space-2: var(--space-3); }'), /--space-2 — токен/],
  ['рідкісна назва кольору', BTN, add('.wf-button { color: rebeccapurple; }'), /назва кольору/],
  ['em у компоненті', BTN, add('.wf-button { padding: .3em; }'), /\.3em/],
  ['чужий шрифт', BTN, add('.wf-button { font-family: Verdana; }'), /назва шрифту/],
  ['жирне накреслення словом', BTN, add('.wf-button { font-weight: bold; }'), /--weight-/],
  ['тривалість у локальній змінній', BTN, add('.wf-button { --wf-duration: .8s; }'), /--wf-duration: \.8s/],
  ['@import у компоненті', BTN, (s) => '@import "x.css";\n' + s, /@import стоїть лише в index\.css/],
  ['старе ім’я в tokens.css', TOK, semantic('--color-bg: var(--violet-950); /* тест */'), /старе ім'я --color-bg/],
  ['блок html у tokens.css', TOK, add('html { --color-test: #fff; }'), /зайве у файлі: html/],
  ['@import з media', IDX, swap('@import "components/button.css";', '@import "components/button.css" print;'), /button\.css/],
  ['@import чужого файлу після «Разового»', IDX, add('@import "missing.css";'), /missing\.css/],
  ['index.css як preload', SCR, swap(LINK, LINK.replace('stylesheet', 'preload')), /не підключає \.\.\/design-system\/index\.css/],
  ['index.css лише для друку', SCR, swap(LINK, LINK.replace('>', ' media="print">')), /не підключає \.\.\/design-system\/index\.css/],
  ['index.css у <template>', SCR, swap(LINK, `<template>${LINK}</template>`), /не підключає \.\.\/design-system\/index\.css/],
  ['index.css раніше за _frame.css', SCR, (s) => s.replace(LINK, '').replace('<link rel="stylesheet" href="_frame.css">', (m) => LINK + m), /стоїть раніше за _frame\.css/],
  ['зайвий стиль на екрані', SCR, swap(LINK, LINK + '<link rel="stylesheet" href="override.css">'), /підключає override\.css/],
  ['новий px без коментаря', TOK, primitive('--space-test: 173px;'), /--space-test: нове значення 173px без коментаря/],
  ['новий колір без коментаря', TOK, primitive('--rose-test: #A1B2C3;'), /--rose-test: нове значення #A1B2C3 без коментаря/],
  ['порожній коментар біля нового значення', TOK, primitive('--space-test: 173px; /* */'), /--space-test: нове значення 173px без коментаря/],
  ['нове значення на рівні semantic', TOK, semantic('--shadow-test: 0 0 173px var(--violet-950); /* тест */'), /173px на рівні SEMANTIC/],
  ['нова межа @media у компоненті', BTN, add('@media (max-width: 777px) { .wf-button { color: inherit; } }'), /умова @media: нове значення 777px/],
  ['новий колір у рамці', FRAME, add('.device { color: #A1B2C3; }'), /_frame\.css.*нове значення #A1B2C3/],
  ['клас на екрані без стилю в системі', SCR, swap('</main>', '<p class="wf-novyi">x</p></main>'), /month\.html:\d+: клас \.wf-novyi не має стилю в системі/],
  ['клас без префікса на екрані', SCR, swap('</main>', "<p class='promo'>x</p></main>"), /клас \.promo не має стилю в системі/],
  ['клас зі скрипту екрана', 'wireframes/_digits.js', add("document.body.classList.add('cx-novyi');"), /_digits\.js:\d+: клас \.cx-novyi не має стилю/],
  ['клас є в системі, але його немає у вітрині', BTN, add('.wf-novyi { color: inherit; }'), /класу \.wf-novyi немає у вітрині/, SCR, swap('</main>', '<p class="wf-novyi">x</p></main>')],
  ['сторінка компонента без станів', PAGE, swap('id="stany"', 'id="inshe"'), /button\.html: .*немає блоку <h2 id="stany">/],
  ['порожній блок станів', PAGE, (s) => s.replace(/(<h2 id="stany">[^<]*<\/h2>)[\s\S]*?<\/section>/, '$1</section>'), /«Стани взаємодії» порожній/],
  ['чужий клас у патерні', PAT, swap('class="wf-bento"', 'class="wf-bento wf-novyi"'), /patterns\.html:\d+: клас \.wf-novyi не з системи/],
  ['власний style у патерні', PAT, swap('class="wf-bento"', 'class="wf-bento" style="gap: 2em"'), /патерн не має власних стилів/],
  ['<style> у патерні', PAT, swap('</head>', '<style>.a{}</style></head>'), /patterns\.html: вітрина має власний <style>/],
  ['зміст без посилання на патерни', DOC, (s) => s.replaceAll('href="patterns.html"', 'href="#"'), /посилання на patterns\.html/],
  ['зайвий тег у вітрині', DOC, swap('</body>', '<hr></body>'), /розмітка змінилась/],
];

const EXTRA = 7; // чисте репо, нове значення з коментарем, три перевірки --staged, дві перевірки pre-commit
let bad = 0;
try {
  execFileSync('git', ['clone', '-q', '--shared', ROOT, TMP]);
  for (const d of ['design-system', 'wireframes', 'tools', 'concept', '.githooks']) {
    rmSync(join(TMP, d), { recursive: true, force: true });
    cpSync(join(ROOT, d), join(TMP, d), { recursive: true });
  }
  cpSync(join(ROOT, 'concept.html'), join(TMP, 'concept.html'));
  const clean = gate('--quiet');
  if (clean.code !== 0) { bad++; console.log('✗ чисте репо має помилки:\n' + clean.out); }
  for (const [name, file, fn, want, file2, fn2] of CASES) {
    const f = join(TMP, file), src = readFileSync(f, 'utf8');
    const f2 = file2 && join(TMP, file2), src2 = file2 && readFileSync(f2, 'utf8');
    writeFileSync(f, fn(src));
    if (file2) writeFileSync(f2, fn2(src2));
    const r = gate('--quiet');
    writeFileSync(f, src);
    if (file2) writeFileSync(f2, src2);
    const ok = r.code === 1 && want.test(r.out);
    if (!ok) { bad++; console.log(`✗ ${name}: код ${r.code}\n${r.out}`); }
  }
  // Правильний внесок проходить: нове значення — primitive з коментарем, роль бере його через var()
  const tokens = join(TMP, TOK), tokensSrc = readFileSync(tokens, 'utf8');
  writeFileSync(tokens, semantic('--color-test: var(--rose-test); /* тест: роль */')(primitive('--rose-test: #A1B2C3; /* тест: навіщо колір */')(primitive('--space-test: 173px; /* тест: навіщо розмір */')(tokensSrc))));
  const allowed = gate('--quiet');
  writeFileSync(tokens, tokensSrc);
  if (allowed.code !== 0) { bad++; console.log('✗ нове значення з коментарем мусить пройти:\n' + allowed.out); }
  execFileSync('git', ['add', '-A'], { cwd: TMP });
  const all = gate('--staged', '--quiet');
  if (all.code !== 0) { bad++; console.log('✗ --staged, усе в коміті:\n' + all.out); }
  writeFileSync(join(TMP, 'wireframes/zz.js'), '');
  const untracked = gate('--staged', '--quiet');
  if (untracked.code !== 1 || !/не додано до git/.test(untracked.out)) { bad++; console.log('✗ --staged не бачить новий файл'); }
  // git не працює: --staged мусить дати помилку, а не порожній список
  rmSync(join(TMP, 'wireframes/zz.js'));
  const index = join(TMP, '.git/index'), saved = readFileSync(index);
  writeFileSync(index, 'зламано');
  const broken = gate('--staged', '--quiet');
  if (broken.code !== 1 || !/git ls-files не спрацював/.test(broken.out)) { bad++; console.log('✗ --staged мовчить, коли git не працює:\n' + broken.out); }
  writeFileSync(index, saved);
  // pre-commit перевіряє текст з індексу, а не з диска. Імʼя файлу має пробіл
  const note = join(TMP, 'a b.md');
  const hook = () => spawnSync('sh', ['.githooks/pre-commit'], { cwd: TMP, encoding: 'utf8' });
  const long = Array(40).fill('слово').join(' ') + '.\n';
  writeFileSync(note, long); execFileSync('git', ['add', 'a b.md'], { cwd: TMP }); writeFileSync(note, 'Добре.\n');
  const h1 = hook();
  if (h1.status !== 1 || !/STE-UA/.test(h1.stderr)) { bad++; console.log('✗ pre-commit не бачить помилку в індексі:\n' + h1.stdout + h1.stderr); }
  execFileSync('git', ['add', 'a b.md'], { cwd: TMP }); writeFileSync(note, long);
  const h2 = hook();
  if (h2.status !== 0) { bad++; console.log('✗ pre-commit читає диск замість індексу:\n' + h2.stdout + h2.stderr); }
} finally { rmSync(TMP, { recursive: true, force: true }); }
console.log(`Негативні тести гейта: ${CASES.length + EXTRA - bad} з ${CASES.length + EXTRA}.`);
process.exit(bad ? 1 : 0);
