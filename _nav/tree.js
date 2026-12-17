// Дерево сторінок репо — єдине джерело для навігатора.
// Нова HTML-сторінка стає вузлом тут у тому самому кроці, коли її створено.
//
// Правило дерева: верхній рівень — лише назви сторінок (без розділів-заголовків).
// Розділи сторінки — її children: кожен <h2 id> стає дочірнім вузлом,
// <h3 id> — вкладеним під свій <h2>. Назви — ті самі, що в заголовках.
// Вузол з children можна згортати; поточна сторінка розгорнута.
//
// Вузол: { title: "Назва", href: "шлях/від/кореня.html#якір", children: [...] }
// Вузол без href — гілка без своєї сторінки («Екрани», розділи груп у ній, «Дизайн-система» і «Приклади»).
// href — завжди від кореня репо, без "/" на початку.
// icon — ОБОВ'ЯЗКОВИЙ для кожного вузла верхнього рівня: ім'я іконки з ICONS у nav.js (Lucide).
// Нова сторінка верхнього рівня → додай icon тут і, якщо іконки ще нема, її SVG-розмітку в ICONS (nav.js).

window.NAV_TREE = [
  { title: "Старт", icon: "house", href: "index.html" },
  { title: "Ресерч", icon: "search", href: "research/research.html", children: [
    { title: "Звідки дані", href: "research/research.html#sources" },
    { title: "Конкуренти", href: "research/research.html#competitors" },
    { title: "Бенчмарк", href: "research/research.html#benchmark" },
    { title: "Патерни", href: "research/research.html#patterns" },
    { title: "Висновки", href: "research/research.html#conclusions", children: [
      { title: "Доресерч після персон", href: "research/research.html#doresearch" },
    ] },
    { title: "Джерела", href: "research/research.html#refs" },
  ] },
  { title: "Персони і jobs", icon: "users", href: "personas.html", children: [
    { title: "Як читати", href: "personas.html#legend" },
    { title: "Персони", href: "personas.html#personas" },
    { title: "Сценарій Наталі", href: "personas.html#scenarios" },
    { title: "Ієрархія jobs", href: "personas.html#hierarchy" },
    { title: "JTBD-матриця", href: "personas.html#matrix" },
    { title: "Висновок", href: "personas.html#conclusion" },
  ] },
  { title: "Структура (IA)", icon: "network", href: "ia.html", children: [
    { title: "Sitemap", href: "ia.html#map" },
    { title: "Flows", href: "ia.html#flows", children: [
      { title: "M · Закрити місяць", href: "ia.html#flow-m" },
      { title: "R6 · Звідки цифри", href: "ia.html#flow-r6" },
      { title: "R2 · Виправити помилку", href: "ia.html#flow-r2" },
      { title: "R7 · Чужий рахунок", href: "ia.html#flow-r7" },
    ] },
    { title: "Трасування", href: "ia.html#trace" },
  ] },
  { title: "Напрями стилю", icon: "swatches", href: "concept/directions.html", children: [
    { title: "1 · Квитанція", href: "concept/directions.html#d1" },
    { title: "2 · Вечірнє вікно", href: "concept/directions.html#d2" },
    { title: "3 · Табло", href: "concept/directions.html#d3" },
    { title: "4 · Зошит", href: "concept/directions.html#d4" },
    { title: "5 · Графіт", href: "concept/directions.html#d5" },
    { title: "6 · Пастельний дім", href: "concept/directions.html#d6" },
    { title: "Порівняння", href: "concept/directions.html#compare" },
  ] },
  { title: "Концепт", icon: "palette", href: "concept.html", children: [
    { title: "Стиль у дії", href: "concept.html#live" },
    { title: "Колір", href: "concept.html#color" },
    { title: "Шрифти і розміри", href: "concept.html#type" },
    { title: "Форма", href: "concept.html#form" },
    { title: "Фото", href: "concept.html#photo" },
    { title: "Іконки", href: "concept.html#icons" },
    { title: "Компоненти", href: "concept.html#components" },
    { title: "Правки після перенесення", href: "concept.html#after" },
    { title: "Екрани в стилі", href: "concept.html#screens" },
    { title: "Контраст", href: "concept.html#contrast" },
    { title: "Дефекти", href: "concept.html#defects" },
  ] },
  // Гілка «Екрани»: вайрфрейми продукту. Розділи — групи з sitemap.md, «Екрани».
  // Розділ групи з'являється разом із першою сторінкою цієї групи. Гілка й розділи не мають своєї сторінки (без href).
  // Вузол екрана не має children-блоків: зони екрана в дереві не показуємо. Children екрана — лише сторінки його станів.
  { title: "Екрани", icon: "monitor", children: [
    { title: "Місяць", children: [
      { title: "Подати показники", href: "wireframes/month.html", children: [
        { title: "Порожній", href: "wireframes/month-empty.html" },
        { title: "Помилка", href: "wireframes/month-error.html" },
        { title: "Завантаження", href: "wireframes/month-loading.html" },
      ] },
      { title: "Історія показників і платежів", href: "wireframes/history.html", children: [
        { title: "Порожній", href: "wireframes/history-empty.html" },
        { title: "Помилка", href: "wireframes/history-error.html" },
        { title: "Завантаження", href: "wireframes/history-loading.html" },
      ] },
    ] },
    { title: "Показники", children: [
      { title: "Подати показники", href: "wireframes/reading.html", children: [
        { title: "Порожній", href: "wireframes/reading-empty.html" },
        { title: "Помилка", href: "wireframes/reading-error.html" },
        { title: "Завантаження", href: "wireframes/reading-loading.html" },
        { title: "Успіх", href: "wireframes/reading-success.html" },
      ] },
    ] },
    { title: "Сума", children: [
      { title: "Сплатити", href: "wireframes/bill.html", children: [
        { title: "Порожній", href: "wireframes/bill-empty.html" },
        { title: "Помилка", href: "wireframes/bill-error.html" },
        { title: "Завантаження", href: "wireframes/bill-loading.html" },
        { title: "Поп-ап: картки", href: "wireframes/bill-cards.html" },
        { title: "Поп-ап: видалити картку", href: "wireframes/bill-cards-delete.html" },
        { title: "Поп-ап: нова картка", href: "wireframes/bill-card.html" },
        { title: "Проводимо платіж", href: "wireframes/bill-paying.html" },
        { title: "В обробці", href: "wireframes/bill-processing.html" },
        { title: "Не пройшов", href: "wireframes/bill-declined.html" },
        { title: "Успіх", href: "wireframes/bill-success.html" },
      ] },
    ] },
    { title: "Рахунки", children: [
      { title: "Додати рахунок", href: "wireframes/add-account.html", children: [
        { title: "Помилка", href: "wireframes/add-account-error.html" },
        { title: "Завантаження", href: "wireframes/add-account-loading.html" },
        { title: "Успіх", href: "wireframes/add-account-success.html" },
      ] },
      { title: "Меню перемикача", href: "wireframes/account-menu.html" },
    ] },
    { title: "Відключення", children: [
      { title: "Графік відключень", href: "wireframes/outages.html", children: [
        { title: "Порожній", href: "wireframes/outages-empty.html" },
        { title: "Помилка", href: "wireframes/outages-error.html" },
        { title: "Завантаження", href: "wireframes/outages-loading.html" },
      ] },
    ] },
  ] },
  { title: "Дизайн-система", icon: "component", href: "design-system/docs/index.html", children: [
    { title: "Фундамент", href: "design-system/docs/index.html#fundament", children: [
      { title: "Чому система така", href: "design-system/docs/why.html", children: [
        { title: "Коротко", href: "design-system/docs/why.html#korotko" },
        { title: "Візуальна мова", href: "design-system/docs/why.html#mova" },
        { title: "Смак дизайнера", href: "design-system/docs/why.html#smak" },
        { title: "Атрибути", href: "design-system/docs/why.html#atrybuty" },
        { title: "Чому саме «Вечірнє вікно»", href: "design-system/docs/why.html#vybir" },
        { title: "Джерела і прийоми", href: "design-system/docs/why.html#dzherela" },
        { title: "Чого ми не взяли", href: "design-system/docs/why.html#ne-vzialy" },
        { title: "Рішення дизайнера", href: "design-system/docs/why.html#rishennia" },
        { title: "Як зробити нове рішення", href: "design-system/docs/why.html#nove" },
      ] },
      { title: "Колір", href: "design-system/docs/color.html", children: [
        { title: "Фон і поверхні", href: "design-system/docs/color.html#fon" },
        { title: "Текст, іконки і лінії", href: "design-system/docs/color.html#tekst" },
        { title: "Дія", href: "design-system/docs/color.html#diia" },
        { title: "Наведення і натиск", href: "design-system/docs/color.html#stany-kolir" },
        { title: "Статуси", href: "design-system/docs/color.html#statusy" },
        { title: "Лампа і час", href: "design-system/docs/color.html#lampa" },
        { title: "Зони тарифу і відключення", href: "design-system/docs/color.html#zony" },
        { title: "Палітра", href: "design-system/docs/color.html#palitra" },
        { title: "Правила", href: "design-system/docs/color.html#pravyla-koloru" },
      ] },
      { title: "Типографіка", href: "design-system/docs/type.html", children: [
        { title: "Шрифти", href: "design-system/docs/type.html#shryfty" },
        { title: "Вага", href: "design-system/docs/type.html#vaha" },
        { title: "Шкала розмірів", href: "design-system/docs/type.html#shkala" },
        { title: "Рядок і відстань між літерами", href: "design-system/docs/type.html#riadok" },
        { title: "Правила", href: "design-system/docs/type.html#pravyla-tekstu" },
      ] },
      { title: "Відступи і розміри", href: "design-system/docs/spacing.html", children: [
        { title: "Відступи", href: "design-system/docs/spacing.html#vidstupy" },
        { title: "Елементи керування", href: "design-system/docs/spacing.html#kontroly" },
        { title: "Розміри частин", href: "design-system/docs/spacing.html#rozmiry" },
        { title: "Лінії", href: "design-system/docs/spacing.html#linii" },
        { title: "Правила", href: "design-system/docs/spacing.html#pravyla-vidstupiv" },
      ] },
      { title: "Форма, глибина і рух", href: "design-system/docs/depth.html", children: [
        { title: "Радіуси", href: "design-system/docs/depth.html#radiusy" },
        { title: "Скло і світло", href: "design-system/docs/depth.html#sklo" },
        { title: "Тіні", href: "design-system/docs/depth.html#tini" },
        { title: "Рух", href: "design-system/docs/depth.html#rukh" },
        { title: "Вимкнений елемент", href: "design-system/docs/depth.html#vymkneno" },
        { title: "Правила", href: "design-system/docs/depth.html#pravyla-hlybyny" },
      ] },
      { title: "Іконки", href: "design-system/docs/icons.html", children: [
        { title: "Набір", href: "design-system/docs/icons.html#nabir" },
        { title: "Розміри", href: "design-system/docs/icons.html#rozmiry-ikonok" },
        { title: "Правила", href: "design-system/docs/icons.html#pravyla-ikonok" },
      ] },
    ] },
    { title: "Атоми", href: "design-system/docs/index.html#atomy", children: [
      { title: "Головна кнопка", href: "design-system/docs/button-primary.html", children: [
        { title: "Анатомія", href: "design-system/docs/button-primary.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/button-primary.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/button-primary.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/button-primary.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/button-primary.html#pravylo" },
      ] },
      { title: "Вторинна кнопка", href: "design-system/docs/button.html", children: [
        { title: "Анатомія", href: "design-system/docs/button.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/button.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/button.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/button.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/button.html#pravylo" },
      ] },
      { title: "Кнопка в плитці", href: "design-system/docs/tile-button.html", children: [
        { title: "Анатомія", href: "design-system/docs/tile-button.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/tile-button.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/tile-button.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/tile-button.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/tile-button.html#pravylo" },
      ] },
      { title: "Кнопка-іконка", href: "design-system/docs/icon-button.html", children: [
        { title: "Анатомія", href: "design-system/docs/icon-button.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/icon-button.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/icon-button.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/icon-button.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/icon-button.html#pravylo" },
      ] },
      { title: "Велике число", href: "design-system/docs/hero.html", children: [
        { title: "Анатомія", href: "design-system/docs/hero.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/hero.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/hero.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/hero.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/hero.html#pravylo" },
      ] },
      { title: "Шкала доби", href: "design-system/docs/day.html", children: [
        { title: "Анатомія", href: "design-system/docs/day.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/day.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/day.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/day.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/day.html#pravylo" },
      ] },
      { title: "Мітка статусу", href: "design-system/docs/status.html", children: [
        { title: "Анатомія", href: "design-system/docs/status.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/status.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/status.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/status.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/status.html#pravylo" },
      ] },
      { title: "Значок стану", href: "design-system/docs/badge.html", children: [
        { title: "Анатомія", href: "design-system/docs/badge.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/badge.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/badge.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/badge.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/badge.html#pravylo" },
      ] },
      { title: "Ілюстрація стану", href: "design-system/docs/illustration.html", children: [
        { title: "Анатомія", href: "design-system/docs/illustration.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/illustration.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/illustration.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/illustration.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/illustration.html#pravylo" },
      ] },
      { title: "Список", href: "design-system/docs/list.html", children: [
        { title: "Анатомія", href: "design-system/docs/list.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/list.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/list.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/list.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/list.html#pravylo" },
      ] },
      { title: "Рядок завантаження", href: "design-system/docs/loading.html", children: [
        { title: "Анатомія", href: "design-system/docs/loading.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/loading.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/loading.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/loading.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/loading.html#pravylo" },
      ] },
      { title: "Рядок контакт-центру", href: "design-system/docs/contact.html", children: [
        { title: "Анатомія", href: "design-system/docs/contact.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/contact.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/contact.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/contact.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/contact.html#pravylo" },
      ] },
      { title: "Скелет", href: "design-system/docs/skeleton.html", children: [
        { title: "Анатомія", href: "design-system/docs/skeleton.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/skeleton.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/skeleton.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/skeleton.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/skeleton.html#pravylo" },
      ] },
    ] },
    { title: "Молекули", href: "design-system/docs/index.html#molekuly", children: [
      { title: "Поле", href: "design-system/docs/field.html", children: [
        { title: "Анатомія", href: "design-system/docs/field.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/field.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/field.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/field.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/field.html#pravylo" },
      ] },
      { title: "Пара полів", href: "design-system/docs/pair.html", children: [
        { title: "Анатомія", href: "design-system/docs/pair.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/pair.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/pair.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/pair.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/pair.html#pravylo" },
      ] },
      { title: "Група полів", href: "design-system/docs/fieldset.html", children: [
        { title: "Анатомія", href: "design-system/docs/fieldset.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/fieldset.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/fieldset.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/fieldset.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/fieldset.html#pravylo" },
      ] },
      { title: "Рядок дій", href: "design-system/docs/actions.html", children: [
        { title: "Анатомія", href: "design-system/docs/actions.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/actions.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/actions.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/actions.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/actions.html#pravylo" },
      ] },
      { title: "Список визначень", href: "design-system/docs/dl.html", children: [
        { title: "Анатомія", href: "design-system/docs/dl.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/dl.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/dl.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/dl.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/dl.html#pravylo" },
      ] },
      { title: "Медіа-блок", href: "design-system/docs/media.html", children: [
        { title: "Анатомія", href: "design-system/docs/media.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/media.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/media.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/media.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/media.html#pravylo" },
      ] },
      { title: "Плитка з числом", href: "design-system/docs/tile.html", children: [
        { title: "Анатомія", href: "design-system/docs/tile.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/tile.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/tile.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/tile.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/tile.html#pravylo" },
      ] },
      { title: "Перемикач рахунку", href: "design-system/docs/switcher.html", children: [
        { title: "Анатомія", href: "design-system/docs/switcher.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/switcher.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/switcher.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/switcher.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/switcher.html#pravylo" },
      ] },
      { title: "Заголовок сторінки", href: "design-system/docs/page-head.html", children: [
        { title: "Анатомія", href: "design-system/docs/page-head.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/page-head.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/page-head.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/page-head.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/page-head.html#pravylo" },
      ] },
    ] },
    { title: "Організми", href: "design-system/docs/index.html#orhanizmy", children: [
      { title: "Шапка", href: "design-system/docs/header.html", children: [
        { title: "Анатомія", href: "design-system/docs/header.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/header.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/header.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/header.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/header.html#pravylo" },
      ] },
      { title: "Глобальна навігація", href: "design-system/docs/nav.html", children: [
        { title: "Анатомія", href: "design-system/docs/nav.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/nav.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/nav.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/nav.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/nav.html#pravylo" },
      ] },
      { title: "Зона", href: "design-system/docs/zone.html", children: [
        { title: "Анатомія", href: "design-system/docs/zone.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/zone.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/zone.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/zone.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/zone.html#pravylo" },
      ] },
      { title: "Зона помилки", href: "design-system/docs/zone-alert.html", children: [
        { title: "Анатомія", href: "design-system/docs/zone-alert.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/zone-alert.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/zone-alert.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/zone-alert.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/zone-alert.html#pravylo" },
      ] },
      { title: "Зона успіху", href: "design-system/docs/zone-success.html", children: [
        { title: "Анатомія", href: "design-system/docs/zone-success.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/zone-success.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/zone-success.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/zone-success.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/zone-success.html#pravylo" },
      ] },
      { title: "Порожня зона", href: "design-system/docs/zone-empty.html", children: [
        { title: "Анатомія", href: "design-system/docs/zone-empty.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/zone-empty.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/zone-empty.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/zone-empty.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/zone-empty.html#pravylo" },
      ] },
      { title: "Поп-ап", href: "design-system/docs/modal.html", children: [
        { title: "Анатомія", href: "design-system/docs/modal.html#anatomiia" },
        { title: "Варіанти і розміри", href: "design-system/docs/modal.html#varianty" },
        { title: "Стани взаємодії", href: "design-system/docs/modal.html#stany" },
        { title: "Коли вживати", href: "design-system/docs/modal.html#koly-vzhyvaty" },
        { title: "Правило і антиправило", href: "design-system/docs/modal.html#pravylo" },
      ] },
    ] },
    // Приклади системи. Це їхній реєстр: у sitemap.md їх немає
    { title: "Приклади", children: [
      { title: "Споживання", href: "design-system/examples/system-test/usage.html" },
    ] },
    { title: "Патерни", href: "design-system/docs/patterns.html", children: [
      { title: "Наступний крок місяця", href: "design-system/docs/patterns.html#krok-misiatsia" },
      { title: "Сума і попередні показники", href: "design-system/docs/patterns.html#dani-misiatsia" },
      { title: "Сума і способи оплати", href: "design-system/docs/patterns.html#oplata" },
      { title: "Розшифровка суми", href: "design-system/docs/patterns.html#rozshyfrovka" },
      { title: "Довідка поруч з дією", href: "design-system/docs/patterns.html#dovidka" },
      { title: "Час і шкала доби", href: "design-system/docs/patterns.html#rozklad-dnia" },
      { title: "Місяць в історії", href: "design-system/docs/patterns.html#mesiats-v-istorii" },
      { title: "Результат дії", href: "design-system/docs/patterns.html#rezultat" },
      { title: "Порожній екран", href: "design-system/docs/patterns.html#porozhnii-ekran" },
      { title: "Екран завантаження", href: "design-system/docs/patterns.html#zavantazhennia" },
      { title: "Як додати патерн", href: "design-system/docs/patterns.html#nova" },
    ] },
  ] },
];
