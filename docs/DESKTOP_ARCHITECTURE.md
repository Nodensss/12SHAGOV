# Архитектура
Браузер npm start → /game/. Electron desktop/main.cjs → yard://local/game/ из public (разработка) или dist (asar), без preload и IPC. Изоляция, запрет внешней сети, F11. Данные public/game/data, engine.js и battle.js общие. platform.js: локальные параметры и перенос через файл v1, разные хранилища. Записи открытые.
