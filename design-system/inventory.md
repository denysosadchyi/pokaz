# Інвентар компонентів

Цей файл — реєстр компонентів продукту. Назви компонентів у промптах і документах беріть звідси.

## Джерела

- Усі сторінки `wireframes/*.html`: базові сторінки, сторінки станів і поп-апи.
- Карта екранів — [sitemap.md](../sitemap.md).
- Вигляд компонентів у стилі — [DESIGN.md](../DESIGN.md). Значення — `design-system/tokens.css`.

Інвентар описує лише те, що стоїть у вайрфреймах. Екрани `account.html`, `people.html` і `login.html` вайрфреймів не мають. Тому їх в інвентарі немає.

## Екрани

Ключ екрана відповідає назві базового файлу. Сторінки станів і поп-апів мають окремі назви.

| Ключ | Екран у `sitemap.md` | Сторінки |
|---|---|---|
| `month` | «Подати показники», головний | базовий, порожній, помилка, завантаження; поп-ап меню рахунків `account-menu.html` |
| `reading` | «Подати показники» (внесення) | базовий, порожній, помилка, завантаження, успіх |
| `bill` | «Сплатити» | базовий, порожній, помилка, завантаження, успіх; «не пройшов» `bill-declined.html`, «проводимо платіж» `bill-paying.html`, «в обробці» `bill-processing.html`; поп-апи `bill-cards.html`, `bill-card.html`, `bill-cards-delete.html` |
| `history` | «Історія» | базовий, порожній, помилка, завантаження |
| `add-account` | «Додати рахунок» | базовий, помилка, завантаження, успіх |
| `outages` | «Графік відключень», контрастний | базовий, порожній, помилка, завантаження |

## Правило відбору

- У таблицю йде компонент, який стоїть на двох або більше екранах.
- Поп-ап належить екрану, з якого він відкривається: меню рахунків — `month`, поп-апи карток — `bill`.
- Компонент одного екрана йде в список [«Разове»](#разове). Він не стає компонентом кіта. Його стиль — у `components/one-off.css`, лише зі змінних.
- Кіт — [index.css](index.css): токени і файли [components/](components/). Вітрина — [docs/index.html](docs/index.html): зміст і по одній сторінці на компонент. Причини вигляду — [docs/why.html](docs/why.html). Старого `kit.css` більше немає: усі екрани підключають `index.css`.
- «Усі стани» — базовий і всі сторінки станів цього екрана.
- Колонка «Ілюстрація»: «так» — компонент має фото, логотип або малюнок. «Ні» — без зображень і логотипів. Іконки Tabler за ілюстрації не рахуємо.

## Фундамент

Фундамент — значення і правила, які діють у всіх компонентах. Значення стоять у [tokens.css](tokens.css). Сторінки вітрини: [чому система така](docs/why.html), [колір](docs/color.html), [типографіка](docs/type.html), [відступи і розміри](docs/spacing.html), [форма, глибина і рух](docs/depth.html), [іконки](docs/icons.html).

## Атоми

Атом — один елемент з однією роллю.

| Компонент | Екрани | Варіанти | Стани екрана | Ілюстрація |
|---|---|---|---|---|
| **Головна кнопка** `.wf-button.wf-primary` | усі 6 | Іконка й текст або логотип гаманця `.wf-paylogo`. Кнопку з адресою `.wf-primary--addr` мають `month`, `account-menu`, `history-empty`, `reading`, `reading-empty`, `reading-error` і `reading-loading`. На `reading-loading` кнопка має `disabled` | Усі стани `reading`. На `month` і `add-account` усі, крім завантаження. На `bill` усі, крім `bill-loading` і `bill-paying`. Також `history-empty`, `history-error`, `outages-error` | так, логотипи Apple Pay і Google Pay |
| **Вторинна кнопка** `.wf-button` | усі 6 | Посилання з текстом або іконкою й текстом. «Завантажити фото» — `span` у полі. «Квитанція, PDF» — `button`. У поп-апах є `.wf-modal__add` і `.wf-menu__add` | `account-menu`, `outages-empty`, `history`, `add-account`, `add-account-error`. Усі стани `reading`, крім завантаження. Базовий, помилка, відмова, успіх і поп-апи `bill`. Кнопки в плитках описано окремо | ні |
| **Кнопка в плитці** `.wf-tile__btn` | `month`, `bill`, `history` | Текст на `month` і `history`. Іконка й текст «Історія» на `bill` | Базові сторінки, сторінки під поп-апами, `bill-paying` і `bill-processing` | ні |
| **Кнопка-іконка** `.wf-icon-button` | усі 6 | «Налаштування» в шапці (`button`). «Закрити» в поп-апі (`a`, `month` і `bill`). «Видалити» картку (`a`, поп-ап «Картки») | усі стани; поп-апи | ні |
| **Велике число** `.wf-hero` і `.wf-big` | `reading`, `bill`, `add-account`, `outages` | Сума з «₴» на `bill` і `reading`, час з підписом «сьогодні» на `outages`. Одиниця має клас `.wf-unit`. На `add-account` замість числа стоїть адреса | `reading-success`, `add-account-success`, `outages`, `bill`, поп-апи карток, `bill-paying`, `bill-processing`, `bill-declined`, `bill-success` | ні |
| **Шкала доби** | `outages` (`.wf-day`), усі 6 (`.wf-nav__day` у навігації) | 24 комірки, `.is-off` — година без світла. Велика (зона «Наступне відключення»). Мала `.wf-day--sm` («Наступні дні»). Міні в навігації, маркер «зараз» `.wf-nav__now`. `.wf-nav__day--loading` | базовий, помилка, завантаження `outages`; у навігації — усі стани | ні |
| **Мітка статусу** `.wf-status` | `month`, `reading`, `bill`, `history`, `outages` | Базова мітка показує стан місяця, суми, платежу чи графіка. `--ok` позначає «прийнято», «показники прийнято» або «листопад закрито» | Базові сторінки й сторінки під поп-апами. Також `reading-empty`, `reading-loading`, `reading-success`, `bill-declined`, `bill-paying`, `bill-processing`, `bill-success` | ні |
| **Значок стану** `.cx-badge` | `reading`, `outages` | `.cx-badge--ok` з іконкою `circle-check`. Без модифікатора — дзвоник у зоні «Сповіщення» | `reading-success`, `outages-loading` | ні |
| **Ілюстрація стану** `.cx-ill` | усі 6 | Ілюстрації станів мають клас `.cx-ill` або стоять у `.cx-first`. Фото лічильника має клас `.cx-shot` | Фото лічильника є на `reading-loading`, `reading-error`, `reading-success` | так, `us-meter.jpg` |
| **Список** `.wf-list` | `reading`, `add-account` | Маркований список у довідковій зоні | `reading-success`, `add-account`, `add-account-loading` | ні |
| **Рядок завантаження** | усі 6 | Абзац з `role="status"`. На `reading` також є іконка `loader-2`. На `bill-paying` роль має вся зона, а іконка `.cx-spin` стоїть у заголовку | завантаження й `bill-paying` | ні |
| **Рядок контакт-центру** `p.wf-muted` | `month`, `bill` | Один: «Не вийшло? Контакт-центр…» з посиланням-номером | помилка `month`; помилка і «не пройшов» `bill` | ні |
| **Скелет** `.wf-skeleton` | усі 6 | Розмір `--lg`, ширини `--w40`, `--w45`, `--w50`, `--w60`, `--w70`, `--w80`, `--w85`, `--w90`, `--w100`. Також `--title`, `--action`, `--sub`, `--touch` і розміри `.cx-skeleton--sub`, `--sum`, `--label`, `--field`, `--value`, `--button` | Завантаження. У меню суму замінює «…», шкалу доби — `.wf-nav__day--loading` | ні |

## Молекули

Молекула — кілька елементів, які разом роблять одну справу.

| Компонент | Екрани | Варіанти | Стани екрана | Ілюстрація |
|---|---|---|---|---|
| **Поле** `.wf-field` | `reading`, `bill`, `add-account` | `label`, `input`, підказка `small.wf-muted`. Іконка зони всередині поля (`reading`). Підказка з попередніми показниками (`reading`). Підказка без `.wf-muted` при помилці (`add-account`). `placeholder` («Нова картка»). `autofocus` на номері рахунку або денних показниках після помилки. Скелет замість `input`, мітка — `span` | базовий, порожній, помилка, завантаження `reading`; базовий і поп-ап «Нова картка» `bill`; базовий, помилка, завантаження `add-account` | ні |
| **Пара полів** `.wf-pair` | `reading`, `add-account` | Два поля поруч або одне під одним у вузькій колонці | ті самі, що в «Поле», без `bill` | ні |
| **Група полів** `fieldset` | `reading`, `add-account` | Група `.cx-meter` має `aria-labelledby="meter-id"` з посиланням на номер лічильника. На `add-account` є `legend` «Дані з платіжки» | базовий, порожній, помилка, завантаження `reading`. Базовий, помилка, завантаження `add-account` | ні |
| **Рядок дій** `footer` у зоні | усі 6 | Одна або кілька кнопок, панель оплати, примітка `.wf-muted` або скелет | Усі стани `month`, `reading`, `bill`, `history`, `add-account`. На `outages` лише порожній стан і помилка | так, логотипи в панелі оплати |
| **Список визначень** `.wf-dl` | `reading`, `history` | Назва з іконкою й показники з одиницею в `dd.wf-big`. У довідці про лічильник — назва й текст без іконки | `reading-success`, базовий `history` | ні |
| **Медіа-блок** `.wf-media` | `reading`, `add-account` | Значок успіху, дата й автор подачі. У довідці про номер рахунку — малюнок платіжки і список | `reading-success`, `add-account`, `add-account-loading` | так, платіжка `.cx-bill` |
| **Плитка з числом** | `month` (`.wf-tile`), `bill` (`.wf-stat`), `history` (`.wf-hist__tile`) | Заголовок з іконкою, значення та підпис. Значенням може бути число, дата або текст. Під час завантаження видно скелети | Базовий і завантаження всіх трьох екранів. Також `history-error`, `bill-paying`, `bill-processing` і сторінки під поп-апами | ні |
| **Перемикач рахунку** `.wf-switcher` + `.wf-account__meta` | усі 6 | Посилання на меню рахунків. У відкритому меню має `aria-expanded="true"`. На `reading` адреса видима, посилання без `href` має `aria-disabled="true"` | На `month-empty` та всіх сторінках `add-account` стоїть `button disabled`. Після підключення видно адресу й номер рахунку. До підключення видно «Рахунків ще немає» | ні |
| **Заголовок сторінки** `.wf-page-head` | усі 6 | Назва `h1`, за потреби підзаголовок і період `.wf-period`. На `reading` є календар `.cx-window`. На `outages` є черга, дата й час оновлення, при помилці лише черга | Лише назва на `month-empty`, `month-error`, `bill-empty`, `bill-error`, `bill-success`, `history-empty`, `history-error`, `add-account-success`. Підзаголовок-скелет на `month-loading` і `bill-loading` | ні |

## Організми

Організм — самостійна частина екрана.

| Компонент | Екрани | Варіанти | Стани екрана | Ілюстрація |
|---|---|---|---|---|
| **Шапка** `.wf-header` | усі 6 | Один. Знак продукту `.wf-wordmark--lockup`, аватар `.wf-avatar--photo`, ім'я і роль `.wf-user__name`, кнопка-іконка «Налаштування» | усі стани, також під поп-апами | так: знак продукту (SVG) і фото аватара |
| **Глобальна навігація** `.wf-nav` | усі 6 | Перші три пункти мають іконку й назву. В останньому пункті CSS приховує іконку. Поточний пункт — `aria-current="page"`; на `reading` і `add-account` поточного пункту немає. Пункт із сумою `.wf-nav__badge`: сума; «0,00 ₴»; «—»; «…»; без бейджа. Пункт із підписом `.wf-nav__sub` і шкалою доби `.wf-nav__day` | усі стани. Бейдж «…» — завантаження `month`, `bill`, `history`. «—» — помилка `month`, `bill`. «0,00 ₴» — порожній і успіх `bill`. Без бейджа — базовий, помилка й завантаження `add-account`, порожній `month` | ні |
| **Зона** `.wf-zone` | усі 6 | `--primary` — головна зона. `--ref` — довідка. Без модифікатора — друга зона на `bill` та `outages`. `--sheet` є на `bill`, `--hist` на `history` | Усі стани. `--empty` позначає порожню зону. `--state` позначає помилку або успіх на всю зону. Блок `.cx-state` стоїть над формою чи даними | так, у станах з ілюстрацією або фото |
| **Зона помилки** з `role="alert"` | усі 6 | Ілюстрація `.cx-ill` і текст у зоні `.wf-zone--state` або блоці `.cx-state`. На `add-account-error` роль має сам блок. На решті сторінок роль має зона | Помилки завантаження на `month`, `bill` і `outages` мають `ill-error-load.png`. Відмова банку на `bill-declined` має `ill-error-pay.png` | так, також `ill-error-history.png`, `ill-error-account.png`, `ill-error-photo.png`. На `reading-error` є ще фото `us-meter.jpg` |
| **Зона успіху** з `role="status"` | `reading`, `bill`, `add-account` | Прийняті показники, фото й орієнтовна сума на `reading`. Сума й дані квитанції на `bill`. Адреса, рахунок і лічильник на `add-account` | `reading-success` і `bill-success` мають `.wf-status--ok`. На `add-account-success` результат показує заголовок | так, `us-meter.jpg` на `reading`, `ill-success-pay.png` на `bill`, `ill-success-account.png` на `add-account` |
| **Порожня зона** | `month`, `reading`, `bill`, `history`, `outages` | У `.wf-zone--empty` ілюстрація `.cx-ill`, заголовок, текст і дія стоять по центру. На `reading-empty` є форма й підпис `.cx-first` з ілюстрацією під полями | порожній стан без колонки контексту | так, `ill-empty-account.png` на `month`, `ill-empty-reading.png`, `ill-empty-bill.png`, `ill-empty-history.png`, `ill-empty-outages.png` |
| **Поп-ап** `.wf-modal` | `month`, `bill` | Меню рахунків `.wf-modal--menu` має діалог біля перемикача. «Картки» і «Нова картка» мають `role="dialog"` і панель `.wf-modal__panel`. «Видалити картку?» має `role="alertdialog"` і меншу панель `.wf-modal__panel--sm` | `account-menu`, `bill-cards`, `bill-card`, `bill-cards-delete` над базовою сторінкою | так, логотипи Visa й Mastercard у списку карток |

## Разове

Ці блоки стоять лише на одному екрані. Вони не стають компонентами кіта. Екран складає їх з компонентів кіта. Власний стиль блоку — у `components/one-off.css`. Ширину частин смуги розшифровки й позицію поточного часу задає атрибут `style`.

**`month`**
- Кроки місяця `.wf-steps` мають чотири іконки на базовій сторінці. Під час завантаження видно скелети.
- Бенто `.wf-bento`: сітка плиток `.wf-tile--balance`, `--prev`, `--day`, `--night`.
- Меню рахунків `.wf-menu` (`account-menu.html`). Панель `.wf-menu--flyout` стоїть у верхньому лівому куті зони main, праворуч від перемикача, над затемненням `.wf-modal--menu`. Частини: рядок `.wf-menu__row`, адреса `.wf-menu__item` з `aria-current`, олівець `.wf-menu__edit`, «Додати рахунок».

**`reading`**
- Два шляхи `.cx-ways` (розмітка `.wf-cols--even.wf-cols--or`): «За фото» і «Вручну». Одна біла картка, шляхи стоять один під одним на всіх ширинах. Між ними горизонтальна лінія від краю до краю, «або» стоїть у розриві лінії. Поля «День» і «Ніч» стоять поруч, коли ширина колонки ≥ 520 px. Назви шляхів — без іконок і без підказок.
- Поле для фото в широкій колонці — один рядок: іконка; дія, формати і поради; кнопка. Фото вже вибрано (завантаження, помилка): у широкій колонці фото — мініатюра 16:9 ліворуч, праворуч — статус розпізнавання або порада з дією «Зробити нове фото».
- На `reading-error` блок `.cx-state` над формою показує ілюстрацію й причину помилки. На базовій сторінці над формою видно статус місяця і строк подачі. Головна кнопка — з адресою (`.wf-primary--addr`). Мета: форма з кнопкою «Подати показники» вміщається в один екран 1440×900.
- Поле для фото `.cx-drop` (reading, reading-empty): фото ще не вибрано. Усе поле — `<label>` з полем вводу файлу: ціль натискання і перетягування. Межа пунктиром кольору лампи, фон білий, іконка `tabler:photo-up` у тонованому колі, дія, «або», кнопка «Завантажити фото» в полі, формати, поради до кадру за лінією. Стани: наведення, фокус, фото над полем (`.is-over`). На телефоні текст про камеру. Після вибору фото на його місці — фото лічильника `.cx-shot`.
- Поле показника `.cx-mfield` (вітрина — [docs/field.html](docs/field.html)): `.cx-mfield__box` з іконкою зони `.cx-mfield__icon` зліва і одиницею `.cx-mfield__unit`, різниця `.cx-mfield__delta`. Скрипт `wireframes/_digits.js` групує цифри за тисячами. Помилка `aria-invalid` блокує подачу, попередження `data-warn` дозволяє її. Під час завантаження замість поля видно скелет.
- Фото лічильника `.cx-shot` використовує `us-meter.jpg`. Під час розпізнавання є клас `--scan`. Базовий вигляд — розмите фото з рамкою помилки: цифри не читаються. Прийняте фото має клас `--ok`. У лівому верхньому куті стоїть значок `.cx-shot__badge`.
- Смуга вікна подачі `.cx-window` у блоці `.cx-head-side` (усі reading*): праворуч від назви екрана, під смугою — лічильник `.cx-meter-id` (назва групи через `aria-labelledby`). На `reading-success` лічильник стоїть у блоці прийнятих показників.
- Смуга має два відрізки однієї висоти. 1–5 — тонована смуга (вікно), 6–8 — пунктирна рамка (після вікна). Сьогодні — коло кольору лампи в межах клітинки; показники прийнято — зелена галочка; день нарахування — кільце. Під кожним відрізком — підпис по центру. Текст над формою має праве поле на ширину смуги. Вузька обгортка (< 720 px) — смуга і лічильник під назвою.
- Порожній стан reading-empty: статус «чекає перших показників». Під полями стоїть підпис `.cx-first` з ілюстрацією замість «Подано…».
- Прийняті показники `.cx-accepted` (успіх).
- Таблиця розрахунку `.cx-calc` з цифрами `.wf-num` (успіх).
- Підказки до фото `.cx-drop__tips` з іконками `check` (базовий і порожній стани).

**`bill`**
- Ряд плиток `.wf-stats`.
- Смуга розшифровки `.wf-breakdown-bar`: день і ніч, `role="img"`. День — градієнт лампи, ніч — вечірній фіолетовий. Нульова сума в плитці — `.wf-stat__value--zero`, сіра.
- Панель оплати `.wf-paybar` з логотипами `.wf-paylogo`: Apple Pay, Google Pay. Ілюстрація: так.
- Список карток `.wf-cardlist`: радіо, логотип платіжної системи, кнопка-іконка «Видалити» (поп-ап «Картки»).
- Чекбокс `.wf-check` «Зберегти картку» (поп-ап «Нова картка»).
- Поля «Діє до» і «CVV» у `.wf-fields` стоять поруч на кожній ширині.
- Дата нарахування у `time` всередині абзацу (порожній стан).
- Адреса в заголовку зони `.wf-h2-meta`.

**`history`**
- Стрічка місяців `.wf-hist`: місяць `.wf-hist__month`, сітка `.wf-hist__grid`, значення `.wf-hist__value`, підпис `.wf-hist__sub`.

**`add-account`**
- Малюнок платіжки `.cx-bill` у колонці контексту. Ілюстрація: так, малюнок з CSS.

**`outages`**
- Список днів `.wf-days`: назва дня, години, мала шкала доби.

## Файли компонентів

Кожен компонент з таблиць вище має свій файл у `design-system/components/`. Файли підключає `design-system/index.css` у порядку правил старого `kit.css`: від порядку залежить каскад. Гейт `node tools/ds/check.mjs` перевіряє цю таблицю: кожен компонент має рядок, кожен файл має рядок.

| Компонент | Файл | Сторінка вітрини | Примітка |
|---|---|---|---|
| Основа | `components/base.css` | — | Іконки Tabler у рамці, посилання й тихий текст у main, файли шрифтів |
| Головна кнопка | `components/button-primary.css` | [docs/button-primary.html](docs/button-primary.html) |  |
| Вторинна кнопка | `components/button.css` | [docs/button.html](docs/button.html) |  |
| Кнопка в плитці | `components/tile-button.css` | [docs/tile-button.html](docs/tile-button.html) |  |
| Кнопка-іконка | `components/icon-button.css` | [docs/icon-button.html](docs/icon-button.html) |  |
| Велике число | `components/hero.css` | [docs/hero.html](docs/hero.html) |  |
| Шкала доби | `components/day.css` | [docs/day.html](docs/day.html) |  |
| Мітка статусу | `components/status.css` | [docs/status.html](docs/status.html) |  |
| Значок стану | `components/badge.css` | [docs/badge.html](docs/badge.html) |  |
| Ілюстрація стану | `components/zone-empty.css` | [docs/illustration.html](docs/illustration.html) |  |
| Список | `components/list.css` | [docs/list.html](docs/list.html) |  |
| Рядок завантаження | `components/loading.css` | [docs/loading.html](docs/loading.html) | Правил ще немає: лише коментар |
| Рядок контакт-центру | `components/contact.css` | [docs/contact.html](docs/contact.html) | Правил ще немає: лише коментар |
| Скелет | `components/skeleton.css` | [docs/skeleton.html](docs/skeleton.html) |  |
| Поле | `components/field.css` | [docs/field.html](docs/field.html) |  |
| Пара полів | `components/pair.css` | [docs/pair.html](docs/pair.html) |  |
| Група полів | `components/fieldset.css` | [docs/fieldset.html](docs/fieldset.html) |  |
| Рядок дій | `components/actions.css` | [docs/actions.html](docs/actions.html) |  |
| Список визначень | `components/dl.css` | [docs/dl.html](docs/dl.html) |  |
| Медіа-блок | `components/media.css` | [docs/media.html](docs/media.html) |  |
| Плитка з числом | `components/tile.css` | [docs/tile.html](docs/tile.html) |  |
| Перемикач рахунку | `components/switcher.css` | [docs/switcher.html](docs/switcher.html) |  |
| Заголовок сторінки | `components/page-head.css` | [docs/page-head.html](docs/page-head.html) |  |
| Шапка | `components/header.css` | [docs/header.html](docs/header.html) |  |
| Глобальна навігація | `components/nav.css` | [docs/nav.html](docs/nav.html) |  |
| Зона | `components/zone.css` | [docs/zone.html](docs/zone.html) |  |
| Зона помилки | `components/zone-alert.css` | [docs/zone-alert.html](docs/zone-alert.html) |  |
| Зона успіху | `components/zone-success.css` | [docs/zone-success.html](docs/zone-success.html) |  |
| Порожня зона | `components/zone-empty.css` | [docs/zone-empty.html](docs/zone-empty.html) |  |
| Поп-ап | `components/modal.css` | [docs/modal.html](docs/modal.html) | Спільний вигляд поп-апів, у `@scope` |
| Разове | `components/one-off.css` | — | Блоки з розділу «Разове» |

## Патерни

Патерн — поєднання компонентів без власного стилю. Перелік і живі приклади — [docs/patterns.html](docs/patterns.html). Порядок внеску — `CLAUDE.md`, розділ «Внесок у систему».
