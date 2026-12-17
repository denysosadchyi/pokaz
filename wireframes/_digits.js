/* Поле показника .cx-mfield: лише цифри, пробіл між тисячами («12 480»),
   порівняння з попередніми показниками (data-prev) і середнім за місяць (data-avg).
   Тексти — ключі microcopy.md: reading.meter.delta, reading.meter.lessError,
   reading.meter.requiredError, reading.meter.jumpWarning. */
(() => {
  const NBSP = ' ';
  const T = {
    delta: (kwh) => `+${kwh} кВт·год за місяць`,
    lessError: 'Менше за попередні. Перевірте цифри.',
    requiredError: 'Введіть цифри з лічильника.',
    jumpWarning: 'Схоже на зайву цифру. Перевірте.',
  };
  const group = (d) => d.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);

  document.querySelectorAll('input[data-digits]').forEach((input) => {
    const max = Number(input.dataset.digits) || 6;
    const field = input.closest('.cx-mfield');
    let out = field && field.querySelector('.cx-mfield__delta');
    const prev = input.dataset.prev ? Number(input.dataset.prev) : null;
    const avg = input.dataset.avg ? Number(input.dataset.avg) : null;
    input.maxLength = max + Math.floor((max - 1) / 3);
    input.pattern = '[0-9  ]*';

    // Клік по білому полю (по одиниці теж) ставить курсор у поле
    const box = input.closest('.cx-mfield__box');
    if (box) box.addEventListener('mousedown', (e) => { if (e.target !== input) { e.preventDefault(); input.focus(); } });

    // Літери і знаки не потрапляють у поле взагалі
    input.addEventListener('beforeinput', (e) => {
      if (e.data && /[^\d\s]/.test(e.data)) e.preventDefault();
    });

    // Порожнє поле: перевіряємо лише під час подачі. На формі перших показників підпису під полем немає, тому створюємо його
    const requireDigits = () => {
      if (!field || /\d/.test(input.value)) return;
      if (!out) {
        const small = document.createElement('small');
        small.id = `${input.id}-error`;
        small.className = 'wf-muted';
        out = document.createElement('span');
        out.className = 'cx-mfield__delta';
        small.append(out);
        field.append(small);
        input.setAttribute('aria-describedby', small.id);
      }
      field.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-invalid', 'true');
      out.textContent = T.requiredError;
    };

    // Поки людина вводить цифри (їх менше, ніж у попередніх), помилку не показуємо. Після виходу з поля — показуємо
    const check = (digits, done) => {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('data-warn');
      input.removeAttribute('aria-invalid');
      if (!out) return;
      out.textContent = '';
      if (!digits || prev === null) return;
      const value = Number(digits);
      if (value < prev && !done && digits.length < String(prev).length) return;
      if (value < prev) {
        field.setAttribute('aria-invalid', 'true');
        input.setAttribute('aria-invalid', 'true');
        out.textContent = T.lessError;
        return;
      }
      const diff = value - prev;
      if (avg && diff > avg * 3) {
        field.setAttribute('data-warn', '');
        out.textContent = T.jumpWarning;
        return;
      }
      out.textContent = T.delta(group(String(diff)));
    };

    input.addEventListener('input', () => {
      const caret = input.selectionStart ?? input.value.length;
      const before = input.value.slice(0, caret).replace(/\D/g, '').length;
      const digits = input.value.replace(/\D/g, '').slice(0, max);
      input.value = group(digits);
      let pos = 0;
      for (let seen = 0; pos < input.value.length && seen < before; pos++) {
        if (/\d/.test(input.value[pos])) seen++;
      }
      input.setSelectionRange(pos, pos);
      check(digits, false);
    });
    input.addEventListener('blur', () => {
      if (input.value) check(input.value.replace(/\D/g, ''), true);
    });

    input.addEventListener('digits:check', () => {
      check(input.value.replace(/\D/g, ''), true);
      requireDigits();
    });

    if (input.value) check(input.value.replace(/\D/g, ''), true);
  });

  // Порожні показники і показники, менші за попередні, не подаємо: фокус іде в перше поле з помилкою (flows.md).
  // Стрибок (data-warn) — лише попередження, він подачу не зупиняє
  document.querySelectorAll('a.cx-submit[href="reading-success.html"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const inputs = [...document.querySelectorAll('input[data-digits]')];
      inputs.forEach((input) => input.dispatchEvent(new Event('digits:check')));
      const wrong = inputs.find((input) => input.getAttribute('aria-invalid') === 'true');
      if (!wrong) return;
      e.preventDefault();
      wrong.focus();
    });
  });
})();
