// Кадры: ресурс, подпись, заголовок, деталь, номер открывающей реплики.
export const morning = [
  ['scene-night-notebook','Вчера · 18:00','Сегодня точно нет.','Записал в заметки. Даже поставил точку.',2],
  ['scene-rain-stop','Вчера · 21:00','Только один раз.','Три слова. И у вечера уже другой план.',3],
  ['1-01-only-once','Утро','Три непрочитанных.','Верхнее от сестры. «Ты где? Мы ждали».',5],
  ['scene-morning-phone','У окна','С понедельника.','Точно. На мгновение становится тихо.',6],
  ['scene-night-notebook','Снова · 18:00','Сегодня точно нет.','Я открываю заметку. Она уже здесь. Даже точка на месте.',7]
];
export const replies = [
  ['Я это уже слышал.','А сколько раз ты мне отвечал?','voice'],
  ['Мне страшно.','Я знаю. Поэтому и говорю так тихо.','aloud'],
  ['Я всё контролирую.','Тогда зачем мы опять ведём этот разговор?','control'],
  ['Я не хочу отвечать.','','voice']
];
export const phone = {
  lock:['scene-morning-phone','Понедельник','Утро','3 непрочитанных'],
  messages:['1-01-only-once','Сообщения','Сестра','Ты где? Мы ждали'],
  calls:['scene-rain-stop','Журнал звонков','Сестра · вчера','Пропущенный. Помню, как загорался экран.'],
  photos:['scene-rain-stop','Фото','Та же остановка.',''],
  notes:['scene-night-notebook','Заметки','С понедельника.','Начну с понедельника.'],
  chat:['scene-kitchen','Я · внутренний голос','Всего один раз.','В этот раз всё будет по-другому.'],
  mirror:['scene-kitchen','Ванная','Кто со мной говорит?','Проведи по запотевшему стеклу.'],
  clear:['scene-kitchen','Ванная','Я знаю этот голос.','Он даже паузы делает там же, где я. Вопрос для себя можно выбрать позже, в дневнике главы.']
};
export const places = [
  ['scene-group','Группа','Кто-то отодвигает стул.','Здесь можно просто послушать.','step02-group','2-01-group'],
  ['scene-yard','Скамейка','Над крышкой термоса — пар.','Я молча освобождаю место рядом.','step02-bench','2-03-bench'],
  ['scene-night-notebook','Лена и Тимка','Карандаши катятся по столу.','На листе ещё есть место.','step02-lena','2-05-timka'],
  ['scene-river','Река','На ладони — гладкий камень.','Огни дрожат в воде. Можно не спешить с ответом.','step02-river','2-06-river'],
  ['scene-kitchen','Утро','Солнце касается края листа.','Рядом остывает чашка.','step02-morning','2-07-morning']
];
export function courtyardFrames(game) {
  return places.map(([art,name,line,detail,id,portrait]) => game.chapters[id]?.done
    ? [portrait,name+' · Воспоминание',line,detail,id] : [art,name,line,'',id]);
}
export function episode(game, step) {
  const chapters=game.chapters, frames=[];
  if (!chapters['trial01-trap']?.done || (step===2 && !chapters['step02-night']?.done)) return frames;
  if (chapters['step01-only-once']?.done) {
    frames.push(['scene-morning-phone','У окна','Три непрочитанных.','«Ты где? Мы ждали».']);
    if (replies[game.reelReply]) frames.push(['scene-kitchen','Мой ответ',replies[game.reelReply][0],'']);
  }
  const door=chapters['step01-door'];
  const choice=door?.done && door.choices?.['s2-porch.choice'];
  if (choice==='s2-porch.choice.enter' || choice==='s2-porch.choice.stay')
    frames.push(['1-07-door','Дверь',choice.endsWith('.enter')?'Я вошёл.':'Я остался снаружи.','']);
  if (step===1) frames.push(['1-09-trap','Первый шаг','Я замечаю повтор.','']);
  else frames.push(...courtyardFrames(game).filter(f=>chapters[f[4]]?.done).slice(0,5-frames.length));
  if (frames.length<2 || !chapters['step01-only-once']?.done) return [];
  frames.push(['scene-morning-phone',step===2?'Рассвет':'У окна',step===2?'Наступает новый день.':'Свет уже другой.','']);
  return frames;
}
