/* Вітрина кіта · design-system/docs/docs.js
   1. Анатомія: номери поза живим компонентом, до частин ведуть лінії 1 px. Селектор частини стоїть у data-part пункту списку.
   2. Приклади не ведуть нікуди: посилання й форми в сценах не діють.
   3. Фундамент: комірка data-token показує значення токена з tokens.css.
   4. Стани поруч: атрибут data-force="hover|active|focus" вмикає на елементі справжнє правило кіта.
      Скрипт читає завантажений CSS і ставить копію правила одразу після нього. Тож каскад той самий, а значень стану тут немає. */
(() => {
  document.addEventListener('click', (e) => { if (e.target.closest('.stage a')) e.preventDefault(); });
  document.addEventListener('submit', (e) => { if (e.target.closest('.stage')) e.preventDefault(); });

  for (const td of document.querySelectorAll('[data-token]'))
    td.textContent = getComputedStyle(document.documentElement).getPropertyValue(td.dataset.token).trim();

  const FORCE = [
    [/:hover\b/g, '[data-force="hover"]'],
    [/:active\b/g, '[data-force="active"]'],
    [/:focus-visible\b/g, '[data-force="focus"]'],
    [/:focus-within\b/g, ':has([data-force="focus"])'],
  ];
  const force = (box) => {
    let rules;
    try { rules = box.cssRules; } catch { return; } // чужий домен (Google Fonts)
    for (let i = rules.length - 1; i >= 0; i--) {
      const r = rules[i];
      if (r.styleSheet) force(r.styleSheet);
      else if (r.selectorText) {
        const sel = FORCE.reduce((s, [a, b]) => s.replace(a, b), r.selectorText);
        if (sel !== r.selectorText) box.insertRule(`${sel} { ${r.style.cssText} }`, i + 1);
      } else if (r.cssRules) force(r);
    }
  };
  const forceAll = () => { for (const s of document.styleSheets) force(s); };
  if (document.readyState === 'complete') forceAll(); else addEventListener('load', forceAll, { once: true });

  /* Виноски анатомії. Номер стоїть поза компонентом, до частини веде лінія 1 px.
     Бік вибирає найменша ціна: довжина лінії плюс штраф за кожну чужу частину або текст на її шляху. */
  const OUT = 28, BEND = 8, GAP = 28, R = 11;
  const SIDES = ['left', 'top', 'right', 'bottom'];
  const inside = (a, b) => a.x >= b.x - 1 && a.y >= b.y - 1 && a.x + a.w <= b.x + b.w + 1 && a.y + a.h <= b.y + b.h + 1;
  const ray = (r, c, side, k) => {
    const x = r.x + r.w * k, y = r.y + r.h * k;
    if (side === 'left') return { x: r.x, y, x2: c.x, y2: y };
    if (side === 'right') return { x: r.x + r.w, y, x2: c.x + c.w, y2: y };
    if (side === 'top') return { x, y: r.y, x2: x, y2: c.y };
    return { x, y: r.y + r.h, x2: x, y2: c.y + c.h };
  };
  const hits = (l, o) => Math.max(l.x, l.x2) > o.x + 1 && Math.min(l.x, l.x2) < o.x + o.w - 1
    && Math.max(l.y, l.y2) > o.y + 1 && Math.min(l.y, l.y2) < o.y + o.h - 1;
  // rects — частини, c — межі компонента, texts — рядки тексту. Повертає для кожної частини точки лінії і центр номера
  const callouts = (rects, c, texts) => {
    const picked = rects.map((r, i) => {
      let best;
      const walls = [...rects.filter((o, j) => j !== i && !inside(r, o)), ...texts.filter((t) => !inside(t, r))];
      for (const side of SIDES) for (const k of [.5, .25, .75, .1, .9]) {
        const l = ray(r, c, side, k);
        const cost = Math.hypot(l.x2 - l.x, l.y2 - l.y) + Math.abs(k - .5) * 10 + walls.filter((o) => hits(l, o)).length * 1000;
        if (!best || cost < best.cost - .5) best = { i, side, l, cost };
      }
      return best;
    });
    for (const side of SIDES) {
      const flat = side === 'top' || side === 'bottom';
      const row = picked.filter((p) => p.side === side).sort((a, b) => (flat ? a.l.x - b.l.x : a.l.y - b.l.y));
      if (!row.length) continue;
      const want = row.map((p) => (flat ? p.l.x : p.l.y));
      const at = [...want];
      for (let n = 1; n < at.length; n++) at[n] = Math.max(at[n], at[n - 1] + GAP);
      // Номери розсуваємо в обидва боки від їхніх частин
      const shift = at.reduce((s, v, n) => s + v - want[n], 0) / at.length;
      const s = side === 'left' || side === 'top' ? -1 : 1;
      row.forEach((p, n) => {
        const v = at[n] - shift, e = flat ? p.l.y2 : p.l.x2;
        p.pin = flat ? { x: v, y: e + s * OUT } : { x: e + s * OUT, y: v };
        const bend = flat ? { x: p.l.x, y: e + s * BEND } : { x: e + s * BEND, y: p.l.y };
        const end = flat ? { x: v, y: p.pin.y - s * R } : { x: p.pin.x - s * R, y: v };
        p.line = [{ x: p.l.x, y: p.l.y }, bend, end];
      });
    }
    return picked;
  };

  for (const anat of document.querySelectorAll('.anat')) {
    const stage = anat.querySelector('.stage');
    // Шар виносок стоїть поза сценою, тому стиль кіта на нього не діє
    const layer = document.createElement('div');
    layer.className = 'callouts'; layer.setAttribute('aria-hidden', 'true');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const box = document.createElement('span');
    box.className = 'pin-box'; box.hidden = true;
    layer.append(svg, box);
    const parts = [...anat.querySelectorAll('[data-part]')].map((li, i) => {
      const pin = document.createElement('span');
      pin.className = 'pin'; pin.textContent = i + 1;
      return { li, pin, el: stage.querySelector(li.dataset.part) };
    }).filter((p) => p.el);
    for (const p of parts) {
      p.path = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      svg.append(p.path); layer.append(p.pin);
    }
    anat.append(layer);

    const local = (r) => {
      const s = layer.getBoundingClientRect();
      return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
    };
    // Рядок без фону і межі займає всю ширину. Лінія веде до його тексту, а не до порожнього краю
    const rect = (el) => {
      const own = el.getBoundingClientRect(), st = getComputedStyle(el);
      const plain = st.backgroundImage === 'none' && st.backgroundColor === 'rgba(0, 0, 0, 0)' && st.boxShadow === 'none' && st.borderStyle === 'none';
      if (plain && el.childNodes.length) {
        const range = document.createRange(); range.selectNodeContents(el);
        const r = range.getBoundingClientRect();
        if (r.width && r.height) return local(r);
      }
      return local(own);
    };
    const union = (rs) => {
      const x = Math.min(...rs.map((r) => r.x)), y = Math.min(...rs.map((r) => r.y));
      return { x, y, w: Math.max(...rs.map((r) => r.x + r.w)) - x, h: Math.max(...rs.map((r) => r.y + r.h)) - y };
    };
    const roots = (el) => [...el.children].flatMap((c) => (c.hasAttribute('data-bare') ? roots(c) : [c]));
    const textRects = () => {
      const out = [], walk = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT), range = document.createRange();
      while (walk.nextNode()) if (walk.currentNode.data.trim()) { range.selectNodeContents(walk.currentNode); out.push(...[...range.getClientRects()].map(local)); }
      return out;
    };
    const place = () => {
      const rects = parts.map((p) => rect(p.el));
      const all = [...roots(stage).map((el) => local(el.getBoundingClientRect())), ...rects].filter((r) => r.w && r.h);
      if (!all.length) return;
      for (const { i, pin, line } of callouts(rects, union(all), textRects())) {
        parts[i].pin.style.left = pin.x + 'px'; parts[i].pin.style.top = pin.y + 'px';
        parts[i].path.setAttribute('points', line.map((p) => `${p.x},${p.y}`).join(' '));
      }
    };
    const show = (p) => {
      const r = rect(p.el);
      Object.assign(box.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
      box.hidden = false; p.li.classList.add('is-on');
    };
    const hide = (p) => { box.hidden = true; p.li.classList.remove('is-on'); };
    for (const p of parts) {
      p.li.tabIndex = 0;
      for (const ev of ['mouseenter', 'focus']) p.li.addEventListener(ev, () => show(p));
      for (const ev of ['mouseleave', 'blur']) p.li.addEventListener(ev, () => hide(p));
    }
    place();
    new ResizeObserver(place).observe(stage);
    document.fonts?.ready.then(place);
    addEventListener('load', place);
  }
})();
