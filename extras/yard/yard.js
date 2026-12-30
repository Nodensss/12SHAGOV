(()=>{
"use strict";
const files=["1-01-only-once.webp","1-02-foe-whisper.webp","1-03-stash.webp","1-04-foe-stash.webp","1-05-sister.webp","1-06-foe-company.webp","1-07-door.webp","1-08-foe-craving.webp","1-09-trap.webp","1-10-hope.webp","2-01-group.webp","2-02-stepanych.webp","2-03-bench.webp","2-04-lena.webp","2-05-timka.webp","2-06-river.webp","2-07-morning.webp","2-08-night.webp","2-09-backpack.webp","2-10-dawn.webp"];
const css=":host{display:block;color-scheme:dark;--bg:#0e1211;--ink:#f6f1e5;--dim:#b7bdb5;--gold:#e8c287;--line:#ffffff21;--serif:Georgia,'Times New Roman',serif;color:var(--ink);font:16px/1.45 Arial,sans-serif;isolation:isolate;text-align:left}\n*{box-sizing:border-box}button{background:none;color:inherit;padding:0;cursor:pointer;border:none;font:inherit;touch-action:manipulation;-webkit-tap-highlight-color:transparent}button:focus-visible{outline:2px solid var(--gold);outline-offset:2px}button:hover{color:#ffda92}svg{display:block;width:21px;height:21px;stroke:currentColor;stroke-width:1.6;fill:none;stroke-linecap:round;stroke-linejoin:round;flex:none}button,header,nav,.row,.pill,.brand,.meta,.steps,.mark,.bar,.quest,.trail,.chip{display:flex;align-items:center}button{justify-content:center;gap:8px}button:active{transform:scale(.97)}[hidden]{display:none!important}\n.app{width:100%;height:100vh;height:100dvh;background:var(--bg);position:relative;display:grid;grid-template-columns:52% 48%;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;padding:max(0px,env(safe-area-inset-top)) 0 max(0px,env(safe-area-inset-bottom))}\nheader{grid-column:2;padding:28px 8% 18px;gap:8px;z-index:3}\n.brand{font:23px var(--serif);letter-spacing:-.6px;gap:10px;margin-right:auto}.brand svg{color:var(--gold);width:32px;height:32px;stroke-width:1.3}\n.ico,.pill{min-width:42px;height:42px;border:1px solid var(--line);border-radius:50%;background:#141a19b8;backdrop-filter:blur(8px)}.pill{font-size:14px;padding:0 16px;border-radius:26px;font-weight:550}.pill svg{width:17px}\n.art{grid-column:1;grid-row:1/4;position:relative;isolation:isolate;overflow:hidden;display:grid;place-items:center;background:#080b09;touch-action:pan-y}.art:before{content:'';position:absolute;inset:-10%;background:var(--image) center/cover;filter:blur(24px) brightness(.42);z-index:-1}\n.frame{position:relative;flex:none;user-select:none;isolation:isolate}.frame>img,canvas,.glow{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.frame>img{display:block;mask-image:linear-gradient(to right,transparent,#000 6%,#000 94%,transparent)}.frame.in>img{animation:appear .6s ease-out both}@keyframes appear{from{opacity:.23}to{opacity:1}}\n.glow{mix-blend-mode:screen;background:radial-gradient(ellipse 20% 14% at var(--x) var(--y),var(--flame),transparent);animation:breathe 5s ease-in-out infinite alternate}@keyframes breathe{from{opacity:.14}to{opacity:.66}}\n.mark{position:absolute;transform:translate(-50%,-50%);width:46px;height:46px;border-radius:50%;color:#ffe0a6;z-index:2}.mark:active{transform:translate(-50%,-50%) scale(.91)}.mark b{width:26px;height:26px;border:1.4px solid currentColor;border-radius:100%;display:grid;place-items:center;background:#100e09aa;box-shadow:0 0 16px #fbc67170,inset 0 0 8px #fbc67130}.mark b:after{content:'';width:7px;height:7px;background:currentColor;transform:rotate(45deg);box-shadow:0 0 7px currentColor}.mark:before{content:'';position:absolute;width:26px;height:26px;border:1px solid currentColor;border-radius:100%;animation:ripple 3.2s ease-out infinite;animation-delay:var(--delay)}@keyframes ripple{0%{opacity:.8;transform:scale(.85)}75%,100%{opacity:0;transform:scale(1.7)}}\n.mark.done{color:#c9e6bf}.mark.done:before,.mark.done b:after{display:none}.mark.done svg{width:15px;height:15px}.mark.active b,.mark:hover b{background:#ffdf9c;color:#36230c;border-color:#fff1d2}.mark.active{z-index:3}.mark.active:before{animation:none;width:36px;height:36px}.art .view{position:absolute;bottom:20px;right:22px;z-index:4}.view svg{width:19px}.clear .mark,.clear .glow{display:none}\n.side{grid-column:2;grid-row:2;overflow:auto;scrollbar-width:thin;align-content:center;padding:12px 9%;background:radial-gradient(ellipse at 0% 50%,#39473524,transparent 70%)}\n.page{max-width:560px;margin:0 auto}.meta{color:var(--gold);letter-spacing:2px;font:bold 11px/1.4 Arial,sans-serif;text-transform:uppercase;gap:10px}.meta:before{content:'';width:25px;height:1px;background:currentColor}.meta .num{margin-left:auto;color:var(--dim);letter-spacing:1px;font-weight:500;white-space:nowrap;font-variant-numeric:tabular-nums}\nh1,h2,p{margin:0}h1{font:normal clamp(37px,4.2vw,68px)/1.07 var(--serif);letter-spacing:-.034em;text-wrap:balance;margin:22px 0 18px}p{font-size:clamp(16px,1.3vw,20px);color:#d0d4cc;line-height:1.65;white-space:pre-line}.quest{margin:30px 0 13px;color:var(--dim);font-size:13px;gap:7px}.quest svg{color:var(--gold);height:17px;width:17px}.trail{gap:8px;flex-wrap:wrap}.chip{padding:10px 15px;border:1px solid #b2bfa440;border-radius:10px;gap:10px;font-size:14px;color:#e3e3d8;background:#ffffff05}.chip i{width:7px;height:7px;transform:rotate(45deg);background:var(--gold)}.chip svg{width:14px;height:14px;color:#bbd7ad}.chip:hover,.ico:hover,.pill:hover{border-color:var(--gold)}.detail{display:flex;align-items:center;gap:10px;margin-top:24px}.detail .ico{flex-shrink:0}.act{min-height:46px;font-weight:600;font-size:15px;padding:10px 20px;background:#d6e0c3;color:#172014;border-radius:10px}.act:hover{background:#f1f5df;color:#172014}\nfooter{grid-column:2;grid-row:3;padding:10px 9% 34px}.bar{gap:10px;max-width:560px;margin:auto}.back,.next{height:54px;border-radius:13px;font-size:16px;font-weight:600}.back{background:#ffffff05;border:1px solid var(--line);width:54px;flex:none}.next{flex:1;background:linear-gradient(112deg,#f3d9a8,#dcb475);color:#211708;justify-content:space-between;padding:0 22px}.next:hover{background:#f8deb4;color:#211708}.bag{gap:6px;min-height:46px;color:#d4d7cb;font-size:14px;margin-right:10px}.bag svg{color:var(--gold)}.back:disabled{opacity:.3;cursor:default}\n.steps{gap:7px;max-width:560px;margin:22px auto 0}.steps button{position:relative;flex:1;aspect-ratio:4/5;border-radius:6px;overflow:hidden;background:#272c26;opacity:.5}.steps img{position:absolute;width:100%;height:100%;object-fit:cover}.steps button:hover,.steps button.current{opacity:1}.steps button.current:after{content:'';position:absolute;inset:0;border:2px solid var(--gold);border-radius:inherit}\ndialog{color:var(--ink);background:#121715;border:1px solid #ffffff27;padding:0;max-height:88vh;max-height:88dvh;max-width:94vw;width:540px;border-radius:22px;box-shadow:0 24px 70px #000b;overscroll-behavior:contain;scrollbar-width:thin}dialog::backdrop{background:#000a;backdrop-filter:blur(8px)}.sheet{padding:22px}.row{justify-content:space-between;gap:12px}h2{font:30px var(--serif)}.tabs{display:flex;gap:6px;margin:18px 0;background:#090e0c;border-radius:12px;padding:4px}.tabs button{flex:1;font-size:14px;padding:10px 2px;color:var(--dim);border-radius:9px}.tabs .selected{background:#303a32;color:#fff4d7}.grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}.tile{position:relative;isolation:isolate;border-radius:11px;overflow:hidden;aspect-ratio:1.58;border:1px solid var(--line);padding:10px;justify-content:flex-start;align-items:flex-end;text-align:left;font-size:14px;line-height:1.2;font-weight:550}.tile img,.tile:after{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 40%;z-index:-2}.tile:after{content:'';background:linear-gradient(transparent 25%,#030604f5);z-index:-1}.tile small{position:absolute;top:7px;left:8px;padding:3px 6px;background:#111b;border-radius:6px}.tile.current{border-color:var(--gold);color:var(--gold)}\n.sheet p{font-size:15px;line-height:1.52;margin:14px 0 18px}.item{width:100%;padding:10px 0;text-align:left;border-top:1px solid var(--line);justify-content:flex-start;gap:14px}.item img{width:50px;height:56px;object-fit:cover;border-radius:7px}.item small{font-size:12px;display:block;font-weight:400;color:var(--dim)}.item span{flex:1;font-size:16px;font-weight:600}.item svg{color:var(--gold)}.sheet .next{width:100%;margin-top:16px}.sheet .row+.item{margin-top:12px}\n.plain .art{position:absolute;inset:0}.plain{display:block}.plain .side,.plain footer,.plain header{display:none}.plain .view{bottom:max(15px,env(safe-area-inset-bottom))}.embedded{height:100%;min-height:120px;display:block}.embedded .art{position:absolute;inset:0}.embedded .view{display:none}\n@media(min-width:1500px){.app{grid-template-columns:54% 46%}}\n@media(max-height:710px) and (min-width:761px){header{padding-top:10px;padding-bottom:5px}footer{padding-bottom:12px}.steps{margin-top:14px}.quest{margin-top:15px}h1{margin:13px 0;font-size:36px}.steps button{aspect-ratio:1.5}.side{align-content:safe center}}\n@media(max-width:760px) and (orientation:portrait), (max-width:520px){\n.app:not(.embedded):not(.plain){display:flex;flex-direction:column;overflow:auto}.app:not(.plain) header{position:absolute;top:max(0px,env(safe-area-inset-top));left:0;right:0;padding:12px 16px 35px;background:linear-gradient(#050907db,transparent);pointer-events:none}.app header button{pointer-events:auto}.brand{font-size:20px;gap:7px;text-shadow:0 1px 5px #000}.brand svg{width:27px;height:27px}.pill{padding:0 12px}.art{flex:1 0 240px}.art .view{bottom:20px;right:16px}\n.app:not(.plain):not(.embedded) .art:after{content:'';pointer-events:none;position:absolute;inset:80% 0 0;background:linear-gradient(transparent,var(--bg))}.side{padding:5px 20px 10px;flex:none;overflow:visible;background:none}.meta{font-size:10px;letter-spacing:1.5px;gap:7px}.meta:before{width:15px}h1{font-size:clamp(28px,7.9vw,38px);margin:10px 0;letter-spacing:-.025em}p{font-size:15px;line-height:1.45}.quest{margin:12px 0 8px;font-size:12px}.chip{padding:7px 11px;font-size:13px;min-height:36px;gap:7px}.trail{gap:6px}.detail{margin-top:12px}.act{font-size:14px;min-height:42px;padding:8px 13px}footer{padding:6px 20px 16px}.back,.next{height:48px}.next{padding:0 15px;font-size:15px}.back{width:45px}.bag{margin-right:2px;font-size:13px}.bar{gap:8px}.steps{display:none}.sheet{padding:16px}.tile{font-size:13px}.tabs button{font-size:13px}.frame>img{mask-image:none}\n}\n@media(max-width:360px){.brand{font-size:18px}.pill{font-size:12px;padding:0 10px}.side{padding:3px 15px 8px}footer{padding:6px 15px 12px}.brand svg{width:23px}.app:not(.plain) header{padding:8px 12px 20px}.quest{margin-top:8px}.meta{font-size:9px}p{font-size:14px}h1{font-size:26px;margin:7px 0}.chip{font-size:12px;padding:6px 8px}.bar{gap:5px}.detail{margin-top:8px}.bag{font-size:12px}.next{font-size:14px}}\n@media(prefers-reduced-motion:reduce){*,:before,:after{animation:none!important;transition:none!important}}\n@supports not (aspect-ratio:1/1){\n.tile{height:110px}.steps button{height:56px}.bar>*+*,.tabs>*+*,header>*+*,.detail>*+*,.meta>*+*,.steps>*+*{margin-left:7px}.brand svg,.quest svg,.chip i,.chip svg,.pill svg,.bag svg,.item img{margin-right:7px}.chip{margin:0 6px 4px 0}.meta:before{margin-right:7px}.meta .num{margin-left:auto}.next{padding:0 12px}.side{display:flex;flex-direction:column}.page{margin:auto 0}.item svg{margin-left:8px}\n}\n.art:before{display:none}.fill{position:absolute;inset:-8%;background:var(--image) center/cover;filter:blur(19px) brightness(.53);pointer-events:none}\n.memory{position:absolute;left:16px;bottom:20px;min-height:40px;padding:0 15px;border:1px solid #fff4;border-radius:26px;background:#0b100fa6;backdrop-filter:blur(10px);font-size:13px;font-weight:550;z-index:4}\n.memory:before{content:'↶';font-size:19px;color:var(--gold);margin-right:3px}.past .memory{background:#e8c287;color:#1b150a}.past .memory:before{content:'↷';color:inherit}.past .mark,.past .glow,.clear .memory{display:none}\n.touch-light{display:block;position:absolute;pointer-events:none;background:radial-gradient(closest-side,#ffda8880,#ffbf5d28 50%,transparent);width:60%;height:44%;translate:-50% -50%;mix-blend-mode:screen;z-index:1}\n@supports not (translate:-50% -50%){.touch-light{margin-left:-30%;margin-top:-33%}}\n.embedded .memory{bottom:8px;left:8px;min-height:34px}.embedded .sheet h1{font-size:28px}.frame>img{-webkit-mask-image:linear-gradient(to right,transparent,#000 6%,#000 94%,transparent)}.clear .frame>img{-webkit-mask-image:none;mask-image:none}\n@media (max-width:760px){.frame>img{-webkit-mask-image:none}}\n@supports not (inset:0){\n .frame>img,.frame canvas,.glow,.steps img,.steps button.current:after,.tile img,.tile:after,.embedded .art,.plain .art{left:0;top:0;right:0;bottom:0}\n .fill{top:-8%;left:-8%;right:-8%;bottom:-8%}\n .app:not(.plain):not(.embedded) .art:after{top:80%;bottom:0;left:0;right:0}\n}\n";
const urls=files.map(f=>new URL("art/"+f,document.currentScript.src).href);
// Координаты в процентах исходного кадра. Точки: x, y, название, фрагмент, действие, результат, необязательная опора.
const scenes = [
['Только один раз','Вчера в шесть я решил, что сегодня обойдусь. К девяти уже торговался с собой. Теперь на телефоне три непрочитанных.', 'dust', [
[63,55,'Телефон','Лена, вчера в 21:14\n«Ты где? Мы ждали. Тимка не даёт резать торт без тебя».','Ответить честно','«Лен, я опять не пришёл. Мне стыдно. Можно я тебе позвоню?»'],
[18,27,'Двор','Внизу на скамейке сидит знакомый человек. Сначала я узнаю его старый термос. Потом вспоминаю имя. Марат.','Выйти подышать','На улице сыро. Марат сдвигает рюкзак, освобождая мне место.']]],
['Шёпот','Под вечер возвращается знакомый голос. Он говорит тихо и знает, на каких словах я обычно сдаюсь.', 'mist', [
[58,36,'Голос','«Всего один раз. До утра ещё далеко. Кто узнает?»','Вспомнить утро','Я снова вижу сообщение сестры. Вчера всё началось с тех же слов.'],
[20,80,'Красная нить','Перебираю пальцами узелок на запястье. Когда я успел так крепко сжать кулак?','Разжать ладонь','Сижу ещё минуту. Голос всё ещё здесь, но теперь я слышу и дождь.']]],
['Заначка','Я затеял уборку, чтобы занять руки. За книгами на верхней полке что-то шуршит.', 'dust', [
[52,62,'Спичечный коробок','«Просто пусть лежит. На чёрный день». Я отлично помню, как сам его сюда спрятал.','Отвести руку','Я отступаю от полки. На подоконнике завибрировал телефон.'],
[25,22,'Свет в окне','В отражении вижу, как долго стою с поднятой рукой. За это время в доме напротив загорелось три окна.','Отойти к окну','Нахожу бумажку с номером Марата. Цифры расплылись, но их ещё можно разобрать.']]],
['На чёрный день','Ночью коробок умещается на ладони, а мысль о нём занимает всю комнату.', 'ember', [
[40,41,'Хватка','Сколько раз я оставлял себе этот запас? И сколько раз он дожидался настоящей беды?','Сказать это вслух','«Я оставляю его, потому что собираюсь вернуться». От собственных слов становится тихо.'],
[88,61,'Человек в углу','Есть кому позвонить, но я уже минут десять придумываю первую фразу.','Набрать Марата','— У меня тут коробок.\n— Я слышу. Давай я побуду с тобой на связи.']]],
['Сестра','Лена пришла с контейнером еды. Мы сидим на кухне. Она расправляет на столе сложенный вчетверо лист.', 'dust', [
[79,49,'Фигура без лица','Тимка нарисовал свой день рождения. Все держатся за руки. Я стою с краю. «Он сказал, что забыл, как ты выглядишь».','Сохранить рисунок','Я разглаживаю сгибы. Дома повешу рисунок на холодильник.'],
[65,18,'Лена','Она спрашивает, куда ушли деньги на ремонт машины. У меня уже готов ответ про дорогие запчасти.','Рассказать про деньги','Машина так и стоит. Я впервые договариваю до конца. Лена молчит, потом ставит чайник.']]],
['Старая компания','Третье сообщение от Сиплого за вечер. «Заходи. Просто посидим, как раньше».', 'ember', [
[62,77,'Протянутая рука','Я помню, как легко было войти в этот подъезд. Пытаюсь вспомнить, когда мне удавалось уйти вовремя.','Ответить коротко','«Сегодня без меня». Кладу телефон экраном вниз.'],
[47,23,'Свет за спинами','Через арку видна дорожка к старому ЖЭКу. Марат говорил, там собираются в семь.','Свернуть во двор','До семи осталось десять минут. Я успеваю.']]],
['Дверь','Отсюда до крыльца десять шагов. Из приоткрытой двери тянет чаем. Кто-то внутри громко смеётся.', 'rain', [
[82,36,'Марат','Он замечает меня. Просто кивает, придерживая дверь плечом.','Подойти к Марату','«Я могу просто посидеть?» Он улыбается и показывает на свободный стул.'],
[55,58,'Ступени','Хочется дождаться, пока я буду точно готов. За спиной опять шумит знакомый двор.','Поставить ногу на ступеньку','Под подошвой скрипит песок. Теперь до двери рукой подать.']]],
['Тяга','В зеркале у неё моё лицо. Я знаю наизусть всё, что она сейчас скажет.', 'mist', [
[69,34,'Отражение','«Ты и правда думаешь, что несколько стульев тебя спасут?» От злости запотело стекло.','Прекратить спор','Я устал доказывать, что могу справиться один. Сегодня я скажу это людям.'],
[31,53,'Трещина','Смотрю на тонкую линию в стекле. За десять минут я так и не включил воду.','Открыть кран','Я слышу, как вода бьёт по эмали. В соседней квартире кто-то ходит. За стеной есть люди.']]],
['Капкан иллюзий','В голове крутятся две мысли. Одну я слышу годами. Другая пока звучит непривычно.', 'rain', [
[24,38,'«Теперь я осторожнее»','Каждый раз я меняю одно условие и надеюсь, что всё закончится иначе. Куда ведёт этот круг?','Узнать ловушку','Узнаю вчерашнее «только один раз». Вот за что цепляются зубья.'],
[34,59,'«Я могу попросить»','Я не справился один. Можно потратить ещё один вечер на спор с собой. А можно протянуть руку.','Попросить о помощи','«Побудь со мной». Я произношу это и делаю шаг через разрыв в кольце.']]],
['Признание','Слова застревают в горле. Кто-то ставит на пол кружку, чтобы лучше меня слышать.', 'dust', [
[53,44,'Росток','Я кладу ладонь на грудь. Под пальцами что-то едва шевелится. Два крошечных листка.','Заговорить','«Я столько раз пробовал сам. Мне нужна помощь». Я поднимаю глаза. Люди остались на местах.'],
[90,35,'Сосед по кругу','Марат держит эмалированную кружку обеими руками. Я жду, что он начнёт давать советы.','Прислушаться','«Знакомо», — тихо говорит он. Мне впервые за долгое время хватает одного слова.']]],
['Круг стульев','В семь я снова здесь. Сегодня впервые разглядываю людей. У каждого своя история, и все они поместились в одной комнате.', 'dust', [
[52,76,'Пустой стул','Его оставили у входа. Опоздавшему не нужно просить, чтобы ради него все подвинулись.','Оставить место','В прошлый раз это место было моим. Сегодня я встаю, чтобы открыть кому-то дверь.'],
[33,29,'Рядом','У парня в рабочей куртке звонит телефон. Он сбрасывает вызов и снова поворачивается ко мне.','Остаться до конца','Я уже знаю несколько имён. И помню, кто как смеётся.']]],
['Вера взаймы','Степаныч получил жетон за девять лет. Я пока с трудом представляю себе девять дней.', 'dust', [
[45,44,'Девять лет','«Я один раз сорок пытался. А тут получилось. Ты пока моей верой пользуйся. На двоих хватит».','Запомнить его слова','Жетон остался у Степаныча. С собой я забрал память о том, как спокойно он держал его в руке.','Люди рядом'],
[12,58,'Трость','Он ставит её к стулу, берёт чай и ждёт, пока я решусь спросить.','Спросить про первый год','«Первый год? Я тут молчал. Чай пил. Смотрел, у кого получается».']]],
['На скамейке','Термос у Марата всё тот же. Я спрашиваю, зачем мне возвращать здравомыслие, если я и так всё понимаю.', 'rain', [
[43,46,'Чай','«Ты же понимал, чем кончится. А потом всё равно шёл. Знакомо?» Я смотрю, как поднимается пар.','Кивнуть','Марат присаживается ближе. «Мне бы тогда хоть секунду между “хочу” и “делаю”».'],
[52,60,'Номер Марата','«Позвони сразу, как накроет. Пока мы говорим, ты уже не один на один с этой мыслью».','Сохранить номер','Вечером я проверяю, что будет, если набрать. Марат отвечает после второго гудка.','Звонок Марату']]],
['Воскресенье','Одиннадцатый день. Держу пакет печенья двумя руками, словно он весит килограммов десять.', 'dust', [
[35,39,'Печенье','Я три раза передумал у кассы. Вдруг Тимка такое не ест?','Протянуть пакет','Лена забирает печенье и отступает в сторону. «Заходи, чайник горячий».'],
[78,21,'У порога','Лена быстро, по привычке, вглядывается мне в лицо. Раньше я бы уже начал оправдываться.','Встретить взгляд','«Привет, Лен». На этот раз я пришёл, когда мы договорились.']]],
['Сегодня считается','Тимка выглядывает из-за двери. «Ты теперь будешь приходить? Или опять как тогда?»', 'dust', [
[73,54,'Большие уши','«Не знаю, Тим. Сегодня я пришёл». Он тянет к себе карандаши. Сначала рисует глаза, потом улыбку.','Посмотреть на рисунок','«Вот. Чтоб я не забыл». Теперь у меня самые большие уши во всей семье.','Рисунок Тимки'],
[53,33,'Чай с лимоном','Лена режет лимон и рассказывает про школу. Я всё жду большого разговора.','Помочь убрать со стола','«В следующий раз бери овсяное», — говорит Лена. Я про себя повторяю первые три слова.']]],
['Течение','Тамара говорит, что когда-то ей помогала река. Я сажусь рядом. Под мостом медленно движется тёмная вода.', 'water', [
[77,40,'Река','«Она текла до меня и будет течь после. Представляешь, хоть чем-то в этом мире мне можно не управлять».','Послушать воду','На другом берегу едут машины. Мы молчим, пока не гаснут их огни.'],
[60,70,'Мокрый камень','Лохматая дворняга кладёт на мой ботинок гладкий камешек. Смотрит, что я буду с ним делать.','Убрать в карман','Он холодит ладонь. Ночью, когда вокруг будет тихо, я вспомню шум воды.','Камень с набережной']]],
['Три строчки','Шесть сорок. Я проснулся сам. На столе лежит список всего, что я собирался исправить за неделю.', 'dust', [
[63,45,'Листок','К десятому пункту рука дрожит. Переворачиваю лист. А если записать только сегодняшний день?','Записать три дела','Встать. Поесть. В семь — дверь.\nВешаю листок на холодильник рядом с рисунком.','План на день'],
[76,42,'Завтрак','Раньше в этот час я только ложился. А сейчас над тарелкой поднимается пар.','Сесть за стол','Я ем горячую кашу, потом мою тарелку. Впереди ещё целый день.']]],
['Ночь без драки','Три часа ночи. Тяга садится на край кровати. Сегодня у неё почти ласковый голос.', 'mist', [
[61,32,'Пустота','«Ты убрал то, что занимало весь твой день. А взамен что? Стулья? Чай?»','Выслушать до конца','Я узнаю этот голос. Впервые мне не хочется с ним драться.'],
[34,43,'Два листка','Под ладонью шуршит ткань. Я вспоминаю, что в ногах кровати лежит рюкзак.','Включить лампу','Я тянусь за рюкзаком. Сейчас посмотрим, что у меня есть.']]],
['Что меня держит','Я вытряхиваю рюкзак на одеяло. Под лампой каждая вещь напоминает мне о ком-то.', 'dust', [
[26,39,'Телефон','Сейчас три часа. Марат точно спит. И всё же я помню слово «сразу».','Найти номер','Палец зависает над вызовом. Я уже знаю, кому могу позвонить.','Звонок Марату'],
[71,38,'Рисунок','У человека с краю теперь огромные уши. Провожу пальцем по сгибу бумаги.','Вспомнить Тимку','«Сегодня считается». Я слышу его голос даже здесь.','Рисунок Тимки'],
[50,58,'Камень','Ночь. Воды отсюда не видно, но я знаю, где она течёт.','Сжать в ладони','Камешек понемногу теплеет. Вспоминаю собаку и Тамару у моста.','Камень с набережной'],
[75,60,'Записка','Три строчки. Удивительно, что эта бумажка ещё цела.','Прочитать','Встать. Поесть. В семь — дверь. Я могу начать с этого и завтра.','План на день']]],
['До рассвета','Марат поднимает трубку после второго гудка. «Молодец, что набрал. Рассказывай». За окном уже сереет.', 'glass', [
[68,26,'В стекле','На секунду я узнаю в окне человека, который смотрит на улицу моими глазами.','Задержать взгляд','Тимка нарисовал мне лицо раньше, чем я сам смог его разглядеть.'],
[54,63,'Новый лист','Я так и не нашёл названия для того, что помогло мне этой ночью. Зато знаю, что оно есть.','Встретить утро','Встать. Поесть. В семь — дверь. А дальше мне предстоит решить, готов ли я довериться.']]]
];

// Один холст и события для демонстрации и встроенной иллюстрации.
class YardFrame extends HTMLElement {
 emit(type,detail={}){this.dispatchEvent(new CustomEvent('yard-'+type,{bubbles:true,composed:true,detail:{scene:this.sceneId,number:this.i+1,...detail}}))}
 effects(){cancelAnimationFrame(this.raf);const canvas=this.$('canvas');if(!canvas)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,canvas.width,canvas.height);
 this.frame.classList.toggle('still',document.hidden||!this.vis||!!this.dlg?.open||this.media.matches);
 if(document.hidden||!this.vis||this.media.matches||this.dlg?.open||this.fs||this.past||!this.isConnected)return;
 const k=this.effect,rain=k==='rain'||k==='glass',mist=k==='mist',water=k==='water',embers=k==='ember';
 const points=Array.from({length:rain?92:mist?8:40},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);let last=0;
 const draw=t=>{this.raf=requestAnimationFrame(draw);if(t-last<38)return;last=t;const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);t/=1000;
 for(const [x,y,z,phi] of points){let X=x*W,Y=y*H;
 if(rain){if(k==='glass'&&x<.58)continue;Y=(y+t*(.14+.26*z))%1*H;X=(x+1-Y/H*.05)%1*W;ctx.lineWidth=.45+z*.6;ctx.strokeStyle='rgba(195,215,222,'+(.10+z*.24)+')';ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X-1,Y+3+13*z);ctx.stroke()}
 else if(mist){X+=W*.16*Math.sin(.28*t+phi);Y=H*(.18+.46*y+.09*Math.sin(.43*t+phi));let r=W*(.1+.2*z),p=ctx.createRadialGradient(X,Y,0,X,Y,r);p.addColorStop(0,this.greenMist?'#aaffc513':'#ce92ff15');p.addColorStop(1,'#c38dee00');ctx.fillStyle=p;ctx.fillRect(X-r,Y-r,r*2,r*2)}
 else if(water){ctx.fillStyle='rgba(255,221,157,'+(.17+.16*Math.sin(t*2+phi))+')';ctx.fillRect(W*(.69+.3*x)+6*Math.sin(t+phi),H*(.39+.10*y),3+12*z,1)}
 else{Y=(y+1-(t*(.006+z*.025)*(embers?2:1))%1)*H;X+=9*Math.sin(t*.6+phi);ctx.fillStyle='rgba('+(embers?'255,138,62,':'255,225,164,')+(.24+.23*Math.sin(t+phi))+')';ctx.beginPath();ctx.arc(X,Y,.4+z*1.35,0,Math.PI*2);ctx.fill()}
 }};this.raf=requestAnimationFrame(draw)}
 illuminate(t){
 if(this.media.matches||!this.frame.animate)return;
 const glint=document.createElement('i');glint.className='touch-light';
 glint.style.left=t[0]+'%';glint.style.top=t[1]+'%';this.frame.append(glint);
 const a=glint.animate([{opacity:0,transform:'scale(.1)'},{opacity:.75,offset:.24},{opacity:0,transform:'scale(1.6)'}],{duration:1250,easing:'ease-out'});a.onfinish=()=>glint.remove();
 }
}

const paths={
leaf:'M12 21v-8M12 16Q2 16 3 6q9 0 9 10Zm0-4Q12 3 21 3q0 9-9 9Z M2 13a10 10 0 0 0 20 0',
grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
mute:'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',
audio:'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6M19 6q6 6 0 12',
bag:'M5 10a7 7 0 0 1 14 0v9q0 2-2 2H7q-2 0-2-2Z M9 4V3a3 2 0 0 1 6 0v1M8 21v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6 M10 9h4',
full:'M8 4H4v4m12-4h4v4M8 20H4v-4m12 4h4v-4',close:'M6 6l12 12M18 6 6 18',right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7-7-7 7 7 7',check:'M4 13l5 5L20 6',spark:'M12 1C11 9 9 11 1 12c8 1 10 3 11 11 1-8 3-10 11-11C15 11 13 9 12 1Z'};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const btn=(a,t,c='',l='')=>'<button type="button" class="'+c+'" data-a="'+a+'" '+(l?'aria-label="'+l+'" title="'+l+'"':'')+'>'+t+'</button>';
const flash={10:8,12:6,13:4,14:4,16:0,17:7,18:4,19:0};
const pad=n=>String(n).padStart(2,'0');
const key='yard-scenes-v1';
const items=[[11,0],[12,1],[14,0],[15,1],[16,0]];
const ids=files.map(f=>f.replace(/\.webp$/,''));
const gloss=[[62,53],[51,36],[51,60],[41,45],[57,46],[49,23],[78,19],[58,18],[84,14],[53,44],[70,10],[44,44],[44,43],[46,38],[69,53],[23,7],[76,37],[36,43],[82,15],[54,63]];
function soundscape(el){
 const AC=window.AudioContext||window.webkitAudioContext;
 if(!AC)return;
 const c=new AC(),src=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain();
 const b=c.createBuffer(1,c.sampleRate*4,c.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 src.buffer=b;src.loop=true;src.connect(f);f.connect(v);v.connect(c.destination);f.type='lowpass';v.gain.value=0;src.start();
 return {c,change(kind){let wet=['water','glass','rain'].includes(kind);f.frequency.setTargetAtTime(wet?1750:450,c.currentTime,.25);v.gain.setTargetAtTime(wet?.084:.06,c.currentTime,.3)},
 tap(){let a=c.createBufferSource(),g=c.createGain(),p=c.createBiquadFilter();a.buffer=b;p.frequency.value=720;a.connect(p);p.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.32,c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+.095);a.start();a.stop(c.currentTime+.1)}};
}
class Yard extends YardFrame{
 static get observedAttributes(){return ['scene']}
 constructor(){super();this.attachShadow({mode:'open'});this.onKey=this.onKey.bind(this);this.hide=()=>{if(this.audio){if(document.hidden)this.audio.c.suspend();else this.audio.c.resume().catch(()=>{})}this.effects()}}
 connectedCallback(){
 this.emb=this.localName==='yard-picture';this.$=s=>this.shadowRoot.querySelector(s);
 this.data={i:0,done:[]};this.fs=false;this.pick=-1;this.open=false;
 if(!this.emb&&!this.hasAttribute('ephemeral'))try{let v=JSON.parse(localStorage.getItem(key));if(v&&Number.isInteger(v.i)&&v.i>=0&&v.i<20&&Array.isArray(v.done))this.data=v}catch{}
 this.i=this.index(this.getAttribute('scene'))??this.data.i;
 this.shadowRoot.innerHTML='<style>'+css+'</style><div class="app '+(this.emb?'embedded':'')+'">'+
 (this.emb?'':'<header><div class="brand">'+icon('leaf')+'Свой путь</div>'+btn('sound',icon('mute'),'ico','Включить звуки')+btn('menu',icon('grid')+'Сцены','pill')+'</header>')+
 '<div class="art"><div class="fill"></div><div class="frame"><img draggable="false" alt=""><canvas aria-hidden="true"></canvas><div class="glow"></div><div class="spots"></div></div>'+btn('then','Вспомнить','memory')+btn('view',icon('full'),'ico view','Только картинка')+'</div>'+
 (this.emb?'':'<main class="side"><div class="page" aria-live="polite"></div></main><footer><div class="bar"></div><nav class="steps" aria-label="Кадры шага"></nav></footer>')+
 '<dialog aria-label="Подробности"><div class="sheet"></div></dialog></div>';
 this.el=this.$('.app');this.dlg=this.$('dialog');this.stage=this.$('.art');this.frame=this.$('.frame');
 if(this.clicked)this.shadowRoot.removeEventListener("click",this.clicked);this.clicked=e=>{if(this.emb)e.stopPropagation();const b=e.target.closest('button');if(b)this.handle(b.dataset.a);else if(e.target===this.dlg)this.dlg.close();else if(this.fs&&this.stage.contains(e.target))this.handle('view')};
 this.dlg.onclose=()=>{if(this.emb){this.pick=-1;this.marks()}this.effects()};
 this.shadowRoot.addEventListener("click",this.clicked);this.obs=new ResizeObserver(()=>this.fit());this.obs.observe(this.stage);
 this.media=matchMedia('(prefers-reduced-motion: reduce)');this.media.addEventListener('change',this.hide);
 this.vis=true;this.io=new IntersectionObserver(a=>{this.vis=a[0].isIntersecting;this.effects()});this.io.observe(this);
 document.addEventListener('visibilitychange',this.hide);
 if(!this.emb){document.addEventListener('keydown',this.onKey);
 this.stage.ontouchstart=e=>{this.start=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null};
 this.stage.ontouchend=e=>{if(!this.start||e.touches.length)return;let dx=e.changedTouches[0].clientX-this.start[0],dy=e.changedTouches[0].clientY-this.start[1];this.start=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)this.go(this.i+Math.sign(-dx))}}
 this.go(this.i);
 }
 disconnectedCallback(){this.obs?.disconnect();this.io?.disconnect();cancelAnimationFrame(this.raf);this.media?.removeEventListener('change',this.hide);document.removeEventListener('keydown',this.onKey);document.removeEventListener('visibilitychange',this.hide);this.audio?.c.close();this.audio=null}
 attributeChangedCallback(k,o,v){if(o!==v&&this.isConnected&&this.stage)this.go(this.index(v)??0)}
 index(v){if(!v)return null;const p=ids.indexOf(v);if(p>=0)return p;return Number.isInteger(+v)&&+v>=1&&+v<=20?+v-1:null}
 onKey(e){if(this.dlg.open||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
 if(e.key==='Escape'){if(this.fs)this.handle('view');else if(this.past)this.handle('then');else if(this.pick>=0)this.handle('cancel')}
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();this.go(this.i+(e.key==='ArrowRight'?1:-1))}}
 save(){if(this.emb||this.hasAttribute('ephemeral'))return;this.data.i=this.i;try{localStorage.setItem(key,JSON.stringify(this.data))}catch{}}
 get effect(){return this.row[2]}
 get greenMist(){return this.i===1}
 get sceneId(){return ids[this.i]}
 get row(){return scenes[this.i]}
 get supports(){let set=new Set();for(const k of this.data.done){const [i,j]=String(k).split('-');const a=scenes[i]?.[3]?.[j]?.[6];if(a)set.add(a)}return set}
 done(j){return this.data.done.includes(this.i+'-'+j)}
 go(i){if(!Number.isInteger(i)||i<0||i>19)return;if(this.dlg.open)this.dlg.close();this.frame.querySelectorAll('.touch-light').forEach(t=>t.remove());this.i=i;this.pick=-1;this.save();
 this.past=false;this.stage.classList.remove('past');this.$('.memory').hidden=!(i in flash);this.$('.memory').textContent='Вспомнить';const img=this.$('.frame img');img.alt=this.row[0];img.src=urls[i];this.stage.style.setProperty('--image','url("'+urls[i]+'")');
 this.frame.classList.remove('in');void this.frame.offsetWidth;this.frame.classList.add('in');
 let g=this.$('.glow').style;g.setProperty('--x',gloss[i][0]+'%');g.setProperty('--y',gloss[i][1]+'%');g.setProperty('--flame',this.row[2]==='mist'?'#9460ce75':'#ffc16877');
 this.render();this.fit();this.effects();this.audio?.change(this.row[2]);this.emit('scene');this.el.scrollTop=0}
 fit(){const w=this.stage.clientWidth,h=this.stage.clientHeight;if(!w||!h)return;
 const ratio=[1,3,5,7].includes(this.past?flash[this.i]:this.i)?1:2/3;
 const size=Math.min(w,h*ratio);this.frame.style.width=size+'px';this.frame.style.height=size/ratio+'px';
 const c=this.$('canvas');c.width=Math.round(size);c.height=Math.round(size/ratio)}
 marks(){this.$('.spots').innerHTML=this.row[3].map((p,j)=>'<button type="button" class="mark '+(this.done(j)?'done ':'')+(this.pick===j?'active':'')+'" style="left:'+p[0]+'%;top:'+p[1]+'%;--delay:-'+j*.86+'s" data-a="spot-'+j+'" aria-label="'+p[2]+'" title="'+p[2]+'"><b>'+(this.done(j)?icon('check'):'')+'</b></button>').join('')}
 detail(){const p=this.row[3][this.pick];const ok=this.done(this.pick);
 return '<h1>'+p[2]+'</h1><p>'+(ok?p[5]:p[3])+'</p><div class="detail">'+btn('cancel',icon('left'),'ico','Вернуться к кадру')+(ok?btn('cancel',icon('check')+(p[6]?'Опора найдена':'К сцене'),'act'):btn('do',p[4]+icon('right'),'act'))+'</div>'}
 render(){this.marks();if(this.emb){if(this.pick>=0)this.sheet(this.detail());return}
 const i=this.i,s=i<10?0:1,spots=this.row[3],count=spots.filter((p,j)=>this.done(j)).length;
 const meta='<div class="meta">Шаг 0'+(s+1)+' · '+(s?'Надежда':'Признание')+'<span class="num">'+pad(i%10+1)+' / 10</span></div>';
 this.$('.page').innerHTML=meta+(this.pick<0?'<h1>'+this.row[0]+'</h1><p>'+this.row[1]+'</p><div class="quest">'+icon('spark')+(count===spots.length?'Все детали открыты':count?'Открыто '+count+' из '+spots.length:'Коснись огоньков на картинке')+'</div><div class="trail">'+spots.map((p,j)=>btn('spot-'+j,(this.done(j)?icon('check'):'<i></i>')+p[2],'chip')).join('')+'</div>':this.detail());
 this.$('.side').scrollTop=0;
 this.$('.bar').innerHTML=btn('bag',icon('bag')+'Опоры '+this.supports.size+'/5','bag')+btn('prev',icon('left'),'back','Назад')+btn('next',(i===19?'Итоги':i===9?'Шаг 2':'Дальше')+icon('right'),'next');
 this.$('.back').disabled=i===0;
 if(this.tabSide===s){this.$('.steps').querySelectorAll('button').forEach((el,n)=>el.classList.toggle('current',n===i%10));return}this.tabSide=s;this.$('.steps').innerHTML=urls.slice(s*10,s*10+10).map((u,n)=>btn('go-'+(n+s*10),'<img src="'+u+'" alt="">',n===i%10?'current':'',scenes[n+s*10][0])).join('')}
 sheet(s){this.$('.sheet').innerHTML=s;if(!this.dlg.open)this.dlg.showModal();this.dlg.scrollTop=0;this.effects();this.$('dialog button')?.focus({preventScroll:true})}
 head(t){return '<div class="row"><h2>'+t+'</h2>'+btn('close',icon('close'),'ico','Закрыть')+'</div>'}
 menu(s){this.sheet(this.head('Сцены')+'<div class="tabs">'+['1. Признание','2. Надежда'].map((a,i)=>btn('tab-'+i,a,i===s?'selected':'')).join('')+'</div><div class="grid">'+urls.slice(s*10,s*10+10).map((u,j)=>{let n=j+s*10;return btn('go-'+n,'<img alt="" src="'+u+'"><small>'+pad(j+1)+'</small>'+scenes[n][0],'tile '+(n===this.i?'current':''))}).join('')+'</div>')}
 bag(end=false){const set=this.supports;
 this.sheet(this.head(end?'До рассвета':'Мои опоры')+'<p>'+(end?(set.size?'К утру я запомнил, что помогло мне продержаться эту ночь.':'За окном светает. Я вспоминаю, кто был рядом со мной на этой неделе.'):'Открывай детали второго шага. К каждой опоре можно вернуться, нажав на неё здесь.')+'</p>'+
 items.map(([i,j])=>{let p=scenes[i][3][j];return btn('item-'+i+'-'+j,'<img src="'+urls[i]+'" alt=""><span>'+p[6]+'<small>'+(set.has(p[6])?'В рюкзаке':'Открыть эпизод')+'</small></span>'+icon(set.has(p[6])?'check':'right'),'item')}).join('')+
 (end?btn('go-0','К началу истории'+icon('right'),'next'):'')+(!this.emb&&this.data.done.length?btn('reset','Сбросить находки','quest'):''));
 if(end)this.emit('end',{supports:[...set]})}
 handle(a){if(!a)return;const [k,p,q]=a.split('-');const n=+p;
 if(k!=='sound')this.audio?.tap();
 if(k==='then'||(this.past&&k!=='sound')){
 this.past=!this.past;
 this.stage.classList.toggle('past',this.past);this.$('.memory').textContent=this.past?'К настоящему':'Вспомнить';
 let j=this.past?flash[this.i]:this.i;
 const photo=this.$('.frame img');photo.src=urls[j];photo.alt=scenes[j][0];
 this.stage.style.setProperty('--image','url("'+urls[j]+'")');
 this.frame.classList.remove('in');void this.frame.offsetWidth;this.frame.classList.add('in');
 this.fit();this.effects();if(k==='then')return;
 }
 switch(k){
 case 'menu':this.menu(this.i<10?0:1);break;
 case 'tab':this.menu(n);break;
 case 'close':this.dlg.close();break;
 case 'bag':this.bag();break;
 case 'reset':this.sheet(this.head('Сбросить находки?')+'<p>Все отметки в этой истории исчезнут. Это не затронет дневник и прохождение в приложении.</p>'+btn('confirm','Сбросить','next')+btn('close','Отмена','quest'));break;
 case 'confirm':this.data.done=[];this.go(0);break;
 case 'go':this.go(n);break;
 case 'prev':this.go(this.i-1);break;
 case 'next':if(this.i<19)this.go(this.i+1);else this.bag(true);break;
 case 'view':this.fs=!this.fs;this.el.classList.toggle('plain',this.fs);this.stage.classList.toggle('clear',this.fs);this.$('.view').innerHTML=icon(this.fs?'close':'full');this.$('.view').setAttribute('aria-label',this.$('.view').title=this.fs?'Вернуться':'Только картинка');this.effects();break;
 case 'item':this.go(n);this.handle('spot-'+q);break;
 case 'spot':this.pick=this.pick===n?-1:n;this.render();if(this.pick>=0){this.emit('inspect',{point:n,label:this.row[3][n][2]});if(!this.emb)this.$('.act').focus({preventScroll:true})}break;
 case 'cancel':if(this.emb){this.dlg.close();break}this.pick=-1;this.render();break;
 case 'do':{if(this.pick<0)break;if(!this.done(this.pick))this.data.done.push(this.i+'-'+this.pick);this.save();let t=this.row[3][this.pick];this.illuminate(t);this.emit('action',{point:this.pick,label:t[4],support:t[6]||null});this.render();if(!this.emb)this.$('.act').focus({preventScroll:true});break}
 case 'sound':{const b=this.$('[data-a=sound]');if(this.audio){this.audio.c.close();this.audio=null}else{try{this.audio=soundscape(this);if(!this.audio)throw Error();this.audio.c.resume().catch(()=>{});this.audio.change(this.row[2])}catch{this.sheet(this.head('Звук недоступен')+'<p>Этот браузер не поддерживает воспроизведение звуков. Все сцены доступны без них.</p>');break}}b.innerHTML=icon(this.audio?'audio':'mute');b.setAttribute('aria-label',b.title=this.audio?'Выключить звуки':'Включить звуки');break}
 }}}
if(!customElements.get('yard-story'))customElements.define('yard-story',Yard);

// Только демо может листать воспоминания без проверки прохождения.
function demoPicture(id) {
  const i = ids.includes(id) ? ids.indexOf(id) : Number(id)-1;
  if (!scenes[i]) return null;
  const frame = n => ({title:scenes[n][0], points:scenes[n][3], effect:scenes[n][2],
    square:[1,3,5,7].includes(n), gloss:gloss[n], memory:ids[flash[n]]});
  return {id:ids[i], number:i+1, frame:frame(i), memory:i in flash ? frame(flash[i]) : null};
}

{const css=".glow{mix-blend-mode:screen;background:radial-gradient(ellipse 20% 14% at var(--x) var(--y),var(--flame),transparent);animation:breathe 5s ease-in-out infinite alternate}@keyframes breathe{from{opacity:.14}to{opacity:.66}}\n.mark{position:absolute;transform:translate(-50%,-50%);width:46px;height:46px;border-radius:50%;color:#ffe0a6;z-index:2}.mark:active{transform:translate(-50%,-50%) scale(.91)}.mark b{width:26px;height:26px;border:1.4px solid currentColor;border-radius:100%;display:grid;place-items:center;background:#100e09aa;box-shadow:0 0 16px #fbc67170,inset 0 0 8px #fbc67130}.mark b:after{content:'';width:7px;height:7px;background:currentColor;transform:rotate(45deg);box-shadow:0 0 7px currentColor}.mark:before{content:'';position:absolute;width:26px;height:26px;border:1px solid currentColor;border-radius:100%;animation:ripple 3.2s ease-out infinite;animation-delay:var(--delay)}@keyframes ripple{0%{opacity:.8;transform:scale(.85)}75%,100%{opacity:0;transform:scale(1.7)}}\n.mark.done{color:#c9e6bf}.mark.done:before,.mark.done b:after{display:none}.mark.done svg{width:15px;height:15px}.mark.active b,.mark:hover b{background:#ffdf9c;color:#36230c;border-color:#fff1d2}.mark.active{z-index:3}.mark.active:before{animation:none;width:36px;height:36px}.art .view{position:absolute;bottom:20px;right:22px;z-index:4}.view svg{width:19px}.clear .mark,.clear .glow{display:none}\n.touch-light{display:block;position:absolute;pointer-events:none;background:radial-gradient(closest-side,#ffda8880,#ffbf5d28 50%,transparent);width:60%;height:44%;translate:-50% -50%;mix-blend-mode:screen;z-index:1}\n:host { display:flex; flex-direction:column; min-height:0; color:#f8f3e7; background:#101713; --gold:#f2cb89; }\n* { box-sizing:border-box; }\n[hidden] { display:none !important; }\nbutton { font:inherit; font-size:.86rem; font-weight:600; line-height:1.2; color:inherit; background:#24312a; border:1px solid #49594d; padding:8px 13px; border-radius:24px; cursor:pointer; touch-action:manipulation; min-height:44px; }\nbutton:focus-visible { outline:3px solid var(--gold); outline-offset:1px; }\n.art { position:relative; flex:1; min-height:0; display:grid; place-items:center; overflow:hidden; background:radial-gradient(ellipse,#344037,#0c100e); }\n.frame { position:absolute; user-select:none; isolation:isolate; }\n.frame>img,canvas,.glow,.spots { position:absolute; inset:0; width:100%; height:100%; }\n.frame>img,canvas,.glow { pointer-events:none; }\n.frame>img { display:block; border-radius:5px; }\n.mark { padding:0; border:none; display:grid; place-items:center; background:none; }\n.mark.done b::after { display:block; content:'✓'; width:auto; height:auto; transform:none; background:none; box-shadow:none; }\n.mark.done b { color:#b9edb7; }\n.frame.still *, .frame.still *::before { animation-play-state:paused; }\n.frame.past .glow { display:none; }\n.panel { padding:6px 16px max(14px,env(safe-area-inset-bottom)); background:#172019; border-top:1px solid #444d3f; }\n.toolbar, .actions, .labels { display:flex; align-items:center; gap:7px; }\n.toolbar { justify-content:space-between; min-height:46px; }\nstrong { font:normal 1.28rem/1.16 Georgia,serif; }\n.memory { font-size:.8rem; color:var(--gold); border:0; background:none; padding-inline:4px; white-space:nowrap; }\n.memory::before { content:'↶ '; }\n.labels { flex-wrap:wrap; margin-top:5px; }\n.labels button::before { content:'◆'; margin-right:6px; color:var(--gold); font-size:.7rem; }\n.labels button.done::before { content:'✓'; color:#b9edb7; }\np { margin:0 0 12px; color:#e4e6dc; font-size:.94rem; line-height:1.43; white-space:pre-line; }\n.act { color:#20190f; background:var(--gold); border:0; flex:1; }\n.actions button { padding:8px 11px; }\n@media(max-height:600px) {\n  .panel { padding:4px 10px max(8px,env(safe-area-inset-bottom)); }\n  strong { font-size:1.13rem; }\n  button { font-size:.79rem; padding:6px 10px; }\n  p { font-size:.87rem; line-height:1.35; }\n}\n@media(prefers-reduced-motion:reduce) { *, *::before { animation:none !important; transition:none !important; } }\n.frame{transition:transform .65s ease}.frame.zoomed{transform:scale(1.13)}.mark:hover,.mark:focus-visible{filter:drop-shadow(0 0 8px #fff3ae);cursor:zoom-in}\n@media(prefers-reduced-motion:reduce){.frame.zoomed{transition:none;transform:none}}\n";
// Встраиваемый yard-picture. Для игры доступные воспоминания задаёт только вызывающий экран.
const artURL = new URL('art/', document.currentScript.src);
const pictureUrl = id => new URL(id + '.webp', artURL).href;
class YardPicture extends YardFrame {
  static get observedAttributes() { return ['scene']; }

  constructor() {
    super();
    this.attachShadow({mode:'open'});
    this.$ = selector => this.shadowRoot.querySelector(selector);
    this.shadowRoot.innerHTML = `<style>${css}</style>
      <div class="art"><div class="frame"><img draggable="false" alt="">
        <canvas aria-hidden="true"></canvas><div class="glow"></div><div class="spots"></div>
      </div></div>
      <div class="panel">
        <div class="toolbar"><strong></strong><button class="memory" hidden></button></div>
        <div class="labels"></div>
        <div class="detail" hidden><p aria-live="polite"></p>
          <div class="actions"><button class="cancel">К деталям</button><button class="act"></button></div>
        </div>
      </div>`;
    this.frame = this.$('.frame');
    this.stage = this.$('.art');
    this.done = new Set();
    this.media = matchMedia('(prefers-reduced-motion: reduce)');
    if (document.documentElement.dataset.motion === "off" || document.documentElement.dataset.quality === "low") {this.media={matches:true,addEventListener(){},removeEventListener(){}};this.shadowRoot.querySelector("style").textContent+="*{animation:none!important;transition:none!important}.frame.zoomed{transform:none}";}
    this.hide = () => this.effects();
    this.shadowRoot.addEventListener('click', event => {
      event.stopPropagation();
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.point != null) this.inspect(Number(button.dataset.point), button);
      else if (button.matches('.memory')) this.show(!this.past);
      else if (button.matches('.cancel')) this.resetDetail();
      else if (button.matches('.act')) this.act();
    });
  }

  connectedCallback() {
    this.vis = false;
    this.io = new IntersectionObserver(([entry]) => { this.vis = entry.isIntersecting; this.effects(); });
    this.io.observe(this);
    this.obs = new ResizeObserver(() => this.fit());
    this.obs.observe(this.stage);
    this.media.addEventListener('change', this.hide);
    document.addEventListener('visibilitychange', this.hide);
    this.load();
  }

  disconnectedCallback() {
    this.io.disconnect();
    this.obs.disconnect();
    this.media.removeEventListener('change', this.hide);
    document.removeEventListener('visibilitychange', this.hide);
    cancelAnimationFrame(this.raf);
  }

  attributeChangedCallback() { if (this.isConnected) this.load(); }

  load() {
    const id = this.getAttribute('scene');
    const config = this.config || demoPicture(id);
    if (!config) return;
    this.sceneId = config.id;
    this.i = config.number - 1;
    this.current = config.frame;
    this.memory = config.memory;
    this.greenMist = this.i === 1;
    this.effect = this.current.effect;
    this.done.clear();
    this.show(false);
    this.emit('scene');
  }

  show(past) {
    this.past = past;
    this.pick = -1;
    const frame = past ? this.memory : this.current;
    const img = this.$('img');
    img.onerror = () => {
      if (this.past) { this.memory = null; this.show(false); }
      else this.emit('error');
    };
    img.alt = frame.title;
    img.src = pictureUrl(past ? this.current.memory : this.sceneId);
    this.frame.classList.toggle('past', past);
    this.frame.style.setProperty('--x', frame.gloss[0] + '%');
    this.frame.style.setProperty('--y', frame.gloss[1] + '%');
    this.frame.style.setProperty('--flame', frame.effect === 'mist' ? '#9460ce75' : '#ffc16877');
    this.$('.memory').hidden = !this.memory;
    this.$('.memory').textContent = past ? 'К настоящему' : 'Вспомнить';
    this.$('strong').textContent = frame.title;
    this.$('.detail').hidden = true;
    this.$('.labels').hidden = past;
    this.$('.spots').replaceChildren();
    this.$('.labels').replaceChildren();
    if (!past) this.marks();
    this.fit();
    this.effects();
  }

  fit() {
    if (!this.current) return;
    const {clientWidth:w, clientHeight:h} = this.stage;
    const ratio = (this.past ? this.memory : this.current).square ? 1 : 2/3;
    const width = Math.min(w, h*ratio);
    this.frame.style.width = width + 'px';
    this.frame.style.height = width/ratio + 'px';
    const canvas = this.$('canvas');
    canvas.width = Math.round(width);
    canvas.height = Math.round(width/ratio);
  }

  marks() {
    this.current.points.forEach(([x,y,label], j) => {
      const pin = document.createElement('button');
      pin.className = 'mark';
      pin.style.left = x + '%';
      pin.style.top = y + '%';
      pin.style.setProperty('--delay', -j*.86 + 's');
      pin.setAttribute('aria-label', label);
      pin.title = label;
      pin.append(document.createElement('b'));
      this.$('.spots').append(pin);
      const chip = document.createElement('button');
      chip.textContent = label;
      this.$('.labels').append(chip);
      for (const button of [pin,chip]) {
        button.dataset.point = j;
        button.classList.toggle('done', this.done.has(j));
      }
    });
  }

  inspect(j, origin) {
    this.origin = origin;
    this.pick = j;
    this.frame.style.transformOrigin = this.current.points[j].slice(0,2).map(n=>n+"%").join(" ");
    this.frame.classList.add("zoomed");
    const point = this.current.points[j];
    this.$('.labels').hidden = true;
    this.$('.detail').hidden = false;
    this.$('.memory').hidden = true;
    this.$('strong').textContent = point[2];
    this.$('.spots').querySelectorAll('button').forEach((b,k) => b.classList.toggle('active', j === k));
    this.emit('inspect', {point:j, label:point[2]});
    this.detail();
  }

  detail() {
    const point = this.current.points[this.pick], done = this.done.has(this.pick);
    this.$('p').textContent = point[done ? 5 : 3];
    this.$('.act').hidden = done;
    this.$('.act').textContent = point[4];
    this.$(done ? '.cancel' : '.act').focus({preventScroll:true});
  }

  act() {
    const j = this.pick, point = this.current.points[j];
    if (!point || this.done.has(j)) return;
    this.done.add(j);
    this.illuminate(point);
    this.shadowRoot.querySelectorAll('[data-point="'+j+'"]').forEach(b => b.classList.add('done'));
    this.emit('action', {point:j, label:point[4], support:point[6] || null});
    this.detail();
  }

  resetDetail() {
    this.frame.classList.remove("zoomed");
    this.pick = -1;
    this.$('.labels').hidden = false;
    this.$('.detail').hidden = true;
    this.$('.memory').hidden = !this.memory;
    this.$('strong').textContent = this.current.title;
    this.$('.active')?.classList.remove('active');
    this.origin.focus({preventScroll:true});
  }
}
if (!customElements.get('yard-picture')) customElements.define('yard-picture', YardPicture);
}
})();