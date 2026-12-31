import {paint,moving,impact,mapCamera,detailButton} from "./world.js";
import {desktop, settings,prefs} from "./platform.js";
import {
  wordsOf, requestDraft, changeRequest, canLeaveRequest, leaveRequest, requestText,
  advance, answerLater, choose, deleteEntry, fill, freshGame, GAME_KEY, depthOf, isLocked, itemsOf, leaveJournal, linesOf, loadGame, markDone, picked, scaledSkills,
  progressOf, restartChapter, saveEntry, saveGame, setDraft, stage, validateChapter, validateVocab,
  levelOf, recordFight, conversationState, validateConversation, loopsState, validateLoops, windowsState, validateWindows,
  assignSteering, canLeaveSteering, leaveSteering, steeringOf,
  assignHabitCell, canLeaveHabitMap, habitMapOf, leaveHabitMap,
} from './engine.js';
import { canUse, playTurn, restoreBattle, skillsOf, startBattle, validateFight } from './battle.js';
import { createSound } from './sound.js';

import {openReels} from './reels.js';
import {morning, replies} from './data/reels.js';
let details={};
const root = document.querySelector('#game');
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register(new URL('../sw.js', import.meta.url)).catch(() => {});
}
const h = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const json = async path => {
  const response = await fetch(new URL(path, import.meta.url), { cache: 'no-cache' });
  if (!response.ok) throw new Error('Не удалось загрузить ' + path);
  return response.json();
};

let game = loadGame(), index = { chapters: [] }, vocab = { variants: [] }, chapters = new Map(), fights = new Map(), trials = new Map(), skills = [], items = [];
let battle = null;
const MAP_VIEW_KEY = '12shagov-game-map-view';
let mapView = 'map';
try { if (localStorage.getItem(MAP_VIEW_KEY) === 'tiles') mapView = 'tiles'; } catch { /* Storage can be unavailable. */ }
const failedMaps = new Set();
const failedArt = new Set();
let yard;
const sound = createSound();
let soundMap = {};
let view = { name: 'menu' }, journalIndex = null, draftTimer, storageOk = true;

function persist() { storageOk = saveGame(game); }
function chapterOf(id) { return chapters.get(id); }
function questionOf(id) {
  for (const chapter of chapters.values()) {
    const question = chapter.questions.find(q => q.id === id);
    if (question) return { question, chapter };
  }
  return null;
}
const say = template => h(fill(template, vocab, game.variant));
const date = iso => { try { return new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }); } catch { return ''; } };

function go(next) {
  flushDraft();
  view = next; journalIndex = null;
  render();
  window.scrollTo(0, 0);
  const section = next.section && root.querySelector('[data-step-section="' + CSS.escape(String(next.section)) + '"]');
  if (section) {
    window.scrollTo(0, section.getBoundingClientRect().top + scrollY - (root.querySelector('.g-top')?.offsetHeight || 0));
    const heading = section.querySelector('h2');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });
  } else root.querySelector('h1, h2')?.focus({ preventScroll: true });
}

/* ---------- Экраны ---------- */

function episodeCard(item) {
  const chapter = chapterOf(item.id), saved = game.chapters[item.id], tag = 'Шаг ' + h(item.step);
  if (!chapter) return '<div class="g-card g-card-off"><span class="g-step">' + tag + '</span><strong>' + h(item.title) + '</strong><small>Глава не загрузилась. Проверьте файл ' + h(item.file) + '.</small></div>';
  if (isLocked(item, game)) return '<div class="g-card g-card-off"><span class="g-step">' + tag + ' · закрыто</span><strong>' + h(item.title) + '</strong><small>' + h(lockedText(item)) + '</small></div>';
  const started = saved && (saved.scene !== chapter.start || saved.line > 0 || Object.keys(saved.choices || {}).length > 0) && chapter.scenes[saved.scene]?.type !== 'ending';
  return '<article class="g-card' + (item.final ? ' g-card-final' : '') + '"><span class="g-step">' + h(item.minutes) + (saved?.done ? ' · пройдено' : '') + '</span><strong>' + h(item.title) + '</strong><small>' + h(item.teaser) + '</small>' +
    '<div class="g-row"><button class="g-btn ' + (saved?.done && !started ? 'g-secondary' : 'g-primary') + '" data-act="' + (!started && saved?.done ? 'restart' : 'play') + '" data-id="' + h(item.id) + '">' + (started ? 'Продолжить' : saved?.done ? 'Пройти ещё раз' : 'Начать') + '</button>' +
    (started ? '<button class="g-btn g-quiet" data-act="restart" data-id="' + h(item.id) + '">Сначала</button>' : '') + '</div></article>';
}

function trialCard(item) {
  const trial = trials.get(item.id), done = game.chapters[item.id]?.done;
  if (!trial) return '<div class="g-card g-card-off"><span class="g-step">Испытание</span><strong>' + h(item.title) + '</strong><small>Испытание не загрузилось. Проверьте файл ' + h(item.file) + '.</small></div>';
  if (isLocked(item, game)) return '<div class="g-card g-card-off"><span class="g-step">Испытание · закрыто</span><strong>' + h(item.title) + '</strong><small>' + h(lockedText(item)) + '</small></div>';
  return '<article class="g-card g-card-final"><span class="g-step">Испытание · ' + h(item.minutes) + (done ? ' · пройдено' : '') + '</span><strong>' + h(item.title) + '</strong><small>' + h(item.teaser) + '</small>' +
    '<div class="g-row"><button class="g-btn ' + (done ? 'g-secondary' : 'g-primary') + '" data-act="trial" data-id="' + h(item.id) + '">' + (done ? 'Пройти ещё раз' : 'Начать') + '</button></div></article>';
}

// Плитка места на карте второго шага.
function placeTile(item) {
  const chapter = chapterOf(item.id), saved = game.chapters[item.id], support = items.find(i => i.when === item.id);
  if (!chapter) return '<div class="g-tile is-off"><strong>' + h(item.title) + '</strong><small>Не загрузилось</small></div>';
  const started = saved && (saved.scene !== chapter.start || saved.line > 0 || Object.keys(saved.choices || {}).length > 0) && chapter.scenes[saved.scene]?.type !== 'ending';
  return '<button class="g-tile' + (saved?.done ? ' is-done' : '') + '" data-act="' + (!started && saved?.done ? 'restart' : 'play') + '" data-id="' + h(item.id) + '"><span class="g-tile-mark" aria-hidden="true">' + (saved?.done ? '✦' : '○') + '</span><strong>' + h(item.title) + '</strong>' +
    '<small>' + h(saved?.done && support ? 'Опора: ' + support.name : started ? 'Продолжить' : item.teaser) + '</small></button>';
}

// Optional map metadata only describes presentation; chapters still own progress and actions.
function mapConfig(step, places) {
  const map = step.map;
  if (!map || typeof map.art !== 'string' || !/^art\/[a-z0-9/_-]+\.(webp|png|svg)$/.test(map.art) || !Array.isArray(map.places)) return null;
  if (map.places.length !== places.length || new Set(map.places.map(p => p?.id)).size !== places.length) return null;
  return places.every(item => map.places.some(p => p && p.id === item.id && Number.isFinite(p.x) && Number.isFinite(p.y) && p.x >= 22 && p.x <= 78 && p.y >= 10 && p.y <= 90)) ? map : null;
}
function courtyard(step, places) {
  const map = mapConfig(step, places), available = map && !failedMaps.has(step.id), on = available && mapView === 'map';
  const toggle = '<div class="g-map-switch" role="group" aria-label="Вид мест"><button class="g-btn g-secondary" data-act="map-view" data-id="map" aria-pressed="' + !!on + '"' + (available ? '' : ' disabled') + '>Карта</button><button class="g-btn g-secondary" data-act="map-view" data-id="tiles" aria-pressed="' + !on + '">Плитки</button></div>';
  if (!on) return toggle + '<div class="g-map">' + places.map(placeTile).join('') + '</div>';
  return toggle + '<div class="g-courtyard"><img class="g-map-art" data-step="' + step.id + '" src="' + h(map.art) + '" alt="' + h(map.alt || '') + '">' + places.map(item => {
    const p = map.places.find(p => p.id === item.id), chapter = chapterOf(item.id), saved = game.chapters[item.id];
    const started = saved && chapter && (saved.scene !== chapter.start || saved.line > 0 || Object.keys(saved.choices || {}).length > 0) && chapter.scenes[saved.scene]?.type !== 'ending';
    const support = items.find(i => i.when === item.id);
    const status = saved?.done ? (support ? support.name : 'Пройдено') : started ? 'Продолжить' : 'Открыть';
    return '<button class="g-map-node g-tile' + (saved?.done ? ' is-done' : '') + (started ? ' is-started' : '') + '" style="--map-x:' + p.x + '%;--map-y:' + p.y + '%" data-act="' + (!started && saved?.done ? 'restart' : 'play') + '" data-id="' + h(item.id) + '"' + (chapter ? '' : ' disabled') + '><strong><span aria-hidden="true">' + (saved?.done ? '✦ ' : '○ ') + '</span>' + h(item.title) + '</strong><small>' + (chapter ? status : 'Не загрузилось') + '</small></button>';
  }).join('') + '</div>';
}

// Приёмы боя с учётом тетради четвёртого шага: чем глубже страница, тем сильнее приём.
const fightSkills = () => scaledSkills(skills, index, game);

// Тетрадь четвёртого шага: страницы с тремя слоями глубины, шкала груза и финал.
function notebookSection(step, head, fresh) {
  const list = index.chapters.filter(item => item.step === step.id), layers = list.filter(item => item.page), finals = list.filter(item => !item.page);
  const have = picked(game), left = layers.filter(item => !have.has(item.id)).length, depths = step.depths || ['Слой 1', 'Слой 2', 'Слой 3'];
  const pages = (step.pages || []).map(page => {
    const own = layers.filter(item => item.page === page.id).sort((a, b) => a.depth - b.depth), depth = own.filter(item => have.has(item.id)).length;
    const next = own[depth], skill = skills.find(s => s.id === page.skill), saved = next && game.chapters[next.id], chapter = next && chapterOf(next.id);
    const started = saved && chapter && (saved.scene !== chapter.start || saved.line > 0);
    return '<article class="g-card g-page' + (depth === own.length ? ' is-full' : '') + '"><div class="g-page-head"><strong>' + h(page.title) + '</strong>' +
      '<span class="g-depth" role="img" aria-label="Пройдено слоёв: ' + depth + ' из ' + own.length + '">' + own.map((item, i) => '<i' + (i < depth ? ' class="is-on"' : '') + '></i>').join('') + '</span></div>' +
      '<small>' + h(next ? next.teaser : 'Страница дописана до дна.') + (page.note && !depth ? ' ' + h(page.note) : '') + '</small>' +
      (skill ? '<small class="g-page-skill">Приём «' + h(skill.name) + '»: ' + (depth ? 'сила ' + depth + ' из ' + own.length : 'ещё не получен') + '</small>' : '') +
      '<div class="g-row">' + (next
        ? '<button class="g-btn ' + (depth ? 'g-secondary' : 'g-primary') + '" data-act="play" data-id="' + h(next.id) + '">' + (started ? 'Продолжить' : h(depths[depth] || 'Дальше')) + '</button>'
        : '<button class="g-btn g-quiet" data-act="restart" data-id="' + h(own.at(-1).id) + '">Перечитать последний слой</button>') + '</div></article>';
  }).join('');
  return '<section class="g-section g-section-notebook">' + head + fresh + '<p class="g-lead g-section-lead">' + h(step.lead || '') + '</p>' +
    '<div class="g-load" role="img" aria-label="Груз: осталось ' + left + ' из ' + layers.length + '"><div class="g-load-top"><strong>Груз</strong><span>' + (left ? 'осталось ' + left + ' из ' + layers.length : 'снят весь') + '</span></div>' +
    '<div class="g-load-row">' + layers.map((item, i) => '<i' + (i < left ? ' class="is-on"' : '') + '></i>').join('') + '</div></div>' +
    '<div class="g-list">' + pages + finals.map(item => {
      if (item.type === 'fight' && isLocked(item, game) && item.needs) {
        const got = item.needs.of.filter(id => have.has(id)).length;
        return '<div class="g-card g-card-off"><span class="g-step">Бой · закрыто</span><strong>' + h(item.title) + '</strong><small>Чтобы выйти против него, загляни на каждую страницу. Открыто страниц: ' + got + ' из ' + item.needs.count + '.</small></div>';
      }
      return item.type === 'fight' ? fightCard(item) : episodeCard(item);
    }).join('') + '</div></section>';
}

// The conversation table keeps boundaries and softened readings as full decisions.
function conversationSection(step, head, fresh) {
  const list = index.chapters.filter(item => item.step === step.id);
  if (validateConversation(step, index).length) return '<section class="g-section">' + head + '<div class="g-list">' + list.map(episodeCard).join('') + '</div></section>';
  const state = conversationState(step, index, game), labels = step.labels;
  const intro = list.find(item => item.id === step.intro), finale = list.find(item => item.id === step.finale);
  const arrived = picked(game).has(step.intro);
  const table = step.cover && /^art\/[a-z0-9-]+\.webp$/.test(step.cover) ? '<div class="g-talk-table" aria-hidden="true"><img src="' + h(step.cover) + '" alt=""></div>' : '';
  const secret = '<div class="g-load g-secret" role="img" aria-label="' + h(labels.secret) + ': ' + state.secret + ' / ' + state.pages.length + '"><div class="g-load-top"><strong>' + h(labels.secret) + '</strong><span>' + state.secret + ' / ' + state.pages.length + '</span></div><div class="g-load-row" style="grid-template-columns:repeat(' + state.pages.length + ',1fr)">' + state.pages.map((p, i) => '<i' + (i < state.secret ? ' class="is-on"' : '') + '></i>').join('') + '</div></div><p class="g-note">' + h(labels.secretHint) + '</p>';
  const pages = state.pages.map(page => {
    const chapter = chapterOf(page.chapter), saved = game.chapters[page.chapter];
    const started = saved && chapter && chapter.scenes[saved.scene] && chapter.scenes[saved.scene].type !== 'ending' && (saved.scene !== chapter.start || saved.line > 0 || Object.keys(saved.choices || {}).length);
    return '<article class="g-card g-talk-page" data-page="' + h(page.id) + '" data-mode="' + h(page.mode || '') + '">' +
      (page.marked ? '<span class="g-talk-mark">' + h(labels.suggested) + '</span>' : '') +
      '<strong>' + h(page.title) + '</strong><small>' + h(labels.depth) + ': ' + page.depth + '</small>' +
      '<p class="g-talk-status">' + h(labels[page.mode || 'pending']) + '</p><div class="g-row"><button class="g-btn g-secondary" data-act="' + (started || !page.mode ? 'play' : 'restart') + '" data-id="' + h(page.chapter) + '"' + (chapter ? '' : ' disabled') + '>' + h(started ? labels.resume : page.mode ? labels.again : labels.open) + '</button></div></article>';
  }).join('');
  return '<section class="g-section g-section-conversation" data-talk-step="' + h(step.id) + '" data-step-section="' + h(step.id) + '">' + head + fresh + table + '<p class="g-lead g-section-lead">' + h(step.lead) + '</p>' + secret +
    (!arrived ? '<p class="g-note">' + h(labels.introHint) + '</p>' + episodeCard(intro) : '<div class="g-talk-count">' + h(labels.decision) + ': ' + state.decided + ' / ' + state.pages.length + '</div><div class="g-list g-talk-pages">' + pages + '</div>' +
      (isLocked(finale, game) ? '<div class="g-card g-card-off g-talk-finale"><strong>' + h(finale.title) + '</strong><small>' + h(labels.finaleHint) + '</small></div>' : episodeCard(finale))) + '</section>';
}

// A small static rope drawing belongs to each story, including stories already told.
function loopKnot(loose = false) {
  const thread = loose
    ? 'M8 65 C25 65 30 19 58 20 C91 21 110 63 87 70 C62 79 30 45 33 27 C36 8 66 14 67 38 C68 57 89 77 112 73'
    : 'M8 65 C28 65 39 20 59 22 C83 24 96 59 79 64 C61 70 39 48 42 32 C45 15 69 20 67 40 C65 56 88 68 112 65';
  return '<svg class="g-loop-knot" viewBox="0 0 120 88" aria-hidden="true" focusable="false" fill="none"><path class="g-loop-shadow" d="' + thread + '"/><path d="' + thread + '"/></svg>';
}

function loopsSection(step, head, fresh) {
  const list = index.chapters.filter(item => item.step === step.id);
  if (validateLoops(step, index).length) return '<section class="g-section">' + head + '<div class="g-list">' + list.map(episodeCard).join('') + '</div></section>';
  const state = loopsState(step, index, game), labels = step.labels;
  const storyCard = (item, role, blocked = false) => {
    const chapter = chapterOf(item.id), saved = game.chapters[item.id];
    const started = saved && chapter && chapter.scenes[saved.scene] && chapter.scenes[saved.scene].type !== 'ending' && (saved.scene !== chapter.start || saved.line > 0 || Object.keys(saved.choices || {}).length > 0);
    return '<article class="g-card g-loop-story' + (blocked ? ' g-card-off' : '') + '"><span class="g-step">' + h(labels[role]) + '</span><strong>' + h(item.title) + '</strong><small>' + h(blocked ? labels.locked : item.teaser) + '</small>' +
      (!blocked ? '<div class="g-row"><button class="g-btn g-secondary" data-act="' + (saved?.done && !started ? 'restart' : 'play') + '" data-id="' + h(item.id) + '"' + (chapter ? '' : ' disabled') + '>' + h(started ? labels.resume : saved?.done ? labels.again : labels.open) + '</button></div>' : '') + '</article>';
  };
  const loops = state.loops.map(loop => {
    const chapter = chapterOf(loop.chapter), saved = game.chapters[loop.chapter];
    const started = saved && chapter && chapter.scenes[saved.scene] && chapter.scenes[saved.scene].type !== 'ending' && (saved.scene !== chapter.start || saved.line > 0 || Object.keys(saved.choices || {}).length > 0);
    const status = loop.done ? labels.completed : started ? labels.inProgress : labels.open;
    return '<button type="button" class="g-loop-node' + (loop.done ? ' is-complete' : '') + '" data-loop="' + h(loop.id) + '" data-mode="' + h(loop.mode || '') + '" data-act="' + (loop.done && !started ? 'restart' : 'play') + '" data-id="' + h(loop.chapter) + '"' + (state.arrived && chapter ? '' : ' disabled') + '>' + loopKnot(loop.done) +
      '<strong>' + h(loop.title) + '</strong><span class="g-loop-status">' + h(state.arrived ? status : labels.unavailable) + '</span>' + (loop.mode ? '<span class="g-loop-mark">' + h(labels[loop.mode]) + '</span>' : '') + '</button>';
  }).join('');
  return '<section class="g-section g-section-loops" data-step-section="' + h(step.id) + '">' + head + fresh + '<p class="g-lead g-section-lead">' + h(step.lead || labels.lead) + '</p>' +
    (!state.arrived ? storyCard(list.find(item => item.id === step.intro), 'intro') : '') +
    '<p class="g-loop-instruction">' + h(labels.chooseLoop) + '</p><div class="g-loops" role="group" aria-label="' + h(labels.chooseLoop) + '">' + loops + '</div><p class="g-loop-progress">' + h(labels.progress) + ': ' + state.completed + ' / ' + state.loops.length + '</p>' +
    storyCard(list.find(item => item.id === step.finale), 'finale', !state.arrived || !state.finaleAvailable || isLocked(list.find(item => item.id === step.finale), game)) + '</section>';
}

function wordBank(step) {
  const words=wordsOf(game,step);
  return '<aside class="g-word-bank"><h3>'+h(step.labels.bank)+'</h3>'+(words.length ? words.map(w=>'<span class="g-word-chip">'+h(w.text)+'<small>'+h(w.register)+'</small></span>').join('') : '<p>'+h(step.labels.empty)+'</p>')+'</aside>';
}
function requestSummary(step) {
  if(!game.ownWords?.final)return '';
  const d=requestDraft(game,game.ownWords.final);
  return '<aside class="g-word-bank"><h3>'+h(step.labels.saved)+'</h3><p>'+h(requestText(game,step))+'</p><p>'+h(step.formats.find(f=>f.id===d.format)?.text)+' · '+h(step.feelings.find(f=>f.id===d.feeling)?.text)+'</p></aside>';
}
function wordsSection(step,head,fresh) {
  const list=index.chapters.filter(c=>c.step===step.id);
  return '<section class="g-section g-section-words" data-step-section="'+step.id+'">'+head+fresh+'<p class="g-lead">'+h(step.lead)+'</p>'+wordBank(step)+requestSummary(step)+'<div class="g-list">'+list.map(item=>isLocked(item,game)?'<article class="g-card g-card-off"><strong>'+h(item.title)+'</strong><small>'+h(step.labels.locked)+'</small></article>':episodeCard(item)).join('')+'</div></section>';
}
function ownWords(chapter,scene,progress) {
  const step=index.steps.find(s=>s.id===chapter.step),labels=step.labels,d=requestDraft(game,progress.scene),available=wordsOf(game,step);
  const button=(action,id,label,extra='')=>'<button type="button" class="g-btn g-secondary" data-act="word-change" data-action="'+action+'" data-id="'+h(id)+'" '+extra+'>'+h(label)+'</button>';
  return '<main class="g-main g-own-words"><h2 tabindex="-1">'+h(scene.title)+'</h2><p class="g-lead">'+h(scene.intro)+'</p><h3>'+h(labels.selected)+'</h3><p class="g-request-preview" aria-live="polite">'+h(requestText(game,step,progress.scene))+'</p><ol class="g-word-order">'+d.parts.map(id=>'<li><strong>'+h(step.words.find(w=>w.id===id)?.text)+'</strong><div class="g-row">'+button('up',id,labels.up,d.parts.indexOf(id)===0?'disabled':'')+button('down',id,labels.down,d.parts.indexOf(id)===d.parts.length-1?'disabled':'')+button('remove',id,labels.remove)+'</div></li>').join('')+'</ol><div class="g-word-options">'+available.map(w=>button('add',w.id,w.text,d.parts.includes(w.id)||d.parts.length>=scene.maxParts?'disabled':'')).join('')+'</div><div class="g-row">'+button('silent','',labels.silent,'aria-pressed="'+d.silent+'"')+button('clear','',labels.clear)+'</div>'+(scene.final ? '<fieldset><legend>'+h(labels.format)+'</legend>'+step.formats.map(f=>button('format',f.id,f.text,'aria-pressed="'+(d.format===f.id)+'" '+(d.silent&&f.id!==step.silenceFormat?'disabled':'' ))).join('')+'</fieldset><fieldset><legend>'+h(labels.feeling)+'</legend>'+step.feelings.map(f=>button('feeling',f.id,f.text,'aria-pressed="'+(d.feeling===f.id)+'"')).join('')+'</fieldset>' : '')+'<button class="g-btn g-primary" data-act="word-next" '+(canLeaveRequest(game,step,scene,progress.scene)?'':'disabled')+'>'+h(labels.next)+'</button></main>';
}

// Восьмой шаг: фасад дома, каждое окно — глава. Свет окна показывает отметку
// готовности; цвет не означает «лучше» или «хуже», а финал открывается по числу окон.
function windowsSection(step, head, fresh) {
  const list = index.chapters.filter(item => item.step === step.id);
  if (validateWindows(step, index).length) return '<section class="g-section">' + head + '<div class="g-list">' + list.map(episodeCard).join('') + '</div></section>';
  const state = windowsState(step, index, game), labels = step.labels;
  const startedOf = id => {
    const chapter = chapterOf(id), saved = game.chapters[id];
    return !!(saved && chapter && chapter.scenes[saved.scene] && chapter.scenes[saved.scene].type !== 'ending' && (saved.scene !== chapter.start || saved.line > 0 || Object.keys(saved.choices || {}).length > 0));
  };
  const storyCard = (item, role, blocked = false) => {
    const saved = game.chapters[item.id], started = startedOf(item.id);
    return '<article class="g-card g-loop-story' + (blocked ? ' g-card-off' : '') + '"><span class="g-step">' + h(labels[role]) + '</span><strong>' + h(item.title) + '</strong><small>' + h(blocked ? labels.locked : item.teaser) + '</small>' +
      (!blocked ? '<div class="g-row"><button class="g-btn g-secondary" data-act="' + (saved?.done && !started ? 'restart' : 'play') + '" data-id="' + h(item.id) + '"' + (chapterOf(item.id) ? '' : ' disabled') + '>' + h(started ? labels.resume : saved?.done ? labels.again : labels.open) + '</button></div>' : '') + '</article>';
  };
  const windows = state.windows.map(win => {
    const started = startedOf(win.chapter);
    const closed = win.locked && labels.closed;
    const status = closed ? labels.closed : win.mode ? labels[win.mode] : started ? labels.inProgress : labels.dark;
    return '<button type="button" class="g-window" data-window="' + h(win.id) + '" data-mode="' + h(win.mode || '') + '" data-act="' + (win.done && !started ? 'restart' : 'play') + '" data-id="' + h(win.chapter) + '"' + (state.arrived && !closed && chapterOf(win.chapter) ? '' : ' disabled') + '>' +
      '<span class="g-window-pane" aria-hidden="true"><i></i><i></i><i></i><i></i></span><strong>' + h(win.title) + '</strong><span class="g-window-status">' + h(state.arrived ? status : labels.unavailable) + '</span></button>';
  }).join('');
  return '<section class="g-section g-section-windows' + (step.layout === 'routes' ? ' g-section-routes' : '') + '" data-step-section="' + h(step.id) + '">' + head + fresh + '<p class="g-lead g-section-lead">' + h(step.lead) + '</p>' +
    (!state.arrived ? storyCard(list.find(item => item.id === step.intro), 'intro') : '') +
    '<p class="g-loop-instruction">' + h(labels.chooseWindow) + '</p><div class="g-facade" role="group" aria-label="' + h(labels.chooseWindow) + '">' + windows + '</div>' +
    '<p class="g-loop-progress">' + h(labels.progress) + ': ' + state.completed + ' / ' + state.windows.length + '</p><p class="g-note">' + h(labels.privacy) + '</p>' +
    storyCard(list.find(item => item.id === step.finale), 'finale', !state.finaleAvailable) + '</section>';
}

function stepSection(step) {
  const list = index.chapters.filter(item => item.step === step.id), done = list.filter(item => picked(game).has(item.id)).length;
  const movie = (step.id===1 && game.chapters['trial01-trap']?.done || step.id===2 && game.chapters['step02-night']?.done)
    ? `<button class="g-btn g-secondary" data-act="reels" data-id="movie${step.id}">Мой сериал · ${step.id} серия</button>` : '';
  const head = movie + '<div class="g-section-head"><div><span class="g-step">' + h(step.title) + '</span><h2>' + h(step.name) + '</h2></div><span class="g-count">' + done + ' / ' + list.length + '</span></div>';
  if (step.after && !picked(game).has(step.after)) {
    return '<section class="g-section is-locked">' + head + '<div class="g-card g-card-off"><strong>Закрыто</strong><small>' + h(step.lockedText || 'Откроется, когда первый шаг будет пройден целиком — вместе с боссом и последним испытанием.') + '</small></div></section>';
  }
  // Пройденный шаг сворачивается, когда открыт следующий, чтобы не листать его каждый раз.
  const folded = done === list.length && (index.steps || []).some(next => next.id > step.id && next.after && picked(game).has(next.after));
  const fresh = step.after && !done ? '<p class="g-unlocked">Открыт новый шаг</p>' : '';
  if (step.layout === 'notebook') return notebookSection(step, head, fresh);
  if (step.layout === 'conversation') return conversationSection(step, head, fresh);
  if (step.layout === 'loops') return loopsSection(step, head, fresh);
  if (step.layout === 'words') return wordsSection(step, head, fresh);
  if (step.layout === 'windows' || step.layout === 'routes') return windowsSection(step, head, fresh);
  if (step.layout !== 'map') return '<section class="g-section' + (step.layout === 'wheel' ? ' g-section-wheel' : '') + '">' + head + fresh + (folded ? '<details class="g-fold"><summary>Шаг пройден. Показать эпизоды и бои</summary>' : (step.layout === 'wheel' ? '<div class="g-wheel g-wheel-menu" aria-hidden="true"><i></i><b></b></div>' : '') + '<p class="g-lead g-section-lead">' + h(step.lead || '') + '</p>') + '<div class="g-list">' + list.map(item => item.type === 'fight' ? fightCard(item) : item.type === 'trial' ? trialCard(item) : episodeCard(item)).join('') + '</div>' + (folded ? '</details>' : '') + '</section>';
  const supports = itemsOf(items, game).filter(i => i.kind === 'support' && i.step === step.id), places = list.filter(item => !item.final), finals = list.filter(item => item.final);
  return '<section class="g-section g-section-map">' + head + fresh + '<p class="g-lead g-section-lead">' + h(step.lead || '') + '</p>' +
    '<div class="g-supports" role="img" aria-label="Опор найдено: ' + supports.filter(i => i.found).length + ' из ' + supports.length + '">' + supports.map(i => '<i' + (i.found ? ' class="is-on"' : '') + '></i>').join('') + '<span>Опоры: ' + supports.filter(i => i.found).length + ' из ' + supports.length + '</span></div>' +
    courtyard(step, places) + '<div class="g-list">' + finals.map(item => {
      if (!isLocked(item, game)) return episodeCard(item);
      const have = item.needs ? item.needs.of.filter(id => picked(game).has(id)).length : 0;
      return '<div class="g-card g-card-off"><span class="g-step">Закрыто</span><strong>' + h(item.title) + '</strong><small>' + (item.needs ? 'Нужно опор: ' + item.needs.count + '. Найдено: ' + have + '.' : h(lockedText(item))) + '</small></div>';
    }).join('') + '</div></section>';
}

function titleScreen(){
  const started=Object.keys(game.chapters).length||Object.keys(game.fights).length;
  return `<section class="title-screen"><div class="g-eyebrow">Истории одного двора · 12 шагов</div>
    <h1 tabindex="-1">Истории<br>одного двора</h1>
    <nav aria-label="Главное меню">
    ${started?'<button data-act="resume">Продолжить</button>':''}
    <button data-act="begin">Начать историю</button><button data-act="path">Мой путь</button>
    <button data-act="diary">Дневник</button><button data-act="world">Карта мира</button>
    <button data-act="bag">Рюкзак</button><button data-act="gallery">Воспоминания</button>
    <button data-act="settings">Настройки</button>${desktop?'<button data-act="exit">Выход</button>':''}</nav></section>`;
}
function begin(){
  const first=index.chapters[0].id;
  const start=()=>{
    if(game.chapters[first]){
      if(!confirm('Начать первую главу заново? Её выборы будут заменены. Дневник сохранится.'))return;
      actions.restart(first);
    }else startChapter(first);
  };
  try{if(localStorage.getItem('yard-intro')||!moving())return start()}catch{return start()}
  const film=document.createElement('dialog');film.className='intro';
  film.innerHTML='<div><strong>Двенадцать шагов</strong><p>'+Array.from({length:12},(_,i)=>i+1).join(' · ')+'</p></div><button class="g-btn g-secondary">Пропустить</button>';
  document.body.append(film);film.showModal();
  film.addEventListener('animationend',e=>{if(e.target===film)film.close()});
  const timer=setTimeout(()=>film.close(),10000);
  film.querySelector('button').onclick=()=>film.close();
  film.onclose=()=>{clearTimeout(timer);film.remove();try{localStorage.setItem('yard-intro','1')}catch{} start()};
}
function resume(){
  const have=picked(game);
  const next=index.chapters.find(i=>!have.has(i.id)&&!isLocked(i,game)&&(!index.steps.find(s=>s.id===i.step)?.after||have.has(index.steps.find(s=>s.id===i.step).after)));
  if(!next)return actions.path();
  if(next.type==='fight'||next.type==='trial')actions[next.type](next.id);
  else startChapter(next.id);
}

function menu() {
  const later = Object.values(game.journal).filter(e => e.later && !e.text).length;
  const saved = Object.values(game.journal).filter(e => e.text).length;
  const variant = vocab.variants.find(v => v.id === game.variant), found = itemsOf(items, game).filter(i => i.found).length;
  const steps = index.steps || [{ id: 1, title: 'Шаг первый', name: '', layout: 'path' }];
  return '<header class="g-top"><a class="g-back" href="../">← Свой путь</a></header>' +
    '<main class="g-main g-menu">'+titleScreen()+'<section id="journey"><h2>Мой путь</h2>'+levelBar()+
    '<p class="g-lead">Рюкзак · '+found+' из '+items.length+' · Дневник · '+saved+' записей · '+later+' отложено</p></section>' +
    steps.map(stepSection).join('') +
    (index.nextStep ? '<div class="g-card g-card-off g-next-step"><span class="g-step">Дальше</span><strong>' + h(index.nextStep.title) + '</strong><small>' + h(index.nextStep.teaser) + '</small></div>' : '') +
    '<div class="g-row g-wrap"><button class="g-btn g-quiet" data-act="variant">Герой: ' + h(variant ? variant.label : 'выбрать') + '</button>' +
    '<button class="g-btn g-quiet" data-act="sound" data-sound-label>' + soundLabel() + '</button></div>' +
    (storageOk ? '' : '<p class="g-warn" role="alert">Браузер не разрешает сохранять данные. Прогресс и записи пропадут после закрытия вкладки.</p>') +
    '<p class="g-note">Игра — способ подумать, а не лечение. Если сейчас тяжело, свяжитесь с человеком, которому доверяете, с группой или со специалистом. <a href="../#home">Раздел поддержки — в приложении.</a></p></main>';
}

// Optional original artwork stays data-driven; labels remain readable without it.
function iconHtml(item, cls) {
  return item.icon ? '<img class="' + cls + '" src="' + h(item.icon) + '" alt="" aria-hidden="true" width="48" height="48">' : '';
}

function bagScreen() {
  const all = itemsOf(items, game), steps = index.steps || [];
  return '<header class="g-top"><button class="g-back" data-act="menu">← Главы</button><span class="g-scene">Рюкзак</span></header>' +
    '<main class="g-main g-bag"><h1 tabindex="-1">Рюкзак</h1><p class="g-lead">То, что герой унёс из сцен. Часть находок зависит от твоих решений — все за одно прохождение не собрать.</p>' +
    steps.map(step => { const list = all.filter(i => i.step === step.id); return list.length ? '<h2>' + h(step.title) + '</h2><div class="g-finds">' + list.map(i => i.found
      ? '<button data-act="examine" data-id="' + h(i.id) + '" class="g-find' + (i.kind === 'support' ? ' is-support' : '') + '">' + iconHtml(i, 'g-find-icon') + '<strong>' + h(i.name) + '</strong><small>' + h(i.text) + '</small></button>'
      : '<div class="g-find is-unknown">' + iconHtml(i, 'g-find-icon') + '<strong>???</strong><small>Ещё не найдено</small></div>').join('') + '</div>' : ''; }).join('') + '</main>';
}

function trialScreen() {
  const trial = trials.get(view.id), top = '<header class="g-top"><button class="g-back" data-act="menu">← Главы</button><span class="g-scene">Испытание</span></header>';
  if (view.card == null) return top + '<main class="g-main g-ending"><div class="g-trap" aria-hidden="true"><i></i><i></i></div><h2 tabindex="-1">' + h(trial.title) + '</h2>' + trial.intro.map(t => '<p>' + h(t) + '</p>').join('') + '</main>' +
    '<footer class="g-foot"><button class="g-btn g-primary" data-act="trial-next">Начать</button></footer>';
  if (view.card >= trial.cards.length) return top + '<main class="g-main g-ending"><div class="g-trap is-open" aria-hidden="true"><i></i><i></i></div><h2 tabindex="-1">Капкан разжат</h2>' + trial.outro.map(t => '<p>' + h(t) + '</p>').join('') + '</main>' +
    '<footer class="g-foot"><button class="g-btn g-primary" data-act="menu">Дальше</button></footer>';
  const card = trial.cards[view.card], answered = view.answer != null, right = answered && view.answer === card.trap;
  return top + '<main class="g-main g-trial"><span class="g-step">Фраза ' + (view.card + 1) + ' из ' + trial.cards.length + '</span>' +
    '<blockquote class="g-phrase" tabindex="-1">«' + h(card.text) + '»</blockquote>' +
    (answered ? '<div class="g-why" role="status"><strong>' + (card.trap ? h(trial.trapLabel) : h(trial.truthLabel)) + (right ? '. Ты это услышал.' : '. Легко перепутать.') + '</strong><p>' + h(card.why) + '</p></div>' : '') + '</main>' +
    '<footer class="g-foot' + (answered ? '' : ' g-foot-two') + '">' + (answered ? '<button class="g-btn g-primary" data-act="trial-next">Дальше</button>'
      : '<button class="g-btn g-choice g-trap-btn" data-act="trial-answer" data-id="trap">' + h(trial.trapLabel) + '</button><button class="g-btn g-choice g-truth-btn" data-act="trial-answer" data-id="truth">' + h(trial.truthLabel) + '</button>') + '</footer>';
}

const lockedText = item => { const prev = index.chapters.find(c => c.id === item.after); return 'Откроется после: ' + (prev?.title || ''); };

function levelBar() {
  const all = index.chapters.filter(item => item.type === 'fight'), level = levelOf(game), max = all.length + 1;
  const last = all.filter(item => game.fights[item.id]?.won).map(item => fights.get(item.id)?.reward?.title).filter(Boolean).at(-1);
  return '<div class="g-level" role="img" aria-label="Уровень ' + level + ' из ' + max + '"><div class="g-level-top"><strong>Уровень ' + level + '</strong><span>' + h(last || 'В круге') + '</span></div>' +
    '<div class="g-pips">' + Array.from({ length: max }, (_, i) => '<i' + (i < level ? ' class="is-on"' : '') + '></i>').join('') + '</div></div>';
}

function fightCard(item) {
  const fight = fights.get(item.id), won = game.fights[item.id]?.won;
  if (!fight) return '<div class="g-card g-card-off"><span class="g-step">Бой</span><strong>' + h(item.title) + '</strong><small>Бой не загрузился. Проверьте файл ' + h(item.file) + '.</small></div>';
  if (isLocked(item, game)) return '<div class="g-card g-card-off"><span class="g-step">Бой · закрыто</span><strong>' + h(item.title) + '</strong><small>' + h(lockedText(item)) + '</small></div>';
  return '<article class="g-card g-card-fight"><img class="g-foe-thumb" src="' + h(fight.art) + '" alt="" width="64" height="64"><span class="g-step">' + h(fight.tier) + (won ? ' · побеждено' : '') + '</span><strong>' + h(item.title) + '</strong><small>' + h(item.teaser) + '</small>' +
    '<div class="g-row"><button class="g-btn ' + (won ? 'g-secondary' : 'g-primary g-fight-btn') + '" data-act="fight" data-id="' + h(item.id) + '">' + (won ? 'Сразиться ещё раз' : 'В бой') + '</button></div></article>';
}

const bar = (label, value, max, cls) => '<div class="g-bar ' + cls + '"><span>' + label + '</span><b>' + value + ' / ' + max + '</b><div><i style="width:' + Math.round(100 * value / max) + '%"></i></div></div>';

function fightScreen() {
  const fight = fights.get(view.id), top = '<header class="g-top"><button class="g-back" data-act="menu">← Главы</button><span class="g-scene">' + h(fight.tier) + '</span></header>';
  if (!battle) {
    return top + '<main class="g-main g-fight-intro"><div class="g-foe"><img src="' + h(fight.art) + '" alt="" width="240" height="240"></div><span class="g-step">' + h(fight.tier) + '</span><h2 tabindex="-1">' + h(fight.name) + '</h2>' +
      fight.intro.map(t => '<p>' + h(t) + '</p>').join('') + '<p class="g-note">Твои приёмы: ' + skillsOf(fight, fightSkills()).map(s => h(s.name)).join(' · ') + '</p></main>' +
      '<footer class="g-foot"><button class="g-btn g-primary g-fight-btn" data-act="fight-start">Начать бой</button></footer>';
  }
  if (battle.over) {
    const won = battle.over === 'win', reward = fight.reward;
    return top + '<main class="g-main g-ending"><div class="g-foe' + (won ? ' is-down' : '') + '"><img src="' + h(fight.art) + '" alt="" width="240" height="240"></div><h2 tabindex="-1">' + (won ? h(fight.victoryTitle || 'Тяга отступила') : 'Срыв') + '</h2>' +
      (won ? fight.win : fight.lose).map(t => '<p>' + h(t) + '</p>').join('') +
      (won && view.levelUp && reward ? '<p class="g-levelup">Уровень ' + h(reward.level) + ' · ' + h(reward.title) + '</p>' : '') + '</main>' +
      '<footer class="g-foot">' + (won ? '<button class="g-btn g-primary" data-act="menu">Дальше</button>' : '<button class="g-btn g-primary g-fight-btn" data-act="fight-start">Попробовать иначе</button><button class="g-btn g-quiet" data-act="menu">К главам</button>') + '</footer>';
  }
  const hitFoe = battle.log.some(l => l.hit === 'foe'), hitYou = battle.log.some(l => l.hit === 'you');
  return top + '<main class="g-main g-battle">' + bar(h(fight.name), battle.foe, battle.foeMax, 'g-bar-foe') +
    '<div class="g-foe g-foe-small' + (hitFoe ? ' is-hit' : '') + (fight.armor && !battle.open ? ' is-armored' : '') + '"><img src="' + h(fight.art) + '" alt="" width="240" height="240"></div>' +
    '<div class="g-battle-log' + (hitYou ? ' is-hit' : '') + '" aria-live="polite" tabindex="0" aria-label="Журнал боя">' + (battle.log.length ? battle.log.map(l => '<p class="g-log-' + l.who + '">' + (l.who === 'you' ? '<b>Ты:</b> ' : l.who === 'foe' ? '<b>' + h(fight.name) + ':</b> ' : '') + h(l.text) + '</p>').join('') : '<p class="g-log-note">Твой ход. Выбери приём.</p>') + '</div>' +
    bar('Твоя стойкость', battle.hp, battle.maxHp, 'g-bar-you') + '</main>' +
    '<footer class="g-foot g-skills">' + skillsOf(fight, fightSkills()).map(s => { const wait = battle.cooldowns[s.id] > 0; return '<button class="g-skill" data-act="skill" data-id="' + h(s.id) + '"' + (canUse(battle, s) ? '' : ' disabled') + '><strong>' + iconHtml(s, 'g-skill-icon') + h(s.name) + '</strong><small>' + (wait ? (battle.cooldowns[s.id] > 9 ? 'Уже сказано' : 'Через ' + battle.cooldowns[s.id] + ' ход' + (battle.cooldowns[s.id] > 1 ? 'а' : '')) : h(s.hint)) + '</small></button>'; }).join('') + '</footer>';
}

function variantScreen() {
  const current = Math.max(0, vocab.variants.findIndex(v => v.id === game.variant));
  return '<header class="g-top"><button class="g-back" data-act="menu">← Главы</button><span class="g-scene">Выбор героя</span></header>' +
    '<main class="g-main g-heroes"><h1 tabindex="-1">Выбери героя</h1>' +
    '<div class="g-carousel" data-start="' + current + '">' + vocab.variants.map((v, i) => '<article class="g-hero' + (v.locked ? ' is-locked' : '') + '" data-id="' + h(v.id) + '" aria-label="' + h(v.label) + (v.locked ? ', закрыт' : '') + '">' +
      '<div class="g-portrait">' + (v.art ? '<img src="' + h(v.art) + '" alt="" width="240" height="360"' + (Math.abs(i - current) > 1 ? ' loading="lazy"' : '') + '>' : '') + (v.locked ? '<span class="g-lock">Закрыт</span>' : '') + '</div>' +
      '<span class="g-step">' + h(v.epithet || '') + '</span><h2>' + h(v.label) + '</h2>' + (v.quote ? '<p class="g-quote">«' + h(v.quote) + '»</p>' : '') + '<p class="g-lore">' + h(v.lore || '') + '</p></article>').join('') + '</div>' +
    '<div class="g-dots" aria-hidden="true">' + vocab.variants.map((v, i) => '<i' + (i === current ? ' class="is-on"' : '') + '></i>').join('') + '</div></main>' +
    '<footer class="g-foot g-foot-hero"><button class="g-btn g-arrow" data-act="hero-prev" aria-label="Предыдущий герой">‹</button>' +
    '<button class="g-btn g-primary" data-act="set-variant" data-id="' + h(vocab.variants[current].id) + '" id="g-pick"' + (vocab.variants[current].locked ? ' disabled' : '') + '>' + h(pickLabel(vocab.variants[current])) + '</button>' +
    '<button class="g-btn g-arrow" data-act="hero-next" aria-label="Следующий герой">›</button></footer>';
}

// Карусель героев: следим, какая карточка в центре, и обновляем кнопку и точки.
const pickLabel = variant => variant.locked ? 'Герой пока закрыт' : 'Играть: ' + variant.label;
function heroIndex(carousel) { return Math.round(carousel.scrollLeft / carousel.clientWidth); }
function syncHero(carousel) {
  const i = Math.min(vocab.variants.length - 1, Math.max(0, heroIndex(carousel))), variant = vocab.variants[i], pick = root.querySelector('#g-pick');
  if (!pick || pick.dataset.id === variant.id) return;
  pick.dataset.id = variant.id; pick.textContent = pickLabel(variant); pick.disabled = !!variant.locked;
  root.querySelectorAll('.g-dots i').forEach((dot, n) => dot.classList.toggle('is-on', n === i));
}
function slideHero(step) {
  const carousel = root.querySelector('.g-carousel'), n = vocab.variants.length;
  const i = (heroIndex(carousel) + step + n) % n;
  carousel.scrollTo({ left: i * carousel.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}

function lineHtml(chapter, line, fresh) {
  const speaker = chapter.speakers[line.speaker] || { role: 'narrator', name: '' };
  const cls = 'g-line g-' + speaker.role + (fresh ? ' is-new' : '');
  return '<div class="' + cls + '">' + (speaker.name ? '<span class="g-name">' + h(speaker.name) + '</span>' : '') + '<p>' + say(line.text) + '</p></div>';
}

// Заголовок в шапке: «Глава · Сцена», без повтора, если название сцены уже содержит название главы.
function sceneHeading(chapter, scene) {
  const title = scene.title || '';
  return !title ? chapter.title : title.includes(chapter.title) ? title : chapter.title + ' · ' + title;
}

function play() {
  const chapter = chapterOf(view.id), progress = progressOf(game, chapter), scene = chapter.scenes[progress.scene], now = stage(progress, chapter, game);
  const top = '<header class="g-top"><button class="g-back" data-act="menu">← ' + h(chapter.returnLabel || 'Главы') + '</button><span class="g-scene">' + h(sceneHeading(chapter, scene)) + '</span></header>';
  if (now === 'journal') return top + journal(chapter, scene);
  if (now === 'steering') return top + steering(chapter, scene, progress);
  if (now === 'habit-map') return top + habitMap(chapter, scene, progress);
  if (now === 'own-words') return top + ownWords(chapter, scene, progress);
  if (now === 'ending') {
    return top + '<main class="g-main g-ending"><div class="g-door" aria-hidden="true"><i></i></div><h2 tabindex="-1">' + h(scene.title) + '</h2>' +
      linesOf(scene, game).map(line => '<p>' + say(line.text) + '</p>').join('') + (chapter.step === 7 ? requestSummary(index.steps.find(s=>s.id===7)) : '') + '<p class="g-note">' + h(chapter.disclaimer || '') + '</p></main>' +
      '<footer class="g-foot"><button class="g-btn g-primary" data-act="menu">' + h(chapter.returnLabel || 'К главам') + '</button><button class="g-btn g-secondary" data-act="diary">Открыть дневник</button><button class="g-btn g-quiet" data-act="restart" data-id="' + h(chapter.id) + '">Пройти иначе</button></footer>';
  }
  const shown = linesOf(scene, game).slice(0, progress.line + 1);
  const log = '<main class="g-main g-log" data-act="' + (now === 'choice' ? '' : 'next') + '" aria-live="polite">' + (chapter.id === 'step07-own' && game.ownWords?.final ? requestSummary(index.steps.find(s=>s.id===7)) : '') + shown.map((line, i) => lineHtml(chapter, line, i === shown.length - 1)).join('') + '</main>';
  const foot = now === 'choice'
    ? '<footer class="g-foot"><p class="g-prompt">' + h(scene.choice.prompt || 'Что дальше?') + '</p>' + scene.choice.options.map(o => '<button class="g-btn g-choice" data-act="choose" data-id="' + h(o.id) + '">' + say(o.label) + '</button>').join('') + '</footer>'
    : '<footer class="g-foot"><button class="g-btn g-primary g-next" data-act="next">Дальше</button></footer>';
  // Optional artwork is local data; chapters without it keep the original scene markup.
  const background = scene.background ?? chapter.background;
  if (typeof background === 'string' && /^art\/[a-z0-9-]+\.webp$/.test(background)) {
    return top + '<section class="g-story-art' + (['conversation', 'loops', 'words', 'windows', 'routes'].includes((index.steps || []).find(step => step.id === chapter.step)?.layout) ? ' g-talk-story' : '') + '"><img class="g-scene-art" src="' + h(background) + '" alt="" aria-hidden="true">' +
      '<div class="g-scene-window" aria-hidden="true"></div>' + log + foot + '</section>';
  }
  if (['conversation', 'loops', 'words', 'windows', 'routes'].includes((index.steps || []).find(step => step.id === chapter.step)?.layout)) {
    return top + '<section class="g-story-art g-talk-story g-talk-plain">' + log + foot + '</section>';
  }
  return top + log + foot;
}

// «Руль»: раскладка — решение игрока, а не проверка на правильность.
// Вариант каждой части сохраняется как обычный выбор главы и влияет на следующие реплики.
function steering(chapter, scene, progress) {
  const selections = steeringOf(progress, chapter);
  return '<main class="g-main g-steering"><div class="g-steering-heading"><div class="g-wheel" aria-hidden="true"><i></i><b></b></div><h2 tabindex="-1">' + h(scene.title) + '</h2></div>' +
    '<p class="g-lead">' + say(scene.intro) + '</p>' +
    '<dl class="g-steering-zones">' + scene.zones.map(zone => '<div class="g-steering-zone" data-zone="' + h(zone.id) + '"><dt>' + h(zone.title) + '</dt><dd>' + say(zone.hint) + '</dd></div>').join('') + '</dl>' +
    '<div class="g-steering-parts">' + scene.parts.map(part => {
      const selection = selections[part.id], responseId = 'g-response-' + part.id;
      return '<fieldset class="g-steering-part" data-part="' + h(part.id) + '"><legend>' + say(part.text) + '</legend><div class="g-steering-options">' + scene.zones.map(zone =>
        '<button class="g-btn g-steering-choice" type="button" data-act="steering-assign" data-id="' + h(part.id) + '" data-zone="' + h(zone.id) + '" aria-pressed="' + (selection?.zone === zone.id ? 'true' : 'false') + '"' + (selection ? ' aria-describedby="' + h(responseId) + '"' : '') + '>' + h(zone.title) + '</button>').join('') + '</div>' +
        (selection ? '<p class="g-steering-response" id="' + h(responseId) + '" role="status">' + say(selection.text) + '</p>' : '') + '</fieldset>';
    }).join('') + '</div></main>' +
    '<footer class="g-foot"><button class="g-btn g-primary" data-act="steering-next"' + (canLeaveSteering(progress, chapter) ? '' : ' disabled') + '>' + h(scene.continueLabel) + '</button></footer>';
}

function habitMap(chapter, scene, progress) {
  const selections = habitMapOf(progress, chapter);
  return '<main class="g-main g-habit-map"><h2 tabindex="-1">' + h(scene.title) + '</h2><p class="g-lead">' + say(scene.intro) + '</p><div class="g-habit-cells">' + scene.cells.map(cell =>
    '<fieldset class="g-habit-cell" data-cell="' + h(cell.id) + '"><legend>' + say(cell.title) + '</legend><div class="g-habit-options">' + cell.options.map(option =>
      '<button class="g-btn g-habit-choice" type="button" data-act="habit-assign" data-id="' + h(cell.id) + '" data-option="' + h(option.id) + '" aria-pressed="' + (selections[cell.id]?.id === option.id) + '"><span class="g-habit-radio" aria-hidden="true"></span><span>' + say(option.text) + '</span></button>'
    ).join('') + '</div></fieldset>'
  ).join('') + '</div></main><footer class="g-foot g-habit-foot"><button class="g-btn g-primary" data-act="habit-next"' + (canLeaveHabitMap(progress, chapter) ? '' : ' disabled') + '>' + h(scene.continueLabel) + '</button></footer>';
}

function pickQuestion(chapter, scene) {
  const progress = progressOf(game, chapter);
  if (journalIndex == null) {
    const selected = scene.questionIds.indexOf(progress.question);
    const withDraft = scene.questionIds.findIndex(id => { const e = game.journal[id]; return e && e.draft && e.draft !== e.text; });
    const hint = chapter.id==='step01-only-once' ? scene.questionIds.indexOf('q.step01.'+(replies[game.reelReply]?.[2] || 'repeat')) : -1;
    journalIndex = selected >= 0 ? selected : withDraft >= 0 ? withDraft : Math.max(0,hint);
  }
  const id = scene.questionIds[journalIndex % scene.questionIds.length];
  if (progress.question !== id) { progress.question = id; persist(); }
  return id;
}

function journal(chapter, scene) {
  const id = pickQuestion(chapter, scene), question = chapter.questions.find(q => q.id === id), entry = game.journal[id];
  return '<main class="g-main g-journal"><h2 tabindex="-1">Страница дневника</h2><p class="g-lead">' + h(scene.intro || '') + '</p>' +
    '<label class="g-question" for="g-answer">' + say(question.text) + '</label>' +
    '<textarea id="g-answer" data-question="' + h(id) + '" data-chapter="' + h(chapter.id) + '" rows="6" maxlength="20000" placeholder="Можно одно слово. Можно ничего.">' + h(entry?.draft || '') + '</textarea>' +
    '<div class="g-row g-between"><span class="g-status" id="g-status" role="status">' + (entry?.draft ? 'Черновик сохранён' : '') + '</span>' +
    (scene.questionIds.length > 1 ? '<button class="g-link" data-act="other-question">Другой вопрос</button>' : '') + '</div></main>' +
    '<footer class="g-foot"><button class="g-btn g-primary" data-act="journal-save">Сохранить в дневник</button><button class="g-btn g-secondary" data-act="journal-later">Ответить позже</button></footer>';
}

function writeTools(){
  for(const area of root.querySelectorAll('textarea[data-question]')){
    const tools=document.createElement('div');tools.className='writer';
    tools.innerHTML=`<button class="g-link" type="button">Сосредоточиться</button>
      <button class="g-link" type="button">Шрифт</button><button class="g-link" type="button">На весь экран</button>
      <details><summary>С чего начать?</summary>Что запомнилось в этой сцене? Можно описать одно ощущение или вернуться к вопросу позже.</details>`;
    area.before(tools);
    tools.children[0].onclick=e=>{
      const active=area.parentElement.classList.toggle('writing');
      e.currentTarget.textContent=active?'Вернуться':'Сосредоточиться';area.focus();
    };
    tools.children[1].onclick=()=>{area.classList.toggle('book-type');area.focus()};
    if(!document.fullscreenEnabled)tools.children[2].hidden=true;
    tools.children[2].onclick=()=>{
      if(document.fullscreenElement)document.exitFullscreen();
      else area.parentElement.requestFullscreen().then(()=>area.focus());
    };
  }
}
function knownFrames(){
  const have=picked(game);
  return (game.pictures||[]).filter(id=>{
    const frame=yard?.frames?.[id];
    return frame&&!frame.requires?.some(condition=>!have.has(condition));
  });
}
function gallery(){
  const ids=knownFrames();
  return `<header class="g-top"><button class="g-back" data-act="menu">← Главы</button></header>
    <main class="g-main"><h1>Воспоминания</h1>${ids.length?'':'Здесь появятся увиденные кадры истории.'}
    <div class="photos">${ids.map(id=>`<button data-act="photo" data-id="${h(id)}"><img loading="lazy" src="art/${h(id)}.webp" alt="">${h(yard.frames[id].title)}</button>`).join('')}</div></main>`;
}
function photo(id,opener){
  if(!knownFrames().includes(id)||!customElements.get('yard-picture'))return;
  const frame=yard.frames[id],memory=picked(game).has(frame.memoryRequires)?yard.frames[frame.memory]:null;
  inspectPicture({id,frame,memory,number:Object.keys(yard.frames).indexOf(id)+1},opener,()=>{opener.disabled=true});
}
function examine(id,opener){
  const item=itemsOf(items,game).find(i=>i.found&&i.id===id);
  if(!item)return;
  const dialog=document.createElement('dialog');dialog.className='yard-panel object';
  const chapter=index.chapters.find(c=>c.id===item.when||Object.values(game.chapters[c.id]?.choices||{}).includes(item.when));
  const related=Object.values(yard?.bindings?.[chapter?.id]||{}).find(key=>knownFrames().includes(key));
  dialog.innerHTML=`${iconHtml(item,'g-find-icon')}<h2>${h(item.name)}</h2><p>${h(item.text)}</p>${related?'<button class="g-btn g-secondary">Вспомнить</button>':''}<form method="dialog"><button class="g-btn g-primary">Закрыть</button></form>`;
  if(related)dialog.querySelector('.g-secondary').onclick=e=>photo(related,e.currentTarget);
  dialog.onclose=()=>{dialog.remove();opener.focus({preventScroll:true})};document.body.append(dialog);dialog.showModal();sound.play('choice');
}

function diary() {
  const items = Object.entries(game.journal).map(([id, entry]) => ({ id, entry, found: questionOf(id) })).filter(item => item.found);
  const saved = items.filter(i => i.entry.text).sort((a, b) => String(b.entry.savedAt).localeCompare(String(a.entry.savedAt)));
  const later = items.filter(i => !i.entry.text && (i.entry.later || i.entry.draft));
  const editor = (item, label) => '<textarea data-question="' + h(item.id) + '" rows="4" maxlength="20000" aria-label="' + h(item.found.question.text) + '">' + h(item.entry.draft || '') + '</textarea>' +
    '<div class="g-row g-wrap"><button class="g-btn g-secondary g-small" data-act="diary-save" data-id="' + h(item.id) + '">' + label + '</button><button class="g-link" data-act="diary-delete" data-id="' + h(item.id) + '">Удалить</button></div>';
  return '<header class="g-top"><button class="g-back" data-act="menu">← Главы</button><span class="g-scene">Дневник</span></header>' +
    '<main class="g-main g-diary"><h1 tabindex="-1">Дневник</h1><p class="g-lead">Записи хранятся только в этом браузере и никуда не отправляются.</p>' +
    (later.length ? '<h2>Ответить позже</h2>' + later.map(item => '<article class="g-entry"><span class="g-step">' + h(item.found.chapter.title) + '</span><strong>' + say(item.found.question.text) + '</strong>' + editor(item, 'Сохранить') + '</article>').join('') : '') +
    (saved.length ? '<h2>Записи</h2>' + saved.map(item => '<article class="g-entry"><span class="g-step">' + h(item.found.chapter.title) + (item.entry.savedAt ? ' · ' + h(date(item.entry.savedAt)) : '') + '</span><strong>' + say(item.found.question.text) + '</strong>' +
      (view.edit === item.id ? editor(item, 'Сохранить изменения') : '<p class="g-text">' + h(item.entry.text) + '</p><div class="g-row g-wrap"><button class="g-link" data-act="diary-edit" data-id="' + h(item.id) + '">Изменить</button><button class="g-link" data-act="diary-delete" data-id="' + h(item.id) + '">Удалить</button></div>') + '</article>').join('') : '') +
    (!later.length && !saved.length ? '<p class="g-empty">Пока пусто. Страница дневника появляется в конце каждой главы.</p>' : '') +
    '<p class="g-note">Записи игры лежат в браузере открытым текстом: PIN основного приложения их не шифрует. Очистка данных браузера удалит их.</p>' +
    (items.length || Object.keys(game.chapters).length ? '<button class="g-link g-danger" data-act="wipe">Удалить все записи и прогресс игры</button>' : '') + '</main>';
}

// Проверяем доступ по уже показанным репликам. Картинка никогда не выбирает ветку.
function illustration() {
  const mapping = yard?.bindings?.[view.id];
  if (!mapping || !window.customElements?.get('yard-picture')) return null;
  let key = '*', shown = [];
  if (view.name === 'play') {
    if (!root.querySelector('.g-log')) return null;
    const chapter = chapterOf(view.id), progress = game.chapters[view.id];
    key = progress.scene;
    shown = linesOf(chapter.scenes[key], game).slice(0, progress.line + 1);
  } else if (view.name !== 'fight' && view.name !== 'trial') return null;
  const id = mapping[key], frame = yard.frames?.[id];
  if (!frame || !/^[a-z0-9-]+$/.test(id) || failedArt.has(id)) return null;
  const have = picked(game);
  if (frame.requires?.some(condition => !have.has(condition))) return null;
  if (frame.fromLine && !shown.some(line => line.id === frame.fromLine)) return null;
  const memory = have.has(frame.memoryRequires) ? yard.frames[frame.memory] : null;
  return { id, frame, memory, number: Object.keys(yard.frames).indexOf(id) + 1 };
}

function inspectPicture(config, opener, fallback) {
  const panel = document.createElement('dialog');
  panel.className = 'g-viewer';
  panel.setAttribute('aria-label', config.frame.title);
  panel.innerHTML = '<header><span>Детали кадра</span><button type="button" autofocus>Закрыть <span aria-hidden="true">×</span></button></header>';
  const picture = document.createElement('yard-picture');
  picture.config = config;
  picture.addEventListener('yard-inspect',()=>sound.play('choice'));
  picture.setAttribute('scene', config.id);
  panel.append(picture);
  const x = window.scrollX, y = window.scrollY, log = root.querySelector('.g-log, .g-battle-log');
  const logTop = log?.scrollTop;
  const token = 'yard-' + performance.now();
  function close(fromBack = false) {
    if (!panel.isConnected) return;
    removeEventListener('popstate', back);
    removeEventListener('pagehide', back);
    panel.close();
    panel.remove();
    if (!fromBack && history.state?.picture === token) history.back();
    opener.focus({preventScroll:true});
    window.scrollTo(x, y);
    if (log) log.scrollTop = logTop;
  }
  function back() { close(true); }
  panel.querySelector('button').onclick = () => close();
  panel.addEventListener('cancel', event => { event.preventDefault(); close(); });
  panel.addEventListener('click', event => { if (event.target === panel) close(); });
  picture.addEventListener('yard-error', () => { close(); fallback(); });
  document.body.append(panel);
  panel.showModal();
  history.pushState({picture:token}, '');
  addEventListener('popstate', back);
  addEventListener('pagehide', back);
}

function mountIllustration() {
  const config = illustration();
  if (!config) return;
  const {id, frame} = config;
  const opener = document.createElement('button');
  opener.type = 'button';
  opener.className = 'g-inspect';
  opener.dataset.picture = id;
  opener.setAttribute('aria-haspopup', 'dialog');
  opener.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M10 7v6M7 10h6"/></svg>Рассмотреть';
  const image = new Image();
  image.alt = frame.title;
  const path = 'art/' + id + '.webp';
  let restore;
  if (view.name === 'fight') {
    const foe = root.querySelector('.g-foe');
    const previous = foe.querySelector('img');
    previous.replaceWith(image);
    root.querySelector('.g-top').insertBefore(opener, root.querySelector('.g-sound'));
    restore = () => { image.replaceWith(previous); opener.remove(); };
  } else {
    const slot = document.createElement('div');
    slot.className = 'g-illustration';
    slot.append(image, opener);
    slot.style.setProperty('--shot', 'url("' + path + '")');
    const story = root.querySelector('.g-story-art');
    const trap = root.querySelector('.g-trap');
    if (story) {
      const blank = story.querySelector('.g-scene-window');
      if (blank) blank.replaceWith(slot);
      else story.prepend(slot);
      restore = () => blank ? slot.replaceWith(blank) : slot.remove();
    } else if (view.name === 'play') {
      // Снимаем обёртку при ошибке, не пересоздавая реплики и кнопки.
      const wrapper = document.createElement('section');
      wrapper.className = 'g-story-art';
      const log = root.querySelector('.g-log'), footer = root.querySelector('.g-foot');
      log.before(wrapper);
      wrapper.append(slot, log, footer);
      restore = () => wrapper.replaceWith(log, footer);
    } else {
      if (trap) trap.replaceWith(slot);
      else root.querySelector('.g-trial').prepend(slot);
      restore = () => trap ? slot.replaceWith(trap) : slot.remove();
    }
  }
  function fallback() {
    failedArt.add(id);
    restore();
  }
  image.onload=()=>{
    if(!image.isConnected)return;
    game.pictures??=[];
    if(!game.pictures.includes(id)){game.pictures.push(id);persist()}
  };
  image.onerror = fallback;
  image.src = path;
  opener.onclick = () => inspectPicture(config, opener, fallback);
}

function render() {
  root.innerHTML = view.name === 'gallery' ? gallery() : view.name === 'fight' ? fightScreen() : view.name === 'trial' ? trialScreen() : view.name === 'bag' ? bagScreen() : view.name === 'play' ? play() : view.name === 'diary' ? diary() : view.name === 'variant' ? variantScreen() : menu();
  root.dataset.view = view.name;
  root.classList.toggle("fragile",Boolean(battle&&battle.hp<.3*battle.maxHp));
  paint(view,index.chapters.find(i=>i.id===view.id)?.step,itemsOf(items,game).filter(i=>i.found&&i.kind==="support"&&i.step===2).length);
  for (const img of root.querySelectorAll('.g-map-art')) {
    const fallback = () => { failedMaps.add(Number(img.dataset.step)); render(); };
    img.addEventListener('error', fallback, { once: true });
    if (img.complete && !img.naturalWidth) { fallback(); return; }
  }
  const carousel = root.querySelector('.g-carousel');
  if (carousel) {
    carousel.scrollLeft = Number(carousel.dataset.start) * carousel.clientWidth;
    carousel.addEventListener('scroll', () => syncHero(carousel), { passive: true });
  }
  // Кнопка звука добавляется в шапку каждого экрана здесь, а не в разметке экранов.
  root.querySelector('.g-top')?.insertAdjacentHTML('beforeend', soundButton());
  writeTools();
  mountIllustration();
  root.querySelector('.g-section-map .g-map-switch')?.insertAdjacentHTML('beforeend',
    '<button class="g-btn g-secondary" data-act="reels" data-id="yard">Истории</button>');
  mapCamera(root.querySelector(".g-courtyard"));
  const stageId=game.chapters[view.id]?.scene;
  if(view.name==='play' && view.id==='step01-only-once' && stageId==='s1-morning') {
    const line=game.chapters[view.id].line+1;
    if(line>=morning[0][4]) root.querySelector('.g-next')?.insertAdjacentHTML('beforebegin',
      '<button class="g-btn g-secondary" data-act="reels" data-id="feed">Смотреть историю</button>');
    if(line>=5) root.querySelector('.g-illustration, .g-scene-window')?.insertAdjacentHTML('beforeend',
      '<button class="g-btn reel-phone" data-act="reels" data-id="lock">Телефон</button>');
  }
  document.body.dataset.scene=stageId||"";
  if(view.name==='play'&&root.querySelector('.g-log'))detailButton(root.querySelector('.g-top'),details[view.id]?.[stageId],()=>sound.play('choice'));
  if(view.id==="step02-night"&&stageId==="n2"){
    const found=itemsOf(items,game).filter(i=>i.kind==="support"&&i.step===2&&i.found);
    root.querySelector(".g-log")?.insertAdjacentHTML("afterbegin",`<div class="keepsakes">${found.map(i=>iconHtml(i,"g-find-icon")).join("")}</div>`);
  }
  sound.ambience(ambienceFor());
  // Журнал боя прокручивается внутри себя: после хода показываем его конец — ответ тяги.
  const battleLog = root.querySelector('.g-battle-log');
  if (battleLog) {
    battleLog.scrollTop = battleLog.scrollHeight;
    battleLog.classList.toggle('is-clipped', battleLog.scrollHeight > battleLog.clientHeight + 1);
  }
  const log = root.querySelector('.g-log');
  if (log) requestAnimationFrame(() => {
    if (!log.isConnected || document.querySelector('.g-viewer')) return;
    log.lastElementChild?.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
}

/* ---------- Действия ---------- */

function flushDraft() {
  clearTimeout(draftTimer);
  for (const area of root.querySelectorAll('textarea[data-question]')) setDraft(game, area.dataset.question, area.value, area.dataset.chapter);
  persist();
}

function startChapter(id) {
  if (!game.variant) return go({ name: 'variant', then: id });
  go({ name: 'play', id });
}

/* ---------- Звук ---------- */

const soundLabel = () => 'Звук: ' + (sound.enabled ? 'включён' : 'выключен');
function soundButton() {
  return '<button class="g-sound" type="button" data-act="sound" aria-pressed="' + sound.enabled + '" aria-label="' + (sound.enabled ? 'Выключить звук' : 'Включить звук') + '">' +
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path class="g-sound-on" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/><path class="g-sound-off" d="M17 9.5l4.5 5M21.5 9.5l-4.5 5"/></svg></button>';
}

// Фон зависит от того, где сейчас игрок: сцена эпизода, бой или тишина меню.
function ambienceFor() {
  const map = soundMap.ambience || {};
  if (view.name === 'fight') return battle && !battle.over ? map.fight : null;
  if(view.name==='menu')return 'rain';
  if (view.name !== 'play') return null;
  const scene = game.chapters[view.id]?.scene;
  return map.scenes?.[view.id]?.[scene] ?? map.chapters?.[view.id] ?? null;
}

function soundSnapshot() {
  return { view: view.name, id: view.id, scene: view.name === 'play' ? game.chapters[view.id]?.scene : null, battle, card: view.card };
}

// Звук события подбирается по тому, что изменилось после нажатия.
function soundAfter(act, id, before) {
  if (act === 'sound') return;
  const now = soundSnapshot();
  if (act === 'skill') { if (now.battle && now.battle !== before.battle) battleSounds(id, before.battle, now.battle); return; }
  if (['choose', 'steering-assign', 'habit-assign', 'trial-answer', 'set-variant'].includes(act)) return void sound.play('choice');
  if (act === 'journal-save') { if (now.scene !== before.scene) sound.play('write'); return; }
  if (act === 'trial-next' && now.view === 'trial' && now.card >= (trials.get(now.id)?.cards.length ?? Infinity)) return void sound.play('unlock');
  if (now.view !== before.view || now.id !== before.id || now.scene !== before.scene || now.card !== before.card || (now.battle && !before.battle)) sound.play('scene');
}

function battleSounds(skillId, was, now) {
  const fight = fights.get(view.id), armored = fight.armor && !was.open, struck = now.log.some(line => line.hit === 'foe');
  sound.play(armored && skillId === fight.armor.opener ? 'release' : armored && !struck ? 'blocked' : 'skill');
  if (struck) sound.play('hitFoe', 0.12);
  if (now.log.some(line => line.heal)) sound.play('heal', 0.25);
  if (now.over === 'win') {
    const quiet = (soundMap.silenceAfter || []).includes(fight.id);
    sound.play(quiet ? 'silence' : 'win', 0.5);
    if (view.levelUp && !quiet) sound.play('unlock', 1.9);
    return;
  }
  if (now.log.some(line => line.who === 'foe') || now.over === 'lose') sound.play('hitYou', 0.55);
  if (now.over === 'lose') sound.play('lose', 1);
}

// Незаконченный бой хранится в сохранении, чтобы пережить перезагрузку страницы.
// Законченный бой и выход в меню его стирают.
function keepBattle() {
  if (battle && !battle.over) game.battle = { fight: view.id, state: battle }; else delete game.battle;
  persist();
}
function dropBattle() {
  battle = null;
  if (game.battle) { delete game.battle; persist(); }
}

const actions = {
  begin,resume,photo,examine,
  reels: (mode, opener) => openReels({mode, opener, game, sound, persist, moving, visit(id){
    root.querySelector(`.g-section-map [data-id="${id}"]`)?.click();
  }}),
  path:()=>root.querySelector('#journey').scrollIntoView(),
  world:()=> (root.querySelector('.g-section-map')||root.querySelector('.g-section:nth-of-type(4)')||root.querySelector('#journey')).scrollIntoView(),
  gallery:()=>go({name:'gallery'}),
  settings: () => settings(game,next=>{game=next},sound),
  exit: () => {if(desktop)window.close()},
  'map-view': id => {
    if (id !== 'map' && id !== 'tiles') return;
    mapView = id;
    try { localStorage.setItem(MAP_VIEW_KEY, id); } catch { /* Keep the in-memory preference. */ }
    render();
    root.querySelector('[data-act="map-view"][data-id="' + id + '"]')?.focus({ preventScroll: true });
  },
  sound: () => {
    sound.setEnabled(!sound.enabled);
    if (sound.enabled) sound.play('choice');
    for (const button of root.querySelectorAll('.g-sound')) { button.setAttribute('aria-pressed', sound.enabled); button.setAttribute('aria-label', sound.enabled ? 'Выключить звук' : 'Включить звук'); }
    for (const label of root.querySelectorAll('[data-sound-label]')) label.textContent = soundLabel();
  },
  menu: () => {
    const step = (index.steps || []).find(step => step.id === chapterOf(view.id)?.step);
    dropBattle(); go({ name: 'menu', ...(['conversation', 'loops', 'words', 'windows', 'routes'].includes(step?.layout) ? { section: step.id } : {}) });
  },
  bag: () => go({ name: 'bag' }),
  trial: id => go({ name: 'trial', id, card: null, answer: null }),
  'trial-answer': id => { view.answer = id === 'trap'; render(); },
  'trial-next': () => {
    const trial = trials.get(view.id);
    view.card = view.card == null ? 0 : view.card + 1; view.answer = null;
    if (view.card >= trial.cards.length) { markDone(game, trial.id); persist(); }
    render(); window.scrollTo(0, 0);
  },
  fight: id => { dropBattle(); go({ name: 'fight', id }); },
  'fight-start': () => { battle = startBattle(fights.get(view.id)); view.levelUp = false; keepBattle(); render(); window.scrollTo(0, 0); },
  skill: id => {
    const fight = fights.get(view.id), skill = fightSkills().find(s => s.id === id);
    if (!battle || !skill || !canUse(battle, skill)) return;
    const beforeTurn=battle;
    battle = playTurn(battle, fight, skill);
    if (battle.over) { view.levelUp = battle.over === 'win' && !game.fights[fight.id]?.won; recordFight(game, fight.id, battle.over === 'win'); }
    keepBattle();
    render();
    impact(id,beforeTurn,battle);
    if (battle.over) window.scrollTo(0, 0);
  },
  diary: () => go({ name: 'diary' }),
  variant: () => go({ name: 'variant' }),
  'set-variant': id => { if (vocab.variants.find(v => v.id === id)?.locked) return; game.variant = id; persist(); view.then ? go({ name: 'play', id: view.then }) : go({ name: 'menu' }); },
  'hero-prev': () => slideHero(-1),
  'hero-next': () => slideHero(1),
  play: id => startChapter(id),
  restart: id => { restartChapter(game, chapterOf(id)); persist(); startChapter(id); },
  next: () => {
    const chapter = chapterOf(view.id), progress = progressOf(game, chapter);
    advance(progress, chapter, game); persist(); render();
    if (['steering', 'habit-map', 'own-words'].includes(stage(progress, chapter, game))) {
      window.scrollTo(0, 0);
      root.querySelector('.g-steering h2, .g-habit-map h2, .g-own-words h2')?.focus({ preventScroll: true });
    }
  },
  choose: id => { const chapter = chapterOf(view.id); choose(progressOf(game, chapter), chapter, id, game); persist(); render(); window.scrollTo(0, 0); },
  'steering-assign': (id, target) => {
    const chapter = chapterOf(view.id);
    if (!chapter) return;
    const zone = target.dataset.zone;
    assignSteering(progressOf(game, chapter), chapter, id, zone);
    persist(); render();
    // The selected button survives conceptually after rendering: keep keyboard position and scroll.
    Array.from(root.querySelectorAll('[data-act="steering-assign"]')).find(button => button.dataset.id === id && button.dataset.zone === zone)?.focus({ preventScroll: true });
  },
  'steering-next': () => {
    const chapter = chapterOf(view.id), progress = chapter && progressOf(game, chapter);
    if (!chapter || !canLeaveSteering(progress, chapter)) return;
    leaveSteering(progress, chapter, game); persist(); render(); window.scrollTo(0, 0);
    root.querySelector('.g-next, .g-choice, h2')?.focus({ preventScroll: true });
  },
  'word-change': (id,target) => {
    const chapter=chapterOf(view.id),progress=progressOf(game,chapter),scene=chapter.scenes[progress.scene],step=index.steps.find(s=>s.id===chapter.step),action=target.dataset.action;
    changeRequest(game,step,scene,progress.scene,action,id);persist();const y=scrollY;render();window.scrollTo(0,y);
    Array.from(root.querySelectorAll('[data-act="word-change"]')).find(b=>b.dataset.action===action&&b.dataset.id===id&&!b.disabled)?.focus({preventScroll:true});
  },
  'word-next': () => {
    const chapter=chapterOf(view.id),progress=progressOf(game,chapter),step=index.steps.find(s=>s.id===chapter.step);
    leaveRequest(progress,chapter,game,step);persist();render();window.scrollTo(0,0);
  },
  'habit-assign': (id, target) => {
    const chapter = chapterOf(view.id), option = target.dataset.option;
    if (!chapter) return;
    assignHabitCell(progressOf(game, chapter), chapter, id, option);
    persist(); render();
    Array.from(root.querySelectorAll('[data-act="habit-assign"]')).find(button => button.dataset.id === id && button.dataset.option === option)?.focus({ preventScroll: true });
  },
  'habit-next': () => {
    const chapter = chapterOf(view.id), progress = chapter && progressOf(game, chapter);
    if (!chapter || !canLeaveHabitMap(progress, chapter)) return;
    leaveHabitMap(progress, chapter, game); persist(); render(); window.scrollTo(0, 0);
    root.querySelector('.g-next, .g-choice, h2')?.focus({ preventScroll: true });
  },
  'other-question': () => { flushDraft(); journalIndex += 1; render(); root.querySelector('#g-answer')?.focus(); },
  'journal-save': () => {
    const area = root.querySelector('#g-answer'), chapter = chapterOf(view.id);
    setDraft(game, area.dataset.question, area.value, chapter.id);
    if (!saveEntry(game, area.dataset.question, chapter.id)) {
      root.querySelector('#g-status').textContent = 'Здесь пока пусто. Напишите пару слов или нажмите «Ответить позже».';
      return area.focus();
    }
    leaveJournal(progressOf(game, chapter), chapter, game); persist(); journalIndex = null; render(); window.scrollTo(0, 0);
  },
  'journal-later': () => {
    const area = root.querySelector('#g-answer'), chapter = chapterOf(view.id);
    setDraft(game, area.dataset.question, area.value, chapter.id);
    answerLater(game, area.dataset.question, chapter.id);
    leaveJournal(progressOf(game, chapter), chapter, game); persist(); journalIndex = null; render(); window.scrollTo(0, 0);
  },
  'diary-edit': id => { flushDraft(); view.edit = id; render(); root.querySelector('textarea[data-question="' + CSS.escape(id) + '"]')?.focus(); },
  'diary-save': id => {
    flushDraft();
    if (saveEntry(game, id)) { view.edit = null; persist(); render(); }
    else root.querySelector('textarea[data-question="' + CSS.escape(id) + '"]')?.focus();
  },
  'diary-delete': id => { if (confirm('Удалить эту запись? Вернуть её не получится.')) { deleteEntry(game, id); persist(); render(); } },
  wipe: () => {
    if (!confirm('Удалить все записи дневника и прогресс игры в этом браузере?')) return;
    try { localStorage.removeItem(GAME_KEY); } catch { /* хранилище недоступно */ }
    game = freshGame(); battle = null; go({ name: 'menu' });
  },
};

root.addEventListener('click', event => {
  const target = event.target.closest('[data-act]');
  if (!target || !root.contains(target) || !target.dataset.act) return;
  if (target.matches('.g-log') && getSelection()?.toString()) return;
  const before = soundSnapshot();
  actions[target.dataset.act]?.(target.dataset.id, target);
  soundAfter(target.dataset.act, target.dataset.id, before);
});
// Браузер разрешает звук только после действия игрока; скрытая вкладка молчит.
addEventListener('pointerdown', () => sound.wake(), { capture: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) sound.pause(); else sound.wake(); });
root.addEventListener('input', event => {
  const area = event.target.closest('textarea[data-question]');
  if (!area) return;
  const status = root.querySelector('#g-status');
  clearTimeout(draftTimer);
  draftTimer = setTimeout(() => {
    setDraft(game, area.dataset.question, area.value, area.dataset.chapter); persist();
    if (status) status.textContent = storageOk ? 'Черновик сохранён' : 'Браузер не разрешил сохранить черновик';
  }, 250);
});
addEventListener('pagehide', flushDraft);
document.addEventListener('visibilitychange', () => { if (document.hidden) flushDraft(); });

async function boot() {
  try {
    [index, vocab, { skills }, { items }] = await Promise.all([json('./data/episodes.json'), json('./data/vocab.json'), json('./data/skills.json'), json('./data/items.json')]);
    // Без файла настроек звука игра остаётся рабочей: просто без фонов.
    [soundMap, yard,details] = await Promise.all([
      json('./data/sounds.json').catch(() => ({})),
      json('./data/yard.json').catch(() => null),
      json('./data/details.json').catch(()=>({}))
    ]);
    sound.configure({...soundMap,...prefs});
    const problems = validateVocab(vocab);
    for (const step of index.steps || []) if (step.layout === 'conversation') problems.push(...validateConversation(step, index));
    for (const step of index.steps || []) if (step.layout === 'loops') problems.push(...validateLoops(step, index));
    for (const step of index.steps || []) if (step.layout === 'windows' || step.layout === 'routes') problems.push(...validateWindows(step, index));
    await Promise.all(index.chapters.map(async item => {
      try {
        if (item.type === 'trial') {
          const trial = await json('./data/' + item.file);
          if (trial.id !== item.id || !trial.cards?.length) problems.push(item.id + ': испытание без карточек или с чужим id'); else trials.set(item.id, trial);
          return;
        }
        if (item.type === 'fight') {
          const fight = await json('./data/' + item.file), errors = validateFight(fight, skills);
          if (fight.id !== item.id) errors.push('id в файле не совпадает с episodes.json');
          if (errors.length) problems.push(...errors.map(e => item.id + ': ' + e)); else fights.set(item.id, fight);
          return;
        }
        const chapter = await json('./data/' + item.file), errors = validateChapter(chapter, vocab);
        if (chapter.id !== item.id) errors.push('id в файле не совпадает с episodes.json');
        if (errors.length) problems.push(...errors.map(e => item.id + ': ' + e)); else chapters.set(item.id, chapter);
      } catch (error) { problems.push(item.id + ': ' + error.message); }
    }));
    if (problems.length) console.warn('Ошибки в данных игры:\n' + problems.join('\n'));
    if (game.variant && !vocab.variants.some(v => v.id === game.variant && !v.locked)) game.variant = null;
    // После перезагрузки возвращаем игрока в незавершённую главу.
    const open = index.chapters.find(item => {
      const chapter = chapterOf(item.id), saved = game.chapters[item.id];
      return chapter && !isLocked(item, game) && saved && chapter.scenes[saved.scene] && chapter.scenes[saved.scene].type !== 'ending' && (saved.scene !== chapter.start || saved.line > 0 || Object.keys(saved.choices || {}).length > 0);
    });
    view = open && game.variant ? { name: 'play', id: open.id } : { name: 'menu' };
    // Незаконченный бой важнее: возвращаем игрока прямо в него, с тем же ходом.
    const fightItem = game.battle && index.chapters.find(item => item.id === game.battle.fight && item.type === 'fight');
    const resumed = fightItem && !isLocked(fightItem, game) && game.variant ? restoreBattle(game.battle, fights.get(fightItem.id)) : null;
    if (resumed) { battle = resumed; view = { name: 'fight', id: fightItem.id }; }
    else if (game.battle) { delete game.battle; persist(); }
    render();
  } catch (error) {
    root.innerHTML = '<main class="g-main"><h1>Игра не открылась</h1><p class="g-lead">' + h(error.message) + '. Откройте игру через локальный сервер, как описано в README.</p></main>';
  }
}
boot();

window.addEventListener('keydown',event=>{
  if(event.defaultPrevented||event.isComposing||event.repeat||event.ctrlKey||event.metaKey||event.altKey||document.querySelector('dialog[open]'))return;
  if(event.target.closest('textarea,input,select,[contenteditable]'))return;
  const key=event.code;
  if(key==='Escape'&&view.name!=='menu'){
    if(view.name==='fight'&&battle&&!battle.over){
      const pause=document.createElement('dialog');pause.className='yard-panel';
      pause.innerHTML='<form method="dialog"><h2>Пауза</h2><button class="g-btn g-primary">Продолжить</button></form>';
      pause.onclose=()=>pause.remove();document.body.append(pause);pause.showModal();return;
    }
    actions.menu();return;
  }
  if(view.name==='menu'&&['KeyJ','KeyI','KeyM'].includes(key)){
    event.preventDefault();actions[{KeyJ:'diary',KeyI:'bag',KeyM:'world'}[key]]();return;
  }
  if(view.name==='play'&&['Space','Enter'].includes(key)&&!event.target.closest('button,a,summary')){
    const next=root.querySelector('button.g-next');if(next){event.preventDefault();next.click()}
  }
});
