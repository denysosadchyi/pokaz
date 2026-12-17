# Аудит токенів

Дата: 2026-12-10. Аудит лише описує стан. Він нічого не виправляє і не перейменовує.

## Обсяг і позначки

Прочитано:
- `design-system/tokens.css` — 95 змінних;
- `design-system/kit.css`;
- усі 33 сторінки `wireframes/*.html` і стилі, які вони підключають.

Сторінки не мають блоків `<style>`. Атрибут `style` стоїть лише на позиції маркера «зараз» (`left: 39.6%`) і на ширині частин смуги розшифровки (`width: 80.9%`, `19.1%`). Тому весь вигляд екранів дають ці файли:

| Позначка | Файл | Які сторінки його беруть |
|---|---|---|
| `kit` | `design-system/kit.css` | `month*`, `account-menu`, `history*`, `outages.html` |
| `skin` | `wireframes/_concept.css` | `reading*`, `bill*`, `add-account*`, `outages-empty`, `outages-error`, `outages-loading` |
| `read` | `wireframes/_concept-reading.css` | `reading*` |
| `bill` | `wireframes/_concept-bill.css` | `bill*` |
| `cards` | `wireframes/_concept-cards.css` | `bill-cards`, `bill-card`, `bill-cards-delete` |
| `acc` | `wireframes/_concept-account.css` | `add-account*` |
| `frame` | `wireframes/_frame.css` | усі сторінки: рамка `.device` і сірий каркас під стилем |

`kit` і `skin` мають ті самі правила для спільних компонентів (правило з `CLAUDE.md`). Якщо в рядку стоїть `kit+skin`, правило є в обох файлах. Скрипт порівняв однакові селектори в `kit` і в шарах. Значення відрізняється лише в одному місці (див. Д-7).

Коди знахідок у колонці «Роль»:
- **Д** — дрейф значень;
- **Р** — одна змінна на кілька ролей;
- **Ж** — значення поза змінними.

## 1. Таблиця змінних

### 1.1. Колір: фон і скло

| Змінна | Значення | Де вживається (файл: класи) | Роль у кожному місці |
|---|---|---|---|
| `--color-bg` | `#F0C2AB` | `frame`: `.device`. У `kit+skin`: `.wf-nav a[aria-current="page"] .wf-nav__badge` | `.device` — фон рамки під фото. Бейдж суми в поточному пункті навігації — фон бейджа. **Р-1**: у токені це точка розрахунку контрасту, а не колір компонента |
| `--bg-tint-1` | `rgba(255,196,160,.80)` | у `--bg-mesh`. У `read`: `.cx-drop__body > iconify-icon`, `.cx-ways h3 iconify-icon`, `.cx-window__day.is-window b::after`. У `kit`+`read`: `.cx-mfield__box:focus-within` (тінь). У `kit`+`acc`: `.cx-bill__num` (тінь) | Пляма фону. Кружок під іконкою. Смуга вікна подачі 1–5. Ореол фокуса поля показника. Ореол цифри на малюнку платіжки. **Р-2** |
| `--bg-tint-2` … `--bg-tint-5` | бузок `.94`, блакить, рожевий, м'ята `.80` | лише в `--bg-mesh` | Плями фону рамки |
| `--bg-mesh` | 5 радіальних градієнтів + лінійний | `frame`: `.device` | Фон рамки |
| `--bg-grain` | SVG-шум | `frame`: `.device` | Зерно поверх фону |
| `--color-surface` | `rgba(255,255,255,.50)` | у `--glass-fill`. У `frame`: `.device::before` | Низ скла. Смуга браузера над рамкою |
| `--color-surface-hi` | `rgba(255,255,255,.80)` | у `--glass-fill`. У `kit+skin`: `.wf-nav a[aria-current="page"]`, `.wf-switcher`, `.wf-steps__icon`, кружок іконки в `.wf-tile h2/h3`. У `bill`: `.wf-stat h3 iconify-icon`, `.wf-zone .wf-field input` | Верх скла; поточний пункт навігації; перемикач рахунку. Кружок кроку; кружок іконки плитки. Поле вводу на `bill`. **Р-3**, **Д-5** |
| `--glass-fill` | градієнт `surface-hi → surface` | `kit+skin`: `.wf-zone`, `.wf-zone--primary`, `.wf-zone--ref`, `.wf-tile`, `.wf-mainbox`. У `kit`: `.wf-hist__month` | Фон зони, плитки `month`, головного блока, місяця в `history` |
| `--glass-blur` | `22px` | `kit+skin`: `backdrop-filter` на `.wf-zone*`, `.wf-tile`, `.wf-mainbox` | Розмиття під склом |
| `--glass-edge` | `rgba(255,255,255,.75)` | `kit+skin`: `.wf-header` (низ). У `frame`: `.device::before`, `.wf-sidebar` (межа) | Світлий край шапки, смуги браузера, лівої панелі |
| `--glass-shine` | дві внутрішні тіні | **ніде** на екранах (є в `concept.html`) | — |
| `--color-surface-2` | `rgba(40,32,70,.07)` | `kit+skin`: `.wf-status`, `.wf-nav__badge`, `.wf-skeleton`, `.wf-zone--primary .wf-skeleton`, `.wf-nav__day i`, `.cx-badge`, `.cx-photo`, `.wf-logo`, `.wf-avatar`, ховер `.wf-button`, `.wf-icon-button`, `.wf-nav a`, `.wf-zone--primary > .wf-steps li`. У `kit`+`acc`: `.wf-menu__row:hover`, `.wf-menu__row:has([aria-current])`, `.wf-menu__edit:hover`, `.cx-bill__logo`. У `kit`: `.wf-hist__tile .wf-skeleton`. У `read`: `.cx-shot`, `.cx-calc thead th`. У `cards`: `.wf-cardlist li`, `.wf-modal .wf-icon-button`, `.wf-modal__panel h2 > iconify-icon`. У `frame`: `.device::after` | Фон нейтрального статусу; фон бейджа суми; скелет; години зі світлом у міні-шкалі. Значок стану; підкладка аватара і знака; ховер кнопок і пунктів. Поточний пункт меню рахунків; таб кроку. Фото лічильника до завантаження; шапка таблиці розрахунку; рядок картки. **Р-4**: статус, скелет, ховер і вибір мають один колір |
| `--color-recess` | `rgba(0,0,0,.03)` | `kit`: `.wf-hist__tile`, `.wf-zone--hist > .wf-dl`. У `read`: `.cx-accepted > article`, `.cx-calc`. У `bill`: `.wf-stat` | Плитка «в картці» на `history`, `reading`, `bill`. **Д-4** |
| `--color-panel` | `#FFFFFF` | `kit+skin`: `.wf-header`, `.wf-sidebar .wf-nav li`, `.wf-sidebar .wf-account__meta > span`, головна зона без кроків, таби кроків, шеврон кроків. У `kit`+`acc`: `.wf-menu`, `.cx-bill`, `.wf-mainbox .wf-field input`. У `kit`+`read`: `.cx-mfield__box`. У `read`: `.cx-ways`, `.cx-drop`, `.cx-badge--accent`, `.cx-shot__badge`. У `bill`: `.wf-zone--sheet`, `.cx-date`; **колір тексту** `.wf-paybar .wf-button.wf-primary`. У `cards`: `.wf-modal__panel`, `.wf-cardlist li:has(:checked)`, `.wf-modal .wf-field input`; **колір тексту** кнопки «Видалити» | Біла картка, шапка, ліва панель, меню, поп-ап. Фон поля вводу. Текст на темній кнопці. **Р-5**, **Д-3** |
| `--color-scrim` | `rgba(27,24,48,.32)` | `kit`+`acc`: `.wf-modal--menu`. У `cards`: `.wf-modal` | Затемнення під поп-апом. `frame` під ним має своє `rgba(0,0,0,.35)` (Ж) |
| `--color-line` | `rgba(40,32,70,.12)` | `kit+skin`: `.wf-sidebar` (межа), `.wf-steps` (низ), межа під `.wf-page-head`, `.wf-nav__day--loading i`. У `kit`+`acc`: `.cx-bill > *`, `.wf-menu--flyout .wf-icon-button:hover`. У `read`: `.cx-ways .wf-skeleton`, лінія «або», `.cx-calc td`, `.cx-accepted h3`. У `bill`: `.wf-stat + .wf-stat`. У `cards`: `.wf-modal .wf-icon-button:hover`, `.wf-cardlist__brand`. У `frame`: `.device::before` | Лінія-розділювач. Скелет міні-шкали і скелет у `.cx-ways`. Ховер кнопки-іконки в меню і поп-апі. Рядки малюнка платіжки. **Р-6** |
| `--color-line-strong` | `#7A7494` | `kit+skin`: межа `.wf-button` (вторинна), лінія між кроками, рисочки біля `h2 > small`, низ `.wf-steps` з поточним кроком. У `kit`+`acc`: `.wf-mainbox .wf-field input`, `.cx-bill__sum`. У `kit`+`read`: `.cx-mfield__box`. У `read`: рамка днів після вікна `.cx-window__day.is-after`. У `bill`: `.wf-zone .wf-field input`; у `cards`: `.wf-modal .wf-button`, `.wf-modal .wf-field input`. У `frame`: `.device::before` | Межа поля і вторинної кнопки. Декоративна лінія кроків. Пунктир днів після вікна. Смуга суми на малюнку платіжки. **Р-6** |

### 1.2. Колір: текст, іконки, дія, фокус

| Змінна | Значення | Де вживається (файл: класи) | Роль у кожному місці |
|---|---|---|---|
| `--color-text` | `#1B1830` | `frame`: `.device`. У `kit+skin`: `.wf-main a:not(.wf-button)`, `.wf-button`, `.wf-status`, `.wf-nav__badge`, `.wf-nav a:hover`, `.wf-nav a[aria-current]`, `.wf-switcher`, `.cx-state > h2`, `.wf-avatar`; **фон** `.wf-day__now`. У `kit`+`acc`: `.wf-menu`, мітки й поля `.wf-field`. У `kit`+`read`: `.cx-mfield`; у `read`: `.cx-calc`, `.cx-window__label`, `.cx-drop__title`. У `bill`: `.cx-date > b`, поле; **фон** `.wf-paybar .wf-button.wf-primary`. У `cards`: `.wf-modal .wf-button`, поле; **фон** ховера кнопки «Видалити» | Основний текст; посилання в продукті; текст нейтрального статусу. Лінія «зараз» на великій шкалі доби. Фон головної кнопки оплати на `bill`. Ховер небезпечної дії. **Р-7**, **Д-1**, **Д-2** |
| `--color-text-muted` | `#514C6B` | `frame`: `.device::before/::after`. У `kit+skin`: `.wf-muted`, `.wf-nav a`, `.wf-nav__sub`, `.wf-nav__scale`, `.wf-page-head p`, `.wf-period`, `.wf-unit`, `.wf-steps small`, `.wf-account__meta`, `.wf-user__name small`, `.wf-day__scale`, `.wf-days p`, заголовки плиток. У `kit`+`acc`: `.wf-field small`, `legend`, `.wf-menu__label`, `.wf-menu__item small`, `.wf-dl dt`. У `kit`+`read`: `.cx-mfield__unit`, **межа** ховера `.cx-mfield__box`; у `read`: `.cx-drop__*`, `.cx-window__day`, `.cx-calc thead`. У `bill`: `.wf-stat h3`, `.wf-stat__sub`, **нульова сума** `.wf-stat__value--zero`. У `cards`: `::placeholder`, **межа** ховера поля | Другорядний текст, одиниці, підписи. Неактивний пункт навігації. Плейсхолдер. Нульова сума. Межа поля при наведенні. **Р-8** |
| `--color-icon` | `#3E3858` | `kit+skin`: `.device iconify-icon`, `.wf-icon-button`, `.wf-switcher iconify-icon`. У `kit`+`acc`: `.wf-menu__item > iconify-icon`, `.wf-menu__edit`. У `kit`+`read`: `.cx-mfield__icon`. У `read`: `.cx-meter`, `.cx-meter-id`. У `acc`: `.wf-dl dt iconify-icon`. У `bill`: **фон** нічної частини `.wf-breakdown-bar__night` і її легенди; **фон** ховера `.wf-paybar .wf-button.wf-primary` | Іконки Tabler. Друга точка градієнта «ніч». Ховер темної головної кнопки. **Р-9** |
| `--color-accent` | `#F28A55` | `kit+skin`: фон і градієнт `.wf-button.wf-primary`, кружок поточного кроку `.wf-steps li[aria-current] .wf-steps__icon`. У `frame`: `::selection`. У `kit`+`acc`: `.cx-bill__num`. У `read`: пунктир `.cx-drop`, «сьогодні» `.cx-window__day.is-today b::before`, лінія `.cx-drop__or`. У `bill`: денна частина `.wf-breakdown-bar__day` і легенда, `.cx-date > span`. У `cards`: `.wf-modal .wf-button.wf-primary` | Головна дія. Поточний крок місяця. Виділення тексту; сьогоднішній день. Межа поля для фото. Денна зона в розшифровці; смуга календаря. **Р-10** |
| `--color-accent-hover` | `#F59B6D` | `kit+skin`: `.wf-button.wf-primary:hover`, градієнт головної кнопки, кружок поточного кроку. У `read`: `.cx-window__day.is-today`. У `bill`: `.wf-breakdown-bar__day`, `.cx-date > span`. У `cards`: `.wf-modal .wf-button.wf-primary` | Ховер головної дії. Світла точка градієнтів лампи (не ховер). **Р-10** |
| `--color-on-accent` | `#2A1406` | `kit+skin`: іконка поточного кроку. У `frame`: `::selection`. У `read`: цифра дня «сьогодні». У `bill`: місяць на `.cx-date > span` | Текст на кольорі лампи. **Д-1**: головна кнопка бере не цей токен, а `#fff` |
| `--color-accent-ink` | `#C2521C` | `kit+skin`: іконка поточного пункту `.wf-nav a[aria-current]`, `.wf-logo iconify-icon`, іконка «день» на `.wf-tile--day`, маркер «зараз» `.wf-nav__now`, межа поточного кроку. У `kit`+`acc`: маркер `.wf-context .wf-list li::marker`, іконка поточної адреси `.wf-menu__item[aria-current]`. У `kit`+`read`: межа фокуса `.cx-mfield__box:focus-within`; межа і крапка **попередження** `.cx-mfield[data-warn]`; іконка «день» `tabler:sun`. У `read`: `.cx-badge--accent`, лінія сканування `.cx-shot--scan`, ховер `.cx-drop`, кільце «сьогодні» і «день нарахування». У `bill`: `caret-color` поля, друга точка градієнта «день». У `cards`: іконка в `h2` поп-апу, `accent-color` радіо і чекбокса, межа вибраної картки | Знак продукту; поточний пункт. Зона «день»; маркер «зараз». Фокус поля показника. Попередження про стрибок. Вибір у поп-апі; маркер списку. **Р-11**, **Д-6**, **Д-2** |
| `--color-focus` | `#9A3C12` | `frame`: `.device :focus-visible`. У `kit`+`acc`: `.wf-field input:focus-visible`. У `read`: кнопка `.cx-drop`. У `bill`: поле (тінь). У `cards`: поле (outline) | Кільце фокуса. **Д-6**: поле показника бере `--color-accent-ink` |

### 1.3. Колір: стани

| Змінна | Значення | Де вживається (файл: класи) | Роль у кожному місці |
|---|---|---|---|
| `--color-success-bg` | `#D6EEDD` | `kit+skin`: `.wf-status--ok`. У `bill`: `.wf-context .wf-zone > h2 .wf-status--ok`. У `read`: `.cx-badge--ok`, `.cx-shot--ok .cx-shot__badge`, галочка `.cx-window__day.is-done` | Фон статусу «прийнято», «сплачено», «листопад закрито». Значок успіху |
| `--color-success-text` | `#22472B` | ті самі місця + `kit`+`acc`: іконка `h2` зони `[role="status"]`. У `bill`: іконка `tabler:circle-check`. У `read`: межа `.cx-shot--ok`, іконки `.cx-drop__tips` | Текст і іконка успіху. **Р-12**: іконки порад до фото теж зелені, хоча це не статус |
| `--color-error-bg` | `#F8DCE2` | `read`: `.cx-badge--error`, `.cx-shot .cx-shot__badge`. У `cards`: іконка в `h2` поп-апу «Видалити картку?» | Фон значка помилки. Фон іконки небезпечної дії. **Р-13** |
| `--color-error-text` | `#8A2440` | `kit+skin`: `h2` зони `[role="alert"]`, `.cx-state[role="alert"] > h2`. У `kit`+`acc`: `.wf-field[aria-invalid] input` (межа), `small`, іконка `.wf-hero` у зоні помилки. У `kit`+`read`: `.cx-mfield[aria-invalid]`. У `read`: `.cx-badge--error`, межа `.cx-shot`. У `bill`: іконка `h2` зони помилки. У `cards`: **фон** кнопки «Видалити» | Текст помилки. Межа поля з помилкою. Фон кнопки небезпечної дії. **Р-13** |
| `--color-off` | `#4B4F78` | `kit+skin`: `.wf-day__hours li.is-off`, `.wf-nav__day i.is-off`, іконка «ніч» на `.wf-tile--night`. У `kit`+`read`: іконка `tabler:moon` у `.cx-mfield__icon`, `.wf-hist__tile`, `.wf-dl dt`. У `bill`: іконка `moon` у `.wf-stat`, нічна частина смуги розшифровки | Години без світла. Зона тарифу «ніч». **Р-14** |
| `--color-on` | `rgba(255,255,255,.80)` | `kit+skin`: `.wf-day__hours li` | Години зі світлом на великій шкалі. **Д-8**: міні-шкала в навігації бере для цього `--color-surface-2` |

### 1.4. Шрифт

| Змінна | Значення | Де вживається (файл: класи) | Роль у кожному місці |
|---|---|---|---|
| `--font-display` | Fixel Display | `kit+skin`: `.wf-main h1`, `.wf-hero .wf-big`, `.wf-tile__value`, `.wf-primary__label`, `.wf-product`, `h2` порожньої зони. У `kit`: `.wf-hist__value`, `.wf-hist__month h2`. У `kit`+`read`: `.cx-mfield input`. У `read`: `.cx-accepted dd.wf-big`. У `bill`: `.wf-stat__value`, `.cx-date > b`, поле. У `cards`: поле, `h2` поп-апу | Суми, показники, назва екрана, назва головної кнопки. **Р-15**: на `bill` і в поп-апі цим шрифтом іде й номер картки в полі |
| `--font-text` | Fixel Text | `frame`: `.device`. У `kit+skin`: `.wf-button`, `.wf-nav a`, `.wf-unit`, `h2 > small`. Шари: поля, `.wf-menu`, `.wf-paylabel` | Текст |
| `--weight-regular` | `400` | підписи `small`, `.wf-nav__sub`, `.wf-primary__addr`, дні вікна `.cx-window__day b` | Звичайний текст |
| `--weight-medium` | `500` | мітки полів, `.wf-status`, `.wf-period`, `.wf-unit`, заголовки плиток, `.cx-mfield input` | «Жирний» на екранах |
| `--weight-semibold` | `600` | `kit+skin`: `.wf-button` (усі кнопки), `.wf-main h1`, `.wf-main h2`, `.wf-hero .wf-big`, `.wf-tile__value`, `.wf-days h3`, `.wf-nav a[aria-current]`, `.wf-user__name`. У `bill`: `.wf-stat__value`, поле. У `cards`: `.wf-cardlist label`, `h2` поп-апу | **Д-9**: `CLAUDE.md` каже «SemiBold лише на назві головної кнопки». Код дає SemiBold на всіх кнопках, h1, h2, сумах і поточному пункті |
| `--fs-2xs` | `10px` | `.wf-nav__sub`, `.wf-nav__scale`, `.wf-nav__now::after`, `.wf-account__meta > span`, `.wf-menu__item small`, `.cx-window__day small`; розмір іконки-галочки `.cx-window__day.is-done` | Найдрібніший підпис. Розмір іконки. **Р-16** |
| `--fs-xs` | `13px` | `.wf-status`, `.wf-nav__badge`, `.wf-field small`, `.wf-steps small`, `.wf-period small`, `.wf-primary__addr`, `.wf-unit` у `.wf-hist__value`, `.cx-drop__tips`, `.cx-calc thead`, `.wf-stat__sub`. У `frame`: смуга браузера | Підписи, статуси, шкала |
| `--fs-sm` | `14px` | `.wf-nav a`, `.wf-switcher`, мітки полів, `.wf-period`, `.wf-steps li`, заголовки плиток, `.cx-calc`, `.wf-menu__item` | Меню, мітки, малий текст |
| `--fs-md` | `16px` | `frame`: `.device`. Абзаци головної зони, `.wf-days h3`, поле, `.cx-drop__title`. У `bill`: **висота** скелета `.cx-skeleton--sub` | Основний текст. Висота скелета. **Р-16** |
| `--fs-lg` | `18px` | `.wf-main h2`, `.wf-product`, `.wf-hist__value`, `.cx-ways h3`, `.wf-stat__value`, `.wf-paylabel`, `.wf-modal .wf-field input`. У `kit`: **висота** скелета в `.wf-hist__month` | Підзаголовок зони, число в плитці `bill` і `history`. Висота скелета. **Р-16**, **Д-10** |
| `--fs-xl` | `24px` | `.wf-main h1`, `.wf-tile__value`, `.wf-primary__label`, `.cx-mfield input`, `.cx-accepted dd.wf-big`, поле `bill`, `h2` поп-апу | Назва екрана, число в плитці `month`, показник у полі. **Д-10** |
| `--fs-2xl` | `32px` | `.wf-hero .wf-big`, `h2` порожньої зони і зони стану, `.cx-date > b`. У `read`: розмір іконки `.wf-media > .cx-badge iconify-icon` | Велике число, заголовок порожнього стану. Розмір іконки. **Р-16** |
| `--fs-3xl` | `48px` | `.wf-tile--balance .wf-tile__value`, `.wf-hero--sum .wf-big`. У `bill`: **висота** скелета `.cx-skeleton--sum` | Сума до сплати. Висота скелета |
| `--fs-display` | `44px` | `kit+skin`: `.wf-zone--primary > h2:has(> small)` | Термін у головній зоні. **Д-11**: коментар `--fs-2xl` у токенах теж каже «термін у головній зоні» |
| `--fs-hero` | `clamp(56px, 9vw, 96px)` | **ніде** на екранах (є в `concept.html`) | — |
| `--lh-tight` | `1.1` | h1, великі числа, `.wf-nav a`, `.wf-menu__item`, `.cx-window__labels` | Щільний рядок |
| `--lh-text` | `1.5` | `frame`: `.device` | Рядок тексту |
| `--tracking-display` | `-0.02em` | усі місця `--font-display` | Трекінг Display |

### 1.5. Форма, тінь, світло

| Змінна | Значення | Де вживається (файл: класи) | Роль у кожному місці |
|---|---|---|---|
| `--radius-lg` | `24px` | `frame`: `.device`. У `kit+skin`: `.wf-zone*`, `.wf-tile`, `.wf-mainbox`, `.wf-header`, `.wf-sidebar`, `.wf-sidebar .wf-nav`, верхні кути табів кроків. У `kit`+`acc`: `.wf-menu`. У `kit`: `.wf-hist__month`. У `read`: `.cx-ways`. У `cards`: `.wf-modal__panel` | Зона, картка, панель, поп-ап, рамка |
| `--radius-md` | `16px` | `kit+skin`: `.wf-nav a`, `.wf-switcher`, `.wf-icon-button`, `.cx-badge`, `.cx-photo`, кути табів. У `kit`+`acc`: поле, `.wf-menu__row`, `.wf-menu__item`. У `kit`: `.wf-hist__tile`. У `bill`: `.wf-stat`, `.cx-date`, поле. У `cards`: `.wf-cardlist li`, поле; у `frame`: `.wf-note`. Також **ширина, висота і фон** (радіальна маска) кута таба кроку | Кнопка, поле, плитка в зоні, пункт меню. Розмір маски. **Р-16** |
| `--radius-sm` | `10px` | `.wf-skeleton`, `.wf-logo`, `.wf-account__meta > span`, `.cx-bill`, `.cx-shot`. У `frame`: кільце `:focus-visible`. Також **розмір** маски кута `.wf-account__meta > span::before/::after` | Скелет, знак, чип, фото лічильника, фокус. **Р-16** |
| `--radius-xs` | `4px` | `.wf-day__hours li`, `.cx-bill__num`, `.cx-bill__logo`, `.cx-shot::after`, `.wf-breakdown-bar > span`, `.wf-cardlist__brand` | Година в графіку, дрібні деталі |
| `--radius-pill` | `999px` | `.wf-button` (усі кнопки), `.wf-status`, `.wf-avatar--photo`, `.wf-day__now`, `.wf-nav__now::after`, кружки іконок, `.wf-menu__edit`, `.wf-menu .wf-menu__add`, `.cx-window__day*`, `.wf-breakdown-bar` | Статус, кнопка, кружок. **Р-17**: токен каже «статус, лінія "зараз"», а стоїть і на всіх кнопках |
| `--radius-inner` | `12px` | `read`: `.cx-accepted > article`, `.cx-accepted > .cx-shot`, `.cx-calc` | Картка в головному блоці. **Д-12**: та сама роль у `kit+skin` — `12px` без змінної |
| `--shadow-float` | дві тіні | `frame`: `.device`. У `kit`+`acc`: `.wf-menu`, `.cx-bill`. У `bill`: `.cx-date`, `.wf-paybar .wf-button.wf-primary`. У `cards`: `.wf-modal__panel`, вибрана картка | Плаваюча панель. Тінь кнопки оплати. **Р-18** |
| `--shadow-accent` | тепла тінь лампи | `kit+skin`: кружок поточного кроку. У `read`: лінія сканування. У `bill`: денна частина смуги. У `cards`: головна кнопка поп-апу | Світіння лампи. **Д-13**: головна кнопка поза поп-апом має це значення літералом |
| `--shadow-icon` | `0 2px 6px -1px rgba(60,40,110,.14)` | `kit`: `.wf-hist__tile` іконка, `.wf-menu__item > iconify-icon`. У `bill`: `.wf-stat h3 iconify-icon`. У `acc`: `.wf-menu__item` | Тінь кружка іконки. **Д-13**: плитка `month` має те саме значення літералом |
| `--shadow-chip` | `0 2px 8px -2px rgba(40,32,70,.18)` | **ніде**. Те саме значення стоїть літералом на шевроні `.wf-steps li::after` (`kit+skin`) | — **Ж** |
| `--glow-lamp` | радіальне світло | `kit+skin`: `.wf-zone--primary::before`, `.wf-tile--balance::before`. У `read`: `.cx-badge--accent`. У `bill`: `.wf-hero--sum::before`. У `cards`: `.wf-modal__panel::before` | Світіння за головним числом і за поп-апом |
| `--lamp-top` | жовтий шар `rgba(255,214,102,.50→0)` | `read`: «сьогодні». У `bill`: `.wf-breakdown-bar__day` | Жовтий шар. **Д-13**: головна кнопка має це значення літералом |
| `--color-on`, `--glass-*` | — | див. 1.1 і 1.3 | — |

### 1.6. Відступи, розміри, лінії

| Змінна | Значення | Де вживається (файл: класи) | Роль у кожному місці |
|---|---|---|---|
| `--space-1` | `4px` | `gap` у `.wf-nav ul`, `.wf-hist__tile`, `.wf-menu`; поля `.wf-menu__label`; ширина ореолу фокуса `.cx-mfield__box`; ширина скелетів `--action/--sub/--title` (у `calc`); зсуви в `.cx-window`; `filter` у `.cx-shot img` | Найменший відступ. Ширина ореолу. Сила розмиття. **Р-16** |
| `--space-2` | `8px` | `gap` у кнопках, плитках, полях, `.wf-hero`; поля `.wf-nav a`, `.wf-switcher`, `.wf-menu__item`; **висота** `.wf-day__now`, крапки попередження, легенди смуги, `.cx-bill__sum`; `backdrop-filter` у `.cx-shot::after` | Відступ. Розмір крапки. Сила розмиття. **Р-16** |
| `--space-3` | `12px` | `gap` у `.wf-bento`, `.wf-stats`, `.wf-paybar`, `.wf-menu__item`; поля статусу `.wf-status`; **висота** `.cx-bill__logo`, `.cx-bill__num` | Відступ. Розмір деталі |
| `--space-4` | `16px` | `frame`: поле `.wf-main`. Поля плиток, поля вводу, `.wf-sidebar`; **ширина** легенди смуги, галочки `.cx-window__day.is-done`, `.wf-menu--flyout` (у `calc`) | Відступ. Розмір. **Р-16** |
| `--space-5` | `24px` | поле `.wf-zone`, `.wf-tile`, `.wf-mainbox`, `.wf-header`, `.wf-button` (вертикаль); **ширина і висота** шеврона кроків; позиція статусу в плитці | Поле зони. Розмір шеврона. **Р-16** |
| `--space-6` | `32px` | поле `.wf-button` по горизонталі, `.wf-modal__panel`, `.cx-drop__body`; `row-gap` у `.cx-ways` | Великий відступ |
| `--space-7` | `48px` | `read`: `.cx-drop__body`, **ширина** ілюстрацій `.cx-first img`, `.cx-ill`. У `bill`: `inset` світіння | Найбільший відступ. Розмір ілюстрації. **Р-16** |
| `--control-h` | `48px` | `.wf-button`, `.wf-nav a`, `.wf-switcher`, поле `kit`+`acc`, `.wf-modal .wf-button`, поле поп-апу; скелет поля `kit`+`acc` | Висота кнопки і поля. **Д-7** |
| `--control-h-lg` | `56px` | `.wf-zone--primary > footer > .wf-button`, `.cx-mfield__box`, `.wf-paybar .wf-button`, поле `bill`, `.wf-cardlist label`, скелет кнопки. У `bill`: скелет поля. У `read`: **ширина** кола «або» `.cx-drop__or` | Висота головної кнопки і поля показника. Розмір кола. **Д-7**, **Р-16** |
| `--size-touch` | `44px` | `.wf-icon-button`, `.wf-menu__edit`, `.wf-menu__item`, `.wf-menu__add`, `.wf-sidebar .wf-switcher`, пункт навігації, `.wf-modal .wf-check`, скелет `--touch` | Мінімальна зона натискання |
| `--size-header` | `64px` | `.wf-header` | Висота шапки |
| `--size-avatar` | `36px` | `.wf-avatar`, `.wf-logo`, `.wf-logo--mark`. У `read`: `.cx-shot__badge` | Аватар і знак. Значок на фото. **Р-16** |
| `--size-step` | `32px` | `.wf-steps__icon`; `clip-path` головної зони. У `read`: **ширина** `.wf-media > .cx-badge` | Кружок кроку. Розмір значка стану. **Р-16** |
| `--size-skeleton-step` | `72px` | `.wf-steps .wf-skeleton` | Скелет підпису кроку |
| `--icon-sm` | `18px` | іконки в кнопках, пунктах, мітках. У `cards`: **розмір** радіо і чекбокса. У `kit+skin`: **розмір** фону шеврона | Мала іконка. Розмір радіо. **Р-16** |
| `--icon-md` | `22px` | `.device iconify-icon`, `.wf-logo iconify-icon`, іконка `h2` зони, `.cx-drop__body`, `.wf-modal__panel h2` | Основна іконка |
| `--icon-lg` | `40px` | `.cx-badge iconify-icon`. У `cards`: **ширина** логотипу `.wf-cardlist__brand` | Велика іконка. Ширина логотипу. **Р-16** |
| `--photo-state` | `144px` | `.cx-photo`, колонка `.wf-media` на `history` і `add-account`. У `bill`: **ширина** світіння `.wf-hero--sum::before` і скелетів `--sub`, `--sum` | Фото стану. Ширина скелета. **Р-16** |
| `--photo-state-sm` | `96px` | `.cx-badge`, `.wf-context .cx-photo`, колонка `.wf-media`. У `bill`: **колонка** сітки `.wf-stats`, ширина `.cx-date`, скелет `--label` | Фото стану в контексті. Мінімальна колонка плитки. **Р-16** |
| `--photo-side` | `220px` | `cards`: `.wf-modal__panel::before` (розмір і зсув) | Світіння поп-апу. **Р-16**: токен названо «фото збоку» |
| `--photo-band` | `200px` | **ніде** на екранах | — |
| `--ill-state` | `200px` | `.cx-ill`; `flex` кнопки в порожній зоні | Ілюстрація порожнього стану. Ширина кнопки. **Р-16** |
| `--chart-hour` | `36px` | `.wf-day__hours li`, `.wf-day__now` | Година на великій шкалі |
| `--chart-hour-sm` | `18px` | `.wf-day--sm .wf-day__hours li`. У `bill`: **висота** `.wf-breakdown-bar` | Година на малій шкалі. Висота смуги розшифровки. **Р-16** |
| `--chart-gap` | `3px` | `.wf-day__hours`. У `bill`: `.wf-breakdown-bar` | Проміжок між годинами і між частинами смуги |
| `--chart-now` | `2px` | `.wf-day__now`. У `read`: **висота** лінії сканування | Лінія «зараз». Лінія сканування фото |
| `--chart-label` | `220px` | `.wf-days > li` | Колонка дати |
| `--cal-w` | `252px` | `read`: `.cx-window` (через локальну `--cx-day`) | Ширина смуги вікна подачі |
| `--border-hair` | `1px` | лінії-розділювачі (див. `--color-line`). У `cards`: тінь `.wf-cardlist__brand` | Тонка лінія |
| `--border-control` | `1.5px` | межа поля, вторинної кнопки, `.cx-mfield__box`, `.cx-drop`, кружків `.cx-window`; лінія між кроками | Межа елемента керування |
| `--focus-ring` | `3px` | `frame`: `:focus-visible`; `read`, `bill`, `cards`: фокус поля. У `frame`: **`text-underline-offset`** у `.device a` | Кільце фокуса. Зсув підкреслення посилання. **Р-16** |
| `--pad-chip` | `2px` | **ніде**. Статус має поля `5px`/`6px` літералом | — **Ж** |

### 1.7. Змінні каркаса `_frame.css`

Ці змінні не входять у `tokens.css`. Їх визначає `_frame.css` (`:root`). Вони дають сірий каркас під стилем. На екранах у стилі `kit` і шари перекривають майже всі ці правила.

| Змінна | Значення | Де вживається (класи) | Роль |
|---|---|---|---|
| `--wf-device-w` | `1280px` | `.device`, `.wf-note` | Ширина рамки |
| `--wf-sidebar-w` | `264px` | `.device` | Ширина лівої панелі |
| `--wf-gap` | `20px` | `.wf-layout`, `.wf-main`, `.wf-header`, `.wf-cols`, `.wf-page-head` | Проміжок сітки. **Д-14**: шкала відступів `--space-*` не має 20 |
| `--wf-radius` | `4px` | `.wf-button`, поле, `.wf-nav a`, `.wf-menu*`, `fieldset` | Кут каркаса |
| `--wf-bg` | `#f2f2f2` | `body` | Фон поза рамкою |
| `--wf-surface` | `#ffffff` | `.device`, `.wf-button`, поле, `.wf-menu`, `.wf-modal__panel`, `.wf-stat` | Біла поверхня. Значення = `--color-panel` |
| `--wf-zone` | `#f7f7f7` | `.wf-zone`, `.wf-tile`, `.wf-sidebar`, `.wf-hist__*` | Фон зони |
| `--wf-fill` | `#e4e4e4` | `.wf-skeleton`, `.wf-avatar`, `.wf-ph`, `.wf-nav a[aria-current]`, `.wf-day__hours li` | Скелет, плейсхолдер, поточний пункт, година |
| `--wf-line` | `#cfcfcf` | межі `.wf-zone`, `fieldset`, `th/td`, `.wf-steps` | Лінія |
| `--wf-line-strong` | `#9a9a9a` | межа `.wf-button`, поля, `.wf-status`, `.wf-zone--primary`, `.wf-switcher` | Сильна лінія |
| `--wf-text` | `#222222` | `body`, `.wf-button`, `.wf-day__now`, `.wf-status` у плитці | Текст |
| `--wf-muted` | `#6b6b6b` | `.wf-muted`, `.wf-dl dt`, мітки полів, `.wf-days p` | Другорядний текст |
| `--wf-primary` | `#3a3a3a` | `.wf-button.wf-primary`, `.wf-day__hours li.is-off`, кроки `.is-done`, `accent-color` радіо | Головна дія **і** години без світла. **Р-19** |

## 2. Знахідки

### 2.1. Дрейф значень: та сама роль має різні значення

| # | Роль | Значення і місця |
|---|---|---|
| Д-1 | Текст на головній кнопці | `#fff` літералом (`kit+skin`: `.wf-button.wf-primary`, `.wf-primary__label`, `.wf-primary__addr`. У `cards`: `.wf-modal .wf-button.wf-primary`). Токен цієї ролі — `--color-on-accent` `#2A1406` (темний). Його бере лише кружок кроку, «сьогодні» і `.cx-date`. Білий текст — рішення дизайнера (дефект 12) |
| Д-2 | Фон головної дії | `month`, `reading`, `add-account`, поп-ап: колір лампи (`--color-accent` + градієнт). `bill`, `.wf-paybar .wf-button.wf-primary` («Сплатити»): `--color-text` `#1B1830`, ховер `--color-icon`. Поп-ап «Видалити картку?»: `--color-error-text`, ховер `--color-text`. Три кольори головної кнопки на трьох екранах |
| Д-3 | Фон картки в зоні | `.wf-zone`, `.wf-tile`, `.wf-hist__month`: скло `--glass-fill`. Головна зона без кроків, `.cx-ways`, `.wf-modal__panel`: `--color-panel`. `.wf-zone--sheet`: `--color-panel` → `color-mix(… 40%)`. Головна зона з кроками: `--color-panel` → `rgba(255,255,255,.4)` на `440px` літералом |
| Д-4 | Плитка з числом (один компонент в `inventory.md`) | `.wf-tile` (`month`): `--glass-fill`, `--radius-lg` 24, число `--fs-xl` 24. `.wf-stat` (`bill`): `--color-recess`, `--radius-md` 16, число `--fs-lg` 18. `.wf-hist__tile` (`history`): `--color-recess`, `--radius-md` 16, число `--fs-lg` 18. Таб кроку: `rgba(0,0,0,.05)` літералом — «заглиблення» 5 % замість 3 % |
| Д-5 | Фон поля вводу | `kit`+`acc`, `read`, `cards`: `--color-panel` `#FFF`. У `bill`: `--color-surface-hi` `rgba(255,255,255,.80)` |
| Д-6 | Колір фокуса поля | `.wf-field input`, поле `bill`, поле поп-апу, `.cx-drop`: `--color-focus` `#9A3C12`. `.cx-mfield__box:focus-within` (`reading`): `--color-accent-ink` `#C2521C` і ореол `--bg-tint-1`. Кнопка `.wf-button.wf-primary`: `outline-offset: 3px` літералом |
| Д-7 | Висота скелета поля | `kit` і `acc`: `.cx-skeleton--field` = `--control-h` 48. У `bill`: той самий клас = `--control-h-lg` 56. Поле на `bill` теж 56, на `add-account` 48 |
| Д-8 | Година зі світлом / маркер «зараз» | Велика шкала `.wf-day__hours li`: `--color-on` (білий 80 %). Міні-шкала `.wf-nav__day i`: `--color-surface-2` (фіолет 7 %). Лінія «зараз»: на великій шкалі `--color-text`, у навігації `--color-accent-ink` |
| Д-9 | Жирність | `CLAUDE.md`: «SemiBold лише на назві головної кнопки». `--weight-semibold` стоїть на всіх `.wf-button`, `h1`, `h2`, сумах, `.wf-tile__value`, `.wf-stat__value`, поточному пункті навігації, полі `bill` |
| Д-10 | Число в плитці | `--fs-xl` 24 (`month`) і `--fs-lg` 18 (`bill`, `history`). Коментар токена `--fs-xl` каже «число в плитці» |
| Д-11 | «Термін у головній зоні» | Два токени з тим самим описом: `--fs-2xl` 32 і `--fs-display` 44. Код бере `--fs-display` |
| Д-12 | Кут внутрішньої картки 12 px | `read`: `--radius-inner`. У `kit+skin`: `.wf-mainbox > .wf-zone--primary` — `12px` літералом і в `clip-path` |
| Д-13 | Тіні й світло, які вже мають токен | Токен `--shadow-icon` стоїть у `bill` і `kit`, а на `.wf-tile h2 iconify-icon` — те саме значення літералом. Токен `--lamp-top` стоїть у `read` і `bill`, а на головній кнопці — літерал. Токен `--shadow-accent` стоїть у `cards`, а на головній кнопці `kit+skin` — частина значення літералом. Токен `--shadow-chip` не стоїть ніде, а на шевроні кроків — те саме значення літералом |
| Д-14 | Відступ сітки | `frame`: `--wf-gap` 20. Шкала `--space-*`: 4, 8, 12, 16, 24, 32, 48 — 20 у ній немає |
| Д-15 | Статус «прийнято» | `bill.html`, `bill-paying`, `bill-processing`, `month`, `history`: `.wf-status--ok` (зелений). `bill-cards`, `bill-card`, `bill-cards-delete`: `.wf-status` без `--ok` (сірий). Та сама зона «Показники лічильника» |
| Д-16 | Розмір шрифту поза шкалою | Літерали: `15px` на `.wf-work .wf-zone--primary > p`; `12px` на `.wf-period iconify-icon`, `.wf-switcher__text small`, `.wf-switcher__pin`. Ще `14px` і `16px` на іконках. Значень 12 і 15 у шкалі `--fs-*` немає. 14 і 16 є в шкалі (`--fs-sm`, `--fs-md`), але стоять без змінної |

### 2.2. Одна змінна на кілька ролей

| # | Змінна | Ролі |
|---|---|---|
| Р-1 | `--color-bg` | Точка розрахунку контрасту фону і фон бейджа суми в поточному пункті |
| Р-2 | `--bg-tint-1` | Пляма фону, кружок іконки, смуга вікна подачі, ореол фокуса |
| Р-3 | `--color-surface-hi` | Верх скла, поточний пункт навігації, кружок іконки, поле вводу `bill` |
| Р-4 | `--color-surface-2` | Нейтральний статус («до сплати», «чекає показників», «банк ще не відповів»), скелет, ховер, вибраний пункт меню, бейдж суми, година зі світлом у міні-шкалі, підкладка аватара |
| Р-5 | `--color-panel` | Біла картка, шапка, поле вводу, **текст** на темних кнопках |
| Р-6 | `--color-line` / `--color-line-strong` | Розділювач, скелет, ховер кнопки-іконки / межа поля, межа вторинної кнопки, декоративна лінія кроків, пунктир днів |
| Р-7 | `--color-text` | Основний текст, **посилання**, текст нейтрального статусу, **фон головної кнопки оплати**, ховер кнопки «Видалити», лінія «зараз» |
| Р-8 | `--color-text-muted` | Другорядний текст, неактивний пункт навігації, плейсхолдер, нульова сума, межа поля при наведенні |
| Р-9 | `--color-icon` | Іконки, точка градієнта «ніч», ховер кнопки оплати |
| Р-10 | `--color-accent` / `--color-accent-hover` | Головна дія і ховер, **поточний крок** (статус), сьогоднішній день. Денна зона тарифу, межа поля для фото, смуга календаря, виділення тексту. `-hover` також світла точка градієнтів, не ховер |
| Р-11 | `--color-accent-ink` | Знак продукту, поточний пункт навігації, **попередження** про стрибок, **фокус** поля показника, маркер «зараз», зона «день», маркер списку, вибір радіо і картки, курсор поля, лінія сканування |
| Р-12 | `--color-success-text` | Статус успіху і іконки порад до фото |
| Р-13 | `--color-error-text` / `--color-error-bg` | Помилка і **фон небезпечної дії** («Видалити») |
| Р-14 | `--color-off` | Години без світла (відключення) і тарифна зона «ніч» |
| Р-15 | `--font-display` | Суми й показники, а також номер картки в полі `bill` і поп-апу |
| Р-16 | Розміри: `--fs-*`, `--space-*`, `--radius-*`, `--icon-*`, `--photo-*`, `--size-*`, `--chart-*`, `--control-h-lg`, `--focus-ring`, `--ill-state` | Токен однієї ролі дає розмір іншого елемента. Приклади: `--fs-3xl` — висота скелета; `--photo-state-sm` — колонка `.wf-stats`; `--chart-hour-sm` — висота смуги розшифровки. Ще: `--icon-sm` — розмір радіо; `--radius-md` — розмір маски таба; `--focus-ring` — зсув підкреслення; `--size-avatar` — значок на фото; `--photo-side` — світіння поп-апу |
| Р-17 | `--radius-pill` | Статус і всі кнопки |
| Р-18 | `--shadow-float` | Плаваюча панель і тінь кнопки оплати |
| Р-19 | `--wf-primary` (каркас) | Головна дія і години без світла |

### 2.3. Значення поза змінними

Більшість літералів записано в шапці `kit.css` як правки дизайнера (`concept.md`, дефект 13). Таблиця показує всі, з позначкою.

| Значення | Де (класи) | Роль | Дефект 13 | Токен з тим самим значенням |
|---|---|---|---|---|
| `#fff` | `.wf-button.wf-primary`, `.wf-primary__label`, `.wf-primary__addr`, `.wf-nav__now::after`. У `cards`: головна кнопка | Текст на головній кнопці, підпис «зараз» | так | `--color-panel` |
| `#F7A274`, `#F28A55`, `#EC7640` | `.wf-zone--primary > footer > .wf-button.wf-primary--addr` | Градієнт кнопки з адресою | так | `#F28A55` = `--color-accent` |
| `#F8AE85`, `#F59B6D`, `#EF8550` | те саме, `:hover` | Ховер кнопки з адресою | так | `#F59B6D` = `--color-accent-hover` |
| `rgba(255,214,102,.50→0)` | `.wf-button.wf-primary`, `.wf-primary--addr` і ховер | Жовтий шар кнопки | так | `--lamp-top` |
| `rgba(242,110,50,.55)` | `.wf-button.wf-primary` (тінь) | Світіння кнопки | так | частина `--shadow-accent` |
| `rgba(120,45,10,.25)` | `.wf-button.wf-primary`, `.wf-primary__label`. У `cards`: головна кнопка | Тінь тексту | так | — |
| `#F4F2F8` | `.wf-sidebar .wf-nav li > a::before` | Ховер пункту навігації | так | — (близько до `--color-surface-2` на білому) |
| `rgba(0,0,0,.05)` | `.wf-zone--primary > .wf-steps li:not([aria-current])` | Таб кроку | так | — (`--color-recess` = `.03`) |
| `rgba(255,255,255,.85/.95/.70/.45/0)` | `.wf-tile::after`, `.wf-tile--balance::after`, `.wf-sidebar .wf-account` | Білий відблиск | так | — |
| `rgba(255,255,255,.8)`, `.25` | `.wf-day__hours li`, `li.is-off` (тінь) | Відблиск години | так | `.8` = `--color-on` |
| `rgba(255,255,255,.4)` на `440px` | `.wf-zone--primary > .wf-steps::after` | Затухання білої картки | ні | — |
| `rgba(40,32,70,.0045…​.019)` | тіні `.wf-header`, `.wf-sidebar`, `.wf-mainbox`, `.wf-zone`, `.wf-nav li` | Багатошарова тінь | так | — |
| `rgba(40,32,70,.06/.08)` | `.wf-switcher > iconify-icon:last-child` | Тінь шеврона перемикача | так | — |
| `rgba(40,32,70,.18)` | `.wf-steps li::after` | Тінь шеврона кроків | так | `--shadow-chip` |
| `rgba(60,40,110,.14)` | `.wf-tile h2/h3 iconify-icon` | Тінь кружка іконки | так | `--shadow-icon` |
| `rgba(0,0,0,.35)`, `.25`, `.12` | `frame`: `.wf-modal`, `.wf-modal__panel`, `.wf-menu` | Затемнення і тіні каркаса | — (каркас) | `--color-scrim` |
| `#f2f2f2` … `#3a3a3a` | `frame`: `:root` | Сірі змінні каркаса | — (каркас) | — |
| `5px`/`6px`, `calc(6px ± .1em)` | `.wf-status`, `.wf-nav__badge` | Поля статусу, оптичний центр | так | `--pad-chip` 2 px не стоїть ніде |
| `88px`, `56px` | `.wf-primary--addr` | Висота і поле кнопки з адресою | так | — |
| `12px` | `.wf-mainbox > .wf-zone--primary` (кут і `clip-path`) | Кут головної зони | так | `--radius-inner` |
| `16px` | `.wf-nav li > a::before` | Кут ховера пункту | так | `--radius-md` |
| `6px`, `3px`, `2px` | `.wf-nav__day`, `.wf-nav__day i`, `.wf-nav__now`, рисочки `h2 > small` | Кути міні-шкали | так | — |
| `15px`, `12px`, `14px`, `16px` | `.wf-work .wf-zone--primary > p`; `.wf-period iconify-icon`, `.wf-switcher*` | Розмір тексту й іконок | так | 14 = `--fs-sm`, 16 = `--fs-md` |
| `28px`, `32px` | `.wf-wordmark`, `.wf-wordmark--lockup` | Висота знака продукту | так | 32 = `--size-step`, `--fs-2xl` |
| `22px` | `.wf-switcher > iconify-icon:last-child` | Кружок шеврона | так | `--icon-md` |
| `20px`, `14px`, `30px`, `1/2/4/5px` | `.wf-nav__day` і сусіди | Міні-шкала в навігації | так | — |
| `480px` | `.wf-menu--flyout` (`kit`, `acc`) | Ширина меню рахунків | ні | — |
| `520px`, `420×300px`, `-160/-220/-80/-40px` | `.wf-zone--primary::before`, `.wf-tile--balance::before` | Розмір і зсув світіння | так | — |
| `120px` | `.wf-tile--balance > h2`, `.wf-tile--prev > h2` | Поле під статус | так | — |
| `40px × 1px` | `.wf-zone--primary h2 > small::before/::after` | Рисочки біля терміну | так | `40` = `--icon-lg` |
| `-10px`, `10px`, `6px`, `7px`, `8px`, `4px` | `.wf-sidebar .wf-switcher`, `.wf-account__meta > span`, кружок іконки плитки, `.wf-nav li` | Поля в лівій панелі | так | 4 = `--space-1`, 8 = `--space-2` |
| `3px` | `.wf-button.wf-primary` (`outline-offset`) | Зсув фокуса | так | `--focus-ring` |

Сторінки `wireframes/*.html` не мають кольорів і px у класах. Їх атрибути `style` дають лише позицію (`left`, `width` у %).

## 3. Кандидати в семантичні ролі

Тут лише назви ролей і вживання, з яких їх видно. Імена токенів не змінюємо.

### Фон сторінки

- `--color-bg` + `--bg-mesh` + `--bg-grain` + `--bg-tint-1…5` на `.device` (`frame`).
- Каркас: `--wf-bg` на `body`.
- Окремо від фону сторінки: смуга браузера `.device::before` (`--color-surface`).

### Фон картки

Видно три рівні:
1. **Скло** — `--glass-fill`, `--glass-blur`, `--glass-edge`: `.wf-zone`, `.wf-tile`, `.wf-mainbox`, `.wf-hist__month`.
2. **Біла картка** — `--color-panel`: `.wf-header`, `.wf-sidebar .wf-nav li`, `.wf-menu`, `.wf-modal__panel`, `.cx-ways`, головна зона без кроків, `.wf-zone--sheet`.
3. **Плитка в картці** — `--color-recess`: `.wf-stat`, `.wf-hist__tile`, `.cx-accepted > article`, `.cx-calc`; також таб кроку `rgba(0,0,0,.05)`.

Ще дві ролі поруч: поле вводу (`--color-panel` або `--color-surface-hi`, Д-5) і затемнення під поп-апом (`--color-scrim`).

### Основний текст

- `--color-text`: `.device`, `.wf-button`, `.wf-field input`, `.wf-menu`, `.cx-calc`, `.cx-mfield input`, `.wf-nav a[aria-current]`, `.wf-switcher`.
- Каркас: `--wf-text`.

### Другорядний текст

- `--color-text-muted`: `.wf-muted`, `.wf-unit`, `.wf-page-head p`, `.wf-period`, `.wf-field small`, `legend`, `.wf-nav a`, `.wf-nav__sub`, `.wf-day__scale`, `.wf-stat__sub`, `.cx-mfield__unit`, `::placeholder`.
- Каркас: `--wf-muted`.

### Дія

- **Головна дія** — `--color-accent`, `--color-accent-hover`, `--lamp-top`, `--shadow-accent`, текст `#fff`: `.wf-button.wf-primary`, `.wf-primary--addr`, `.wf-modal .wf-button.wf-primary`.
- **Головна дія на `bill`** — `--color-text`, ховер `--color-icon`: `.wf-paybar .wf-button.wf-primary`.
- **Небезпечна дія** — `--color-error-text`, ховер `--color-text`: «Видалити» в `bill-cards-delete`.
- **Вторинна дія** — межа `--color-line-strong`, ховер `--color-surface-2`: `.wf-button:not(.wf-primary)`, `.wf-icon-button`, `.wf-tile__btn`.
- **Фокус** — `--color-focus`, `--focus-ring`; у `.cx-mfield` — `--color-accent-ink` (Д-6).
- **Вибір** — `--color-accent-ink`: `accent-color` радіо, межа вибраної картки, іконка поточного пункту.

### Посилання

- У продукті окремого кольору посилання немає. `.wf-main a:not(.wf-button)` бере `--color-text` (`kit+skin`); `frame` — `inherit`. Посилання відрізняє лише підкреслення зі зсувом `--focus-ring` (`.device a`).
- Посилання є в рядку контакт-центру (`p.wf-muted`, помилка `month` і `bill`).
- Бірюза `--link` з `CLAUDE.md` належить сайту, не продукту.

### Статуси продукту

Перелік — з `sitemap.md` (колонка «Статуси»), `inventory.md` і з текстів `.wf-status` на екранах.

| Статус | Де є | Що зараз дає вигляд | Кандидат у роль |
|---|---|---|---|
| `чекає показників`, «чекає перших показників» | Місяць; `reading`, `reading-empty`, `reading-loading` | `.wf-status` = `--color-surface-2` + `--color-text`. Поточний крок у `.wf-steps` = `--color-accent` | очікування |
| `показники прийнято`, `прийнято` | Місяць, Показники; `month`, `history`, `bill*`, `reading-success` | `.wf-status--ok`, `.cx-badge--ok`, `.cx-window__day.is-done` = `--color-success-*`. На трьох поп-апах `bill` — сірий (Д-15) | успіх |
| `нараховано`, `орієнтовна` / `орієнтовне`, `остаточне` | Місяць, Нарахування; «орієнтовна» на `reading-success` | `.wf-status` = сірий; день нарахування `.cx-window__day.is-bill` = кільце `--color-accent-ink` | інформація |
| `сплачено`, «листопад закрито» | Місяць, Платіж; `bill-success`, `month` | `.wf-status--ok` = `--color-success-*` | успіх |
| `до сплати` | Баланс; `month`, `bill*`, `account-menu` | `.wf-status` = сірий | очікування / борг |
| `без боргу`, `переплата` | Баланс; `bill-empty` (за `sitemap.md`) | `без боргу` — `--ok` за `inventory.md`. `переплата` на екранах немає | успіх / інформація |
| `в обробці` («банк ще не відповів») | Платіж; `bill-processing` | `.wf-status` = сірий | очікування |
| `не пройшов` | Платіж; `bill-declined` | `h2` зони `[role="alert"]` = `--color-error-text` | помилка |
| `відхилено`, помилка завантаження, нечітке фото | Показники; усі `*-error` | `--color-error-text`, `--color-error-bg`, `.cx-badge--error` | помилка |
| попередження «Схоже на зайву цифру» | Показники; `.cx-mfield[data-warn]` | `--color-accent-ink` (Р-11) | попередження — окремого токена немає |
| `нараховано за середнім`, `прострочено` | Місяць; `sitemap.md` | на екранах немає | попередження |
| `заплановано` | Відключення; `outages` | `.wf-status` = сірий | інформація |
| години без світла / зі світлом | Відключення; `outages*`, міні-шкала в навігації | `--color-off` / `--color-on` і `--color-surface-2` (Д-8) | відключення |
| «зараз», «сьогодні» | `outages`, навігація, `reading*` | `--color-text`, `--color-accent-ink`, `--color-accent` (Д-8) | поточний момент |
| `чернетка`, `замінено`, `доступ втрачено` | `sitemap.md` | на екранах немає | — |

Кандидати в ролі статусів, які видно з цих вживань: **успіх**, **помилка**, **очікування** (зараз нейтральний сірий), **попередження** (зараз колір лампи), **інформація**, **відключення**, **поточний момент**.
