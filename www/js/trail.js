/* Сюжетная практика использует то же хранилище, что и дневник. */
window.createTrail = function (api) {
  'use strict';
  const { h, append, saveNow, textarea, chapters, statusOf, stepData, today } = api;
  const paths = {
    pen: 'M4 20l4-1 13-13a2.8 2.8 0 0 0-4-4L4 15zM14 5l4 4M13 21h8',
    play: 'M5 5a2 2 0 0 1 3-2l12 7a2.3 2.3 0 0 1 0 4L8 21a2 2 0 0 1-3-2Z',
    expand: 'M9 4H4v5M15 4h5v5M9 20H4v-5m11 5h5v-5',
    shrink: 'M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5',
    lock: 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3',
    spark: 'M12 1C13.5 9 15 10 23 12 15 14 14 15 12 23 10 15 9 14 1 12 9 10 10 9 12 1Z',
    star: 'm12 2 3.2 6.4 7 1-5.1 5 1.2 7L12 18l-6.3 3.4 1.2-7-5.1-5 7-1Z',
    bulb: 'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM10 22h4M10 8q0-2 2-2',
    arrow: 'M4 12h16m-7-7 7 7-7 7',
    next: 'm9 6 6 6-6 6', prev: 'm15 6-6 6 6 6',
    flag: 'M5 21V4m0 1c5-5 9 4 15-1v10c-6 5-10-4-15 1',
    check: 'm5 12 4 4L19 6',
    book: 'M12 6C9 4 6 4 2 4v14q6 0 10 2 4-2 10-2V4q-6 0-10 2v14',
    moon: 'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14M17 3v6m-3-3h6',
    wind: 'M3 8h9a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3',
    heart: 'M12 21 4 13C-2 7 6 0 12 7c6-7 14 0 8 6Z',
    pause: 'M8 5v14m8-14v14',
    plus: 'M12 5v14M5 12h14',
    redo: 'M4 4v6h6M4 10a8.5 8.5 0 1 1 1.6 8'
  };
  function icon(key) {
    return h('span', { class: 'trail-icon', 'aria-hidden': 'true',
      html: '<svg viewBox="0 0 24 24"><path d="' + paths[key] + '"/></svg>' });
  }
  function emblem(n) {
    return h('span', { class: 'trail-icon emblem', 'aria-hidden': 'true',
      html: '<svg viewBox="0 0 24 24"><path d="' + window.SCENES[n - 1].glyph + '"/></svg>' });
  }
  function stamp(n) {
    if (n === 1) return h('span', { class: 'stamp first-stamp', 'aria-hidden': 'true' });
    const x = (n - 1) % 4, y = Math.floor((n - 1) / 4);
    return h('span', { class: 'stamp', 'aria-hidden': 'true',
      style: 'background-position:' + (x * 100 / 3) + '% ' + (y * 50) + '%' });
  }
  function button(cls, click, ...children) {
    return h('button', { type: 'button', class: cls, onclick: click }, children);
  }
  function replace(node, ...children) {
    node.textContent = '';
    append(node, children);
  }
  function session(n) {
    const data = api.state().steps[n];
    return data && data.trail;
  }
  function trailLink(n) { return '#/trail/' + n; }
  function art(n) {
    return h('img', { class: 'landscape', src: 'art/chapters/' + n + '.webp', alt: '', decoding: 'async' });
  }
  function scenery(n) {
    const weather = window.SCENES[n - 1].weather;
    return h('div', { class: 'scenery ' + weather, 'aria-hidden': 'true' }, art(n),
      h('div', { class: 'glints' }, Array.from({ length: n === 1 ? 36 : 14 }, (_, i) =>
        h('i', { style: 'left:' + (i * 43 % 96 + 2) + '%;bottom:' + (i * 19 % 86 + 6) +
          '%;animation-delay:-' + (i * 1.7 % 6) + 's;--cycle:' + (6 + i % 4) + 's' }))));
  }
  function frame(n, active, body, extra) {
    const c = chapters[n - 1];
    const modes = [['write', 'pen', 'Записи'], ['trail', 'play', 'История'], ['step', 'book', 'Материалы']];
    return h('div', { class: 'chapter-frame mode-' + active, 'data-chapter': n },
      h('div', { class: 'chapter-side' },
        h('header', { class: 'chapter-poster' }, scenery(n),
          h('span', { class: 'chapter-count' }, emblem(n), 'Шаг ' + n + ' из 12'),
          h('h2', null, c.name), h('p', null, c.lead), extra),
        h('nav', { class: 'mode-tabs story-header', 'aria-label': 'Разделы шага' },
          modes.map(([key, picture, label]) => h('a', {
            href: '#/' + key + '/' + n, 'aria-current': key === active ? 'page' : null,
            class: key === 'step' ? 'read-step' : ''
          }, icon(picture), label)))), body);
  }

  function home(current, count, hint, progress) {
    let n = current;
    const hero = h('section', { class: 'trail-hero', 'aria-label': 'Выбранный шаг' });
    const copy = h('div', { class: 'hero-copy', 'aria-live': 'polite' });
    const rail = h('div', { class: 'trail-rail' });
    const nodes = chapters.map((chapter, i) => {
      const id = i + 1, status = statusOf(id);
      const completed = session(id) && session(id).finished;
      const node = button('trail-stop ' + status, () => select(id, true),
        h('span', { class: 'stamp-wrap' }, stamp(id),
          completed && h('span', { class: 'stop-flag' }, icon('flag')),
          h('span', { class: 'stop-number' }, status === 'done' ? icon('check') : id)),
        h('span', { class: 'stop-name' }, chapter.name));
      node.setAttribute('aria-label', 'Шаг ' + id + '. ' + chapter.name + '. ' + api.status[status] + (completed ? '. История завершена' : ''));
      return node;
    });
    append(rail, nodes);
    function select(id, animate) {
      n = id;
      const chapter = chapters[n - 1];
      const stats = progress(n);
      const old = hero.querySelector('.scenery');
      if (old) old.remove();
      hero.setAttribute('data-chapter', n);
      document.body.dataset.scene = n;
      hero.insertBefore(scenery(n), copy);
      nodes.forEach((node, i) => node.setAttribute('aria-pressed', String(n === i + 1)));
      replace(copy,
        h('span', { class: 'chapter-count' }, emblem(n), 'Шаг ' + n + ' из 12'),
        h('h2', null, chapter.name), h('p', null, chapter.lead),
        h('div', { class: 'hero-links' },
          h('a', { class: 'write-go', href: '#/write/' + n }, icon('pen'), stats.label),
          h('a', { class: 'trail-go', href: trailLink(n) }, icon('play'), session(n) && session(n).finished ? 'Итог истории' : 'История')),
        h('a', { class: 'read-step', href: '#/step/' + n }, icon('book'), 'Материалы шага', icon('next')));
      requestAnimationFrame(() => {
        if (!rail.isConnected) return;
        const el = nodes[id - 1];
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const left = el.offsetLeft - (rail.clientWidth - el.offsetWidth) / 2;
        if (animate && !reduced && rail.scrollTo) rail.scrollTo({ left, behavior: 'smooth' });
        else rail.scrollLeft = left;
      });
    }
    function arrow(dir, label) {
      const b = button('hero-arrow', () => select((n - 1 + dir + 12) % 12 + 1, true), icon(dir > 0 ? 'next' : 'prev'));
      b.setAttribute('aria-label', label);
      return b;
    }
    append(hero, [copy, h('div', { class: 'hero-controls' }, arrow(-1, 'Предыдущий шаг'), arrow(1, 'Следующий шаг'))]);
    select(current, false);
    const stories = chapters.filter((_, i) => session(i + 1) && session(i + 1).finished).length;
    const route = h('section', { class: 'trail-section' },
      h('div', { class: 'trail-heading' }, h('h2', null, 'Мой маршрут'),
        h('span', { class: 'trail-total' }, count + ' из 12 пройдено' + (stories ? ' · Истории ' + stories + '/12' : '')),
        h('a', { href: '#/steps' }, 'Все шаги', icon('arrow'))), rail);
    const links = [
      ['moon', 'Вечерний обзор', hint, '#/journal'],
      ['wind', 'Пауза', 'Таймер для тишины и размышлений', '#/pause'],
      ['heart', 'Поддержка или давление?', 'Проверка по 10 признакам', '#/check']
    ];
    return [hero, route, h('section', { class: 'trail-section' },
      h('h2', null, 'На сегодня'),
      h('div', { class: 'daily-links' }, links.map(([symbol, title, about, href]) =>
        h('a', { href, class: 'daily-link ' + symbol }, icon(symbol),
          h('span', null, h('strong', null, title), h('small', null, about)), icon('next')))))];
  }

  // Данные могут прийти из старой или частично заполненной копии.
  function normalize(t, chapter) {
    t = t || {};
    const values = Array.isArray(t.values) ? t.values : [];
    const choice = Number.isInteger(t.choice) && chapter.choices[t.choice] ? t.choice : null;
    return {
      stage: [0, 1, 2, 3].includes(t.stage) ? t.stage : 0,
      values: (chapter.cards || []).map((card, i) => {
        const v = values[i];
        if (chapter.mode === 'sort') return Number.isInteger(v) && chapter.bins[v] ? v : null;
        if (chapter.mode === 'phrase') return Number.isInteger(v) && v > 0 && card[v] ? v : null;
        return v === true;
      }),
      active: Number.isInteger(t.active) && chapter.cards && chapter.cards[t.active] ? t.active : 0,
      choice, finished: t.stage === 3
    };
  }

  function album() {
    const pages = [];
    chapters.forEach((c, i) => {
      const n = i + 1, saved = session(n);
      if (!saved || !saved.finished) return;
      const t = normalize(saved, c);
      const note = api.state().steps[n].takeaway;
      const choice = c.choices[t.choice];
      const details = h('details', { class: 'album-page' },
        h('summary', null, stamp(n), h('span', null,
          h('span', { class: 'eyebrow' }, 'Шаг ' + n + ' · ' + c.name), c.title), icon('next')),
        h('div', { class: 'album-notes' },
          choice && h('p', null, h('strong', null, choice[0]), h('br'), choice[1]),
          c.mode === 'pack' && c.cards.map((card, j) => t.values[j] && h('p', null, card[1])),
          c.mode === 'phrase' && t.values.every(Boolean) &&
            h('p', null, c.cards.map((row, j) => row[t.values[j]]).join(' ')),
          typeof note === 'string' && note.trim() && h('div', { class: 'echo' },
            h('strong', null, 'Беру с собой'), h('p', null, note)),
          h('div', { class: 'step-links' },
            h('a', { href: trailLink(n) }, 'Итог истории', icon('arrow')),
            h('a', { href: '#/step/' + n }, 'Мои записи'))));
      pages.push(details);
    });
    if (!pages.length) return null;
    return h('section', { class: 'album' },
      h('h3', null, 'Альбом историй · ' + pages.length + ' из 12'), pages);
  }

  function play(n) {
    const c = chapters[n - 1], data = stepData(n);
    const t = data.trail = normalize(data.trail, c);
    if (typeof data.takeaway !== 'string') data.takeaway = '';
    if (data.status === 'todo' && !t.finished) data.status = 'doing';
    delete api.state().writingStep;
    api.state().trailStep = n;
    saveNow();
    const sheet = h('div', { class: 'story-sheet' });
    const labels = ['Сцена', 'Выбор', 'Для себя'];
    const meter = h('div', { class: 'story-meter' });
    const shell = h('section', { class: 'story' },
      meter, sheet,
      h('a', { href: '#/', class: 'story-pause' }, icon('pause'), 'Пауза и выход'));
    let interval;
    function cleanup() { clearInterval(interval); }
    api.onExit(cleanup);
    function persist() {
      if (data.status === 'todo' && !t.finished) data.status = 'doing';
      saveNow();
    }
    function reveal(node) {
      // Не сдвигаем сцену, если ответ уже помещается над нижней навигацией.
      if (node.textContent) node.scrollIntoView({ block: 'nearest' });
    }
    function go(stage) {
      cleanup();
      t.stage = stage;
      persist();
      draw();
      window.scrollTo(0, 0);
      sheet.querySelector('h3').focus({ preventScroll: true });
    }
    function heading(title) { return h('h3', { tabindex: '-1' }, title); }
    function footer(back, next, label) {
      return h('div', { class: 'story-actions' },
        back ? button('text-button', back, icon('prev'), 'Назад') : null,
        button('btn primary', next, label, icon('arrow')));
    }
    function scene() {
      const area = h('div', { class: 'activity ' + c.mode });
      const response = h('div', { class: 'story-feedback', 'aria-live': 'polite' });
      const next = footer(null, () => go(1), 'К выбору');
      const skip = button('text-button', () => go(1), 'Пропустить');
      next.insertBefore(skip, next.firstChild);
      function ready(yes) {
        next.querySelector('.primary').disabled = !yes;
        skip.hidden = yes;
      }
      const earlier = c.echo && session(c.echo.from);
      const echo = earlier && earlier.finished ? c.echo.lines[earlier.choice] : '';
      append(sheet, [
        h('div', { class: 'story-start' },
          h('div', null, h('div', { class: 'eyebrow' }, 'История Леры'), heading(c.title), h('p', null, echo ? echo + ' ' + c.scene : c.scene))),
        h('p', { class: 'story-task' }, c.task), area, response, next
      ]);
      if (c.mode === 'search') return search(area, response, ready);
      if (c.mode === 'sort') return sortDeck(area, response, ready);
      if (c.mode === 'still') {
        silence(area, ready);
        return;
      }
      const buttons = [];
      function update() {
        buttons.forEach(({ b, i, v }) => b.setAttribute('aria-pressed', String(t.values[i] === v)));
        const picked = c.cards.filter((card, i) => t.values[i]);
        const card = picked[0];
        if (c.mode === 'pack') {
          replace(response, ...picked.map(item => h('p', null, icon('check'), item[1])));
        } else if (c.mode === 'phrase') {
          response.textContent = c.cards.map((row, i) => row[t.values[i]] || '…').join(' ');
        } else if (card && c.mode === 'talk') {
          replace(response, h('strong', null, card[1]), h('p', null, card[2]));
        } else if (card && c.mode === 'experiment') {
          replace(response, h('p', null, card[1]), h('p', null, icon('arrow'), card[2]));
        }
        ready(c.mode === 'phrase' ? t.values.every(v => v !== null)
          : c.mode === 'discover' ? picked.length === c.cards.length : !!picked.length);
      }
      function option(i, v, label, cb) {
        const b = button('story-option', () => {
          if (c.mode === 'talk' || c.mode === 'experiment') t.values.fill(false);
          t.values[i] = v === true ? !t.values[i] : v;
          if (cb) cb();
          persist();
          update();
          reveal(cb ? b : response);
        }, label);
        buttons.push({ b, i, v });
        return b;
      }
      c.cards.forEach((card, i) => {
        if (c.mode === 'phrase') {
          append(area, h('fieldset', null, h('legend', null, card[0]),
            card.slice(1).map((label, v) => option(i, v + 1, label))));
        } else if (c.mode === 'discover') {
          const detail = h('span', { class: 'card-detail', hidden: !t.values[i] }, card[2]);
          const b = option(i, true, [h('span', { class: 'clue-time' }, card[0]),
            h('strong', null, card[1]), icon('next'), detail], () => { detail.hidden = !t.values[i]; });
          append(area, b);
        } else {
          append(area, option(i, true, card[0]));
        }
      });
      update();
    }
    function search(area, response, ready) {
      const room = h('div', { class: 'entry-room' },
        h('img', { src: 'art/entry.webp', alt: 'На столе лежат билет, телефон и будильник.' }));
      const row = h('div', { class: 'clue-row' });
      function show(i) {
        t.active = i;
        t.values[i] = true;
        persist();
        paint();
        reveal(response);
      }
      const pins = c.cards.map((card, i) => {
        const pin = button('pin', () => show(i));
        pin.setAttribute('aria-label', card[1]);
        append(room, pin);
        return pin;
      });
      const times = c.cards.map((card, i) => {
        const time = button('clue-time', () => show(i));
        append(row, time);
        return time;
      });
      function paint() {
        pins.forEach((pin, i) => {
          replace(pin, icon(t.values[i] ? 'check' : 'plus'));
          pin.setAttribute('aria-pressed', String(t.values[i]));
          times[i].textContent = t.values[i] ? c.cards[i][0] : '···';
          times[i].setAttribute('aria-label', c.cards[i][1] + (t.values[i] ? ' · ' + c.cards[i][0] : ' · открыть'));
          times[i].setAttribute('aria-pressed', String(t.values[i] && t.active === i));
        });
        if (t.values[t.active]) {
          const card = c.cards[t.active];
          replace(response, h('strong', null, card[0] + ' · ' + card[1]), h('p', null, card[2]));
        }
        ready(t.values.every(Boolean));
      }
      append(area, [room, row]);
      paint();
    }
    function sortDeck(area, response, ready) {
      const deck = h('div', { class: 'deck-tabs' });
      const front = h('div', { class: 'deck-card', 'aria-live': 'polite' });
      const actions = h('div', { class: 'deck-bins' });
      const forward = button('text-button', () => select(t.values.indexOf(null)), 'Следующая карточка', icon('arrow'));
      function select(i) {
        t.active = i;
        persist();
        paint();
      }
      const tabs = c.cards.map((card, i) => button('deck-tab', () => select(i)));
      const bins = c.bins.map((label, i) => button('story-option', () => {
        t.values[t.active] = i;
        persist();
        paint();
        reveal(response);
      }, label));
      append(deck, tabs);
      append(actions, bins);
      append(area, [deck, front, actions]);
      sheet.insertBefore(forward, response.nextSibling);
      function paint() {
        const card = c.cards[t.active], v = t.values[t.active];
        tabs.forEach((tab, i) => {
          tab.setAttribute('aria-pressed', String(i === t.active));
          replace(tab, 'Карточка ' + (i + 1));
          if (t.values[i] !== null) append(tab, icon('check'));
        });
        replace(front, h('strong', null, card[0]));
        bins.forEach((b, i) => b.setAttribute('aria-pressed', String(i === v)));
        response.textContent = v === null ? '' : (v === card[1] ? '' : 'Другой взгляд — «' + c.bins[card[1]] + '». ') + card[2];
        forward.hidden = v === null || !t.values.includes(null);
        ready(!t.values.includes(null));
      }
      paint();
    }
    function silence(area, ready) {
      let end = 0;
      const clock = h('span', { class: 'quiet-clock', role: 'timer' }, '0:20');
      const control = button('btn', toggle, 'Начать паузу');
      append(area, [h('div', { class: 'quiet-sky' }, stamp(n), clock), control]);
      ready(false);
      function stop() {
        cleanup();
        end = 0;
        area.classList.remove('running');
        control.textContent = 'Повторить';
        ready(true);
      }
      function tick() {
        const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
        clock.textContent = '0:' + String(left).padStart(2, '0');
        if (!left) stop();
      }
      function toggle() {
        if (end) return stop();
        end = Date.now() + 20000;
        control.textContent = 'Закончить паузу';
        area.classList.add('running');
        ready(true);
        tick();
        interval = setInterval(tick, 250);
      }
    }
    function fork() {
      const result = h('div', { class: 'story-feedback', 'aria-live': 'polite' });
      const next = footer(() => go(0), () => go(2), 'Дальше');
      const options = c.choices.map(([label], i) => button('story-option', () => {
        t.choice = i;
        persist();
        update();
        reveal(result);
      }, label));
      function update() {
        options.forEach((b, i) => b.setAttribute('aria-pressed', String(t.choice === i)));
        result.textContent = t.choice === null ? '' : c.choices[t.choice][1];
        next.querySelector('.primary').disabled = t.choice === null;
      }
      const line = c.mode === 'phrase' && t.values.every(Boolean)
        ? c.cards.map((row, i) => row[t.values[i]]).join(' ')
        : c.mode === 'talk' && t.values.includes(true) ? c.cards[t.values.indexOf(true)][2] : null;
      append(sheet, [
        h('div', { class: 'eyebrow' }, c.title), line && h('p', { class: 'echo' }, line),
        heading(c.fork), h('div', { class: 'activity fork' }, options), result,
        h('p', { class: 'small muted' }, 'Можно сравнить варианты и изменить выбор.'),
        next, button('text-button skip-choice', () => { t.choice = null; go(2); }, 'Пропустить выбор')
      ]);
      update();
    }
    function reflection() {
      const mark = h('input', { type: 'checkbox' });
      function finish() {
        if (mark.checked) {
          data.status = 'done';
          data.doneAt = today();
        }
        t.finished = true;
        go(3);
      }
      append(sheet, [
        h('div', { class: 'eyebrow' }, 'Беру с собой'),
        heading(c.question),
        h('p', { class: 'muted small' }, 'Ответ по желанию. Он останется в записях этого шага на устройстве.'),
        textarea(data.takeaway, v => api.setTakeaway(n, data, v),
          { placeholder: 'Моя мысль…', 'aria-label': c.question, rows: 4 }),
        data.status === 'done' ? null : h('label', { class: 'check-line' }, mark,
          h('span', null, 'Отметить шаг ' + n + ' пройденным',
            h('small', null, 'Можно закончить историю и оставить шаг в работе.'))),
        footer(() => go(1), finish, 'Завершить историю')
      ]);
    }
    function end() {
      const link = { 10: ['#/journal', 'Вечерний обзор'], 11: ['#/pause', 'Таймер паузы'] }[n];
      const next = n === 12 ? '#/steps' : trailLink(n + 1);
      append(sheet, [h('div', { class: 'story-end' },
        stamp(n), h('div', { class: 'eyebrow' }, 'История завершена · ' + api.status[data.status]),
        heading(c.title), c.choices[t.choice] && h('p', null, c.choices[t.choice][1]),
        data.takeaway.trim() && h('div', { class: 'echo' }, h('strong', null, 'Беру с собой'), h('p', null, data.takeaway)),
        h('div', { class: 'story-actions' },
          h('a', { class: 'btn', href: link ? link[0] : '#/step/' + n }, link ? link[1] : 'Материалы шага'),
          h('a', { class: 'btn primary', href: next }, n === 12 ? 'Все шаги' : 'Шаг ' + (n + 1) + ' · ' + chapters[n].name, icon('arrow'))),
        h('a', { class: 'story-pause', href: '#/write/' + n }, icon('pen'), 'Писать шаг'),
        h('a', { class: 'story-pause', href: '#/journal/album' }, icon('book'), 'Альбом историй'),
        button('text-button', () => {
          Object.assign(t, normalize(null, c));
          go(0);
        }, icon('redo'), 'Пройти историю заново'))]);
    }
    function draw() {
      const exit = shell.querySelector('.story-pause');
      replace(exit, icon(t.finished ? 'prev' : 'pause'), t.finished ? 'На главную' : 'Пауза и выход');
      replace(meter, ...labels.map((label, i) => h('span', {
        class: i <= t.stage ? 'reached' : '', 'aria-current': i === t.stage ? 'step' : null
      }, label)));
      replace(sheet);
      [scene, fork, reflection, end][t.stage]();
    }
    draw();
    return frame(n, 'trail', shell);
  }

  return { home, play, album, icon, frame, art, emblem };
};
