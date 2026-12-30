/* Ответы принадлежат обычному дневнику. Режим письма хранит только позицию
   и номер выбранной цитаты. Вопросы в материалах и здесь редактируют один текст. */
window.createWriting = function (api, trail) {
  'use strict';
  const { h, append, state, stepData, today, saveNow, textarea } = api;
  const { icon, frame } = trail;
  const dailyKeys = ['good', 'hard', 'fix', 'note'];
  function questions(n) {
    if (n === 10) return [...api.reviewQuestions, 'Что ещё хочется запомнить об этом дне?'];
    return [...window.CONTENT.steps[n - 1].questions, api.chapters[n - 1].question];
  }
  function button(cls, handler, ...kids) {
    return h('button', { type: 'button', class: cls, onclick: handler }, kids);
  }
  function read(n, date, i) {
    const data = state().steps[n] || {};
    const value = n === 10 ? (state().reviews[date] || {})[dailyKeys[i]]
      : i === window.CONTENT.steps[n - 1].questions.length ? data.takeaway : (data.answers || {})[i];
    return typeof value === 'string' ? value : '';
  }
  function progress(n) {
    const date = today();
    const data = state().steps[n];
    const page = data && data.page;
    const items = questions(n);
    const written = items.filter((_, i) => read(n, date, i).trim()).length;
    const started = page && (n !== 10 || page.date === date);
    return { written, total: items.length, label: started && page.index === items.length && written
      ? 'Моя страница' : started || written ? 'Продолжить' : 'Писать шаг' };
  }

  function postcard(n, text, date) {
    return h('figure', { class: 'postcard', 'data-chapter': n },
      trail.art(n),
      h('figcaption', null, icon('star'), 'Шаг ' + n + ' · ' + api.chapters[n - 1].name,
        date ? ' · ' + api.humanDate(date) : ''),
      h('blockquote', null, text));
  }

  function collection() {
    const cards = [];
    function add(n, index, date) {
      if (!Number.isInteger(index) || index < 0 || index >= questions(n).length) return;
      const text = read(n, date, index);
      if (text.trim()) cards.push({ n, text, date });
    }
    api.chapters.forEach((_, i) => {
      const n = i + 1, data = state().steps[n];
      if (n !== 10 && data && data.page) add(n, data.page.star);
    });
    const days = state().reviews;
    Object.keys(days).sort().reverse().forEach(date => add(10, days[date].star, date));
    if (!cards.length) return null;
    const display = h('div', { 'aria-live': 'polite' });
    const counter = h('span');
    let current = 0, start;
    function move(delta) {
      current = (current + delta + cards.length) % cards.length;
      const { n, text, date } = cards[current];
      display.replaceChildren(postcard(n, text, date));
      counter.textContent = (current + 1) + ' из ' + cards.length;
    }
    display.addEventListener('touchstart', e => { start = e.touches[0]; }, { passive: true });
    display.addEventListener('touchend', e => {
      if (!start || e.touches.length || cards.length < 2) return;
      const end = e.changedTouches[0], dx = end.clientX - start.clientX;
      if (Math.abs(dx) > Math.max(55, 2 * Math.abs(end.clientY - start.clientY))) move(dx > 0 ? -1 : 1);
    });
    return h('details', { class: 'postcards', ontoggle: e => {
      if (e.target.open) move(0);
      else display.replaceChildren();
    } },
      h('summary', null, 'Мои открытки · ' + cards.length),
      display, cards.length > 1 && h('div', { class: 'postcard-nav' },
        button('text-button', () => move(-1), icon('prev'), 'Назад'), counter,
        button('text-button', () => move(1), 'Дальше', icon('next'))));
  }

  function write(n, review) {
    const data = stepData(n);
    const date = today();
    const prompts = window.WRITING_PROMPTS[n - 1];
    const scene = window.SCENES[n - 1];
    const items = questions(n);
    const total = items.length, daily = n === 10;
    const value = i => read(n, date, i);
    const old = data.page || {};
    const resume = !daily || old.date === date;
    const valid = i => Number.isInteger(i) && i >= 0 && i < total;
    const firstEmpty = items.findIndex((_, i) => !value(i).trim());
    const star = daily ? (state().reviews[date] || {}).star : old.star;
    const page = data.page = {
      date, index: review ? total : resume && (valid(old.index) || old.index === total) ? old.index : firstEmpty === -1 ? total : firstEmpty,
      star: valid(star) && value(star).trim() ? star : null
    };
    if (review) history.replaceState(history.state, '', '#/write/' + n);
    state().writingStep = n;
    saveNow();

    const pane = h('div', { class: 'paper' });
    const stars = h('div', { class: 'sky-track', 'aria-hidden': 'true' },
      items.map(() => h('i', null, icon('spark'))));
    const label = h('span', { class: 'sky-label' });
    const guide = button('guide-open', () => showGuide(), icon('bulb'), 'С чего начать?', icon('next'));
    const shell = frame(n, 'write', pane, [h('div', { class: 'sky' }, stars, label), guide]);
    let focused = false;
    function setStar(index) {
      page.star = index;
      if (daily && state().reviews[date]) state().reviews[date].star = index;
    }
    function writeValue(i, text) {
      if (daily) {
        const review = state().reviews[date] || {};
        review[dailyKeys[i]] = text;
        api.commitReview(date, review);
      } else if (i === total - 1) api.setTakeaway(n, data, text);
      else data.answers[i] = text;
      if (text.trim() && data.status === 'todo') data.status = 'doing';
      if (i === page.star && !text.trim()) setStar(null);
    }
    function paintSky() {
      let count = 0;
      items.forEach((_, i) => {
        const on = !!value(i).trim();
        if (on) count++;
        stars.children[i].classList.toggle('lit', on);
        stars.children[i].classList.toggle('current', i === page.index);
      });
      shell.classList.toggle('has-words', count > 0);
      label.textContent = count === total ? 'Все ответы на странице' : 'Ответов ' + count + ' из ' + total;
    }
    function focusMode(on) {
      focused = on;
      document.body.classList.toggle('ink-focus', focused);
      const b = pane.querySelector('.expand-paper');
      if (b) {
        b.setAttribute('aria-pressed', String(on));
        b.textContent = '';
        append(b, [icon(on ? 'shrink' : 'expand'), on ? 'Свернуть' : 'Фокус']);
      }
    }
    function escape(e) {
      if (e.key !== 'Escape') return;
      if (focused) focusMode(false);
      else if (pane.classList.contains('choosing')) go(page.index);
    }
    document.addEventListener('keydown', escape);
    api.onExit(() => {
      document.removeEventListener('keydown', escape);
      document.body.classList.remove('ink-focus');
    });
    // Выбор меняет только открытый вопрос. В дневник попадает лишь текст из поля.
    function showGuide() {
      guide.hidden = true;
      pane.classList.remove('collected');
      pane.classList.add('choosing');
      pane.replaceChildren(
        h('div', { class: 'ink-tag' }, trail.emblem(n), api.chapters[n - 1].name),
        h('h3', { tabindex: '-1' }, scene.ask),
        h('p', { class: 'small muted' }, 'Выберите тему, чтобы открыть вопрос. Сам выбор не сохраняется.'),
        h('div', { class: 'guide-options' }, scene.choices.map(([name, hint, number]) =>
          button('guide-choice', () => go(number - 1, hint), name, icon('arrow')))),
        button('guide-close', () => go(page.index), icon('prev'), 'Вернуться к записям')
      );
      pane.querySelector('h3').focus({ preventScroll: true });
      pane.scrollIntoView({ block: 'nearest' });
    }
    function go(index, hint) {
      if (index === total) focusMode(false);
      page.index = index;
      saveNow();
      draw(hint);
      window.scrollTo(0, 0);
      pane.querySelector('h3').focus({ preventScroll: true });
    }
    function drawQuestion(i, hint) {
      const field = textarea(value(i), v => { writeValue(i, v); update(); }, {
        id: 'my-words', rows: 5, placeholder: 'Начните своими словами…', 'aria-labelledby': 'write-title'
      });
      const sections = items.map((title, j) => {
        const nav = button('question-jump', () => go(j), String(j + 1));
        nav.setAttribute('aria-label', 'Вопрос ' + (j + 1) + '. ' + title);
        if (j === i) nav.setAttribute('aria-current', 'step');
        return nav;
      });
      const prompt = prompts[i];
      const starts = h('div', { class: 'first-words' },
        prompt.slice(0, 2).map(text => button('starter', () => {
          if (field.value.length) return;
          field.focus();
          field.setRangeText(text + ' ', 0, 0, 'end');
          field.dispatchEvent(new Event('input'));
        }, icon('plus'), text + '…')));
      const sample = h('details', { class: 'sample' },
        h('summary', null, icon('bulb'), 'Пример ответа'), h('p', null, prompt[2]));
      const advance = button('ink-next', () => go(i + 1));
      const expand = button('expand-paper', () => {
        focusMode(!focused);
        if (focused) field.focus();
      });
      function update() {
        starts.hidden = !!field.value.length;
        sections.forEach((b, j) => b.classList.toggle('answered', !!value(j).trim()));
        const caption = i === total - 1 ? 'К итогам' : value(i).trim() ? 'Дальше' : 'Пропустить';
        if (advance.textContent !== caption) {
          advance.textContent = '';
          append(advance, [caption, icon('arrow')]);
        }
        paintSky();
      }
      append(pane, [
        h('div', { class: 'write-toolbar' },
          h('span', { class: 'ink-tag' }, 'Вопрос ' + (i + 1) + ' из ' + total), expand),
        h('div', { class: 'question-jumps', role: 'group', 'aria-label': 'Перейти к вопросу' }, sections),
        h('h3', { id: 'write-title', tabindex: '-1' }, items[i]),
        hint && h('p', { class: 'entry-hint' }, hint),
        h('div', { class: 'writing-pad' }, field,
          h('div', { class: 'pad-tools' }, sample,
            h('span', { class: 'local-note' }, icon('lock'), 'На устройстве'))),
        starts,
        h('div', { class: 'write-actions' },
          i > 0 ? button('ink-back', () => go(i - 1), icon('prev'), 'Назад') : null,
          button('review-shortcut', () => go(total), icon('book'), 'Моя страница'), advance)
      ]);
      focusMode(focused);
      update();
    }
    function drawPage() {
      const answered = items.map((_, i) => i).filter(i => value(i).trim());
      const mark = h('input', { type: 'checkbox', checked: data.status === 'done',
        onchange: e => {
          data.status = e.target.checked ? 'done' : 'doing';
          if (data.status === 'done') data.doneAt = today();
          else delete data.doneAt;
          saveNow();
        } });
      const practiceName = { 4: 'Разобрать ситуацию', 8: 'Составить список', 9: 'Составить план исправления' }[n];
      const practice = practiceName && h('details', {
        class: 'practice', ontoggle: () => {
          if (!practice.open || practice.childElementCount > 1) return;
          append(practice, api.practice(n, data, () => {
            if (data.status === 'todo') data.status = 'doing';
          }));
        }
      }, h('summary', null, practiceName));
      const quote = h('div', { class: 'my-quote', 'aria-live': 'polite' });
      const picks = [];
      function pin() {
        quote.hidden = !valid(page.star) || !value(page.star).trim();
        quote.replaceChildren();
        if (!quote.hidden) append(quote, postcard(n, value(page.star), daily ? date : null));
        picks.forEach(([i, b]) => b.setAttribute('aria-pressed', String(i === page.star)));
      }
      append(pane, [
        h('div', { class: 'ink-tag' }, 'Шаг ' + n + ' · ' + api.chapters[n - 1].name),
        h('h3', { tabindex: '-1' }, daily ? 'Мой день · ' + api.humanDate(date) : 'Моя страница'),
        h('p', { class: 'muted small' }, answered.length
          ? 'Нажмите звезду рядом с важной мыслью. В дневнике появится личная открытка.'
          : 'Пока здесь нет записей. Выберите любой вопрос, когда будете готовы.'),
        quote,
        items.map((title, i) => {
          const pinButton = button('pin-quote', () => {
            setStar(page.star === i ? null : i);
            pin();
            if (!quote.hidden) quote.scrollIntoView({ block: 'nearest' });
            saveNow();
          }, icon('star'));
          pinButton.setAttribute('aria-label', 'Выделить ответ ' + (i + 1));
          picks.push([i, pinButton]);
          return h('div', { class: 'my-answer' },
            button('revisit', () => go(i), h('span', null, title),
              h('strong', null, value(i).trim() ? value(i) : 'Написать ответ'), icon('pen')),
            value(i).trim() && pinButton);
        }),
        practice,
        n === 11 && h('a', { class: 'btn block', href: '#/pause' }, 'Открыть таймер паузы'),
        h('label', { class: 'check-line' }, mark, 'Отметить шаг пройденным'),
        h('div', { class: 'write-actions' },
          h('a', { class: 'ink-back', href: '#/journal' }, icon('book'), 'Дневник'),
          h('a', { class: 'ink-next', href: n < 12 ? '#/write/' + (n + 1) : '#/steps' },
            n < 12 ? 'Шаг ' + (n + 1) : 'Все шаги', icon('arrow')))
      ]);
      pin();
    }
    function draw(hint) {
      guide.hidden = page.index === total;
      pane.classList.remove('choosing');
      pane.textContent = '';
      pane.classList.toggle('collected', page.index === total);
      if (page.index === total) drawPage();
      else drawQuestion(page.index, hint);
      paintSky();
    }
    draw();
    return shell;
  }

  function shelf() {
    const links = api.chapters.map((chapter, i) => {
      const n = i + 1;
      const stats = progress(n);
      if (!stats.written) return null;
      return h('a', { class: 'shelf-book', 'data-chapter': n, href: '#/write/' + n + '/page' },
        trail.art(n), h('span', null, 'Шаг ' + n), h('strong', null, chapter.name));
    }).filter(Boolean);
    return links.length ? h('section', { class: 'my-books' },
      h('h3', null, 'Мои страницы'), h('div', { class: 'book-row' }, links)) : null;
  }
  return { write, progress, shelf, collection };
};
