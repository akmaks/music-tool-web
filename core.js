// All the logic of the trainer, no DOM: pure functions, input → data. Rules and examples: docs/SPEC.md.
// Loaded by the page as a plain script (window.core) and by Node tests through require().
;(function (root, make) {
  /* node:coverage ignore next 2 */ // the browser side of the loader cannot run in Node
  if (typeof module === 'object') module.exports = make()
  else root.core = make()
})(globalThis, function () {
  'use strict'
  /** [E-1] Every text of the interface, in both languages. */
  const STR = {
    ru: {
      exportFile: 'Экспорт', importFile: 'Импорт', imported: 'Прогресс из файла добавлен', foreign: 'Это не файл прогресса music-tool. Здесь всё осталось как было.',
      newer: 'Файл из более новой версии. Перезапусти приложение с интернетом и повтори.', unread: 'Не получилось добавить. Здесь всё осталось как было.', unsent: 'Файл не сохранился. Попробуй ещё раз.',
      stats: 'Прогресс', period: 'Период', days: '14 дней', weeks: '12 недель', right: 'Верно с первого раза', pace: 'Скорость от цели', time: 'Время', percent: '\u00a0%', min: 'мин',
      spots: 'Слабые места', noSpots: 'Слабых мест нет', spotsRound: 'Подход', spotsGo: 'Подход · до 3 минут', spotsEarGo: 'Подход со слухом', mended: (n, of) => `Исправлено слабых мест: ${n} из ${of}`, left: 'Осталось', mistakes: 'Ошибки', repeat: 'Повторить', repeatAll: 'Повторить ошибки', corrected: (n, of) => `Исправлено ошибок: ${n} из ${of}`, lessons: 'Уроки', why: { miss: 'ошибки', slow: 'медленно', off: 'неточно' }, ways: { '+': 'вверх', '-': 'вниз', '=': 'вместе' }, firstNote: 'первая нота',
      day: 'Тренировка дня', dayGo: 'Тренировка дня · 3 минуты', withEar: 'Со слухом', dayEarGo: 'Тренировка дня со слухом',
      notes: 'Ноты', read: 'Читаю', write: 'Пишу', treble: 'Скрипичный ключ', bass: 'Басовый ключ', names: 'Названия нот', sound: 'Звук',
      start: 'Начать', back: 'Назад', again: 'Ещё раз', next: 'Дальше', home: 'К урокам', toList: 'К списку', sec: 'с', which: 'Какая это нота?', put: 'Поставь ноту на стан',
      passed: 'Урок пройден', almost: 'Ещё немного', goal: (hits, of, sec) => `Цель: ${hits} из ${of}, до ${sec} с на ответ`, weak: 'Повторить',
      anchors: 'Три опорные ноты', octave: 'Октава целиком', stave: 'Весь стан', ledger: 'Добавочные линейки', signs: 'Диезы и бемоли', one: 'Одна нота',
      octaves: { 2: 'большая октава', 3: 'малая октава', 4: 'первая октава', 5: 'вторая октава', 6: 'третья октава' },
      t1: 'Завиток ключа отмечает соль — вторую линейку снизу. От неё и от двух до отсчитывают остальные ноты.',
      t2: 'Ноты идут подряд: линейка, промежуток, снова линейка.',
      t3: 'После си всё повторяется: снова до, ре, ми, фа, соль.',
      t4: 'Не хватило стана — ноту пишут на коротких добавочных линейках.',
      byVoice: 'Отвечать голосом', relearn: 'Записать слова заново', myWords: 'Мои слова', learnAgain: 'Сначала', learned: 'Готово, слова записаны', sayWord: 'Скажи это слово', allowMic: 'Разреши микрофон',
      learnTip: 'Один раз скажи каждое слово так, как будешь отвечать. Запись остаётся на этом телефоне.', noMic: 'Микрофон недоступен. Отвечай кнопками.', noMicLearn: 'Микрофон недоступен. Разреши его в настройках и повтори.',
      sayNote: 'Назови ноту вслух', saySign: 'Скажи вслух: нота, пауза, знак', unheard: 'Не расслышал, повтори', saidWrong: (said, right) => `Не ${said}, а ${right}. Повтори вслух`, toKeys: 'Ответить кнопками',
      signNames: { '-1': 'бемоль', 0: 'без знака', 1: 'диез' }, t5: '♯ — диез, поднимает ноту на полтона, ♭ — бемоль, опускает. Выбери ноту и знак. Знака нет — нажми «без знака».',
      b1: 'Две точки ключа стоят вокруг линейки фа — четвёртой снизу. От неё и от двух до отсчитывают остальные ноты.',
      tw1: 'Октава начинается с до. Здесь до первой, второй и третьей октавы. Веди палец по стану и отпусти — нота встанет.',
      bw1: 'Октава начинается с до. Здесь до большой, малой и первой октавы. Веди палец по стану и отпусти — нота встанет.',
      w2: 'Знак пишут слева от ноты, на той же высоте. Сначала нажми знак, потом поставь ноту.',
      major: 'Ключевые знаки: мажор', minor: 'Ключевые знаки: минор', tones: { major: 'мажор', minor: 'минор' },
      whichKey: { major: 'Какой это мажор?', minor: 'Какой это минор?' }, putSigns: 'Расставь ключевые знаки', undo: 'Убрать последний знак', ready: 'Готово',
      kmajor: 'Без знаков — до мажор. От других нот те же тоны и полутоны дают только знаки. Тоника — ступень после последнего диеза или предпоследний бемоль.',
      kminor: 'По одним знакам есть и мажор, и минор: его тоника на две ступени ниже. Без знаков: до мажор, вниз си, ля — ля минор.',
      wmajor: 'Диезы: фа, до, соль, ре, ля, ми. Бемоли: си, ми, ля, ре, соль, до. Порядок и места всегда такие. Выбери ♯ или ♭, расставь знаки, нажми «Готово».',
      wminor: 'Знаки минора — как у мажора двумя ступенями выше. Си минор: вверх до, ре — два диеза, как в ре мажоре.',
      majorScale: 'Гаммы: мажор', minorScale: 'Гаммы: минор', putScale: 'Поставь ноты гаммы на стан',
      smajor: 'Ноты идут подряд вверх до следующей тоники: тон, тон, полутон, тон, тон, тон, полутон. Первая уже стоит. Знаки — те же, что в ключе. Нажми знак, потом поставь ноту.',
      sminor: 'Натуральный минор: тон, полутон, тон, тон, полутон, тон, тон. Первая нота уже стоит. Знаки — те же, что в ключе. Нажми знак, потом поставь ноту.',
      steps23: 'Секунды и терции', steps45: 'Кварты и квинты', steps67: 'Сексты и септимы', triads: 'Трезвучия: мажор и минор', triads4: 'Трезвучия: все четыре',
      shapes: { m2: 'малая секунда', M2: 'большая секунда', m3: 'малая терция', M3: 'большая терция', P4: 'чистая кварта', A4: 'увеличенная кварта',
        d5: 'уменьшённая квинта', P5: 'чистая квинта', m6: 'малая секста', M6: 'большая секста', m7: 'малая септима', M7: 'большая септима', P8: 'чистая октава', TT: 'тритон',
        maj: 'мажорное трезвучие', min: 'минорное трезвучие', dim: 'уменьшённое трезвучие', aug: 'увеличенное трезвучие' },
      up: (name) => `вверх от ${name}`, putUp: 'Поставь ноты вверх от данной',
      s23: 'Нижняя нота уже стоит, поставь верхнюю. Секунда — соседняя ступень: малая — полутон, большая — тон. Терция — через ступень: малая — полтора тона, большая — два.',
      s45: 'Кварта — четвёртая ступень, считая данную, квинта — пятая. Чистая кварта — два с половиной тона, чистая квинта — три с половиной. Увеличенная кварта и уменьшённая квинта — по три тона.',
      s67: 'Считай от октавы вниз: большая септима ниже её на полутон, малая — на тон, большая секста — на полтора тона, малая — на два.',
      c2: 'Нижняя нота уже стоит, дальше две терции вверх: все ноты на линейках или все в промежутках. Мажорное: большая терция, потом малая. Минорное: малая, потом большая.',
      c4: 'Уменьшённое трезвучие — две малые терции, увеличенное — две большие. Мажорное и минорное тоже встретятся.',
      dots: 'Ноты с точкой', ties: 'Лига', missingDots: 'С точками', dotted: 'с точкой', tapDots: 'Точки', tapTies: 'Лиги', tapSync: 'Синкопы', tapTriplets: 'Триоли',
      groups: '5/4 и 7/8', whichGroups: 'Какие здесь группы?', tapFive: '5/4', tapSeven: '7/8',
      m7: 'Доли собраны в группы по две и по три. 5/4 — пять четвертей: 3+2 или 2+3. 7/8 — семь восьмых: одна группа из трёх и две из двух. Нота и ребро через границу групп не тянутся.',
      e3: 'Самый низкий звук — начало такта. В 5/4 пять ровных ударов, вторая группа начинается чуть ниже остальных. В 7/8 ударов три, один длиннее: в нём три восьмые. Нажми на такт — он прозвучит.',
      p9: 'Пять ровных долей в двух группах: 3+2 или 2+3. Кружки стоят так же, а вторая группа начинается звуком пониже. Считай: «раз-два-три, раз-два».',
      p10: 'Метроном отмечает группы, поэтому удары неровные: две восьмые — короткий, три — длинный. Считай восьмые: «раз-два, раз-два, раз-два-три».',
      v4: 'Точка прибавляет к ноте её половину. Четверть с точкой — это доля и ещё полдоли.',
      v5: 'Лига между нотами одной высоты делает из двух нот одну длинную. Сложи их доли.',
      m6: 'Точка прибавляет к ноте её половину. Четверть с точкой и восьмая — вместе две доли, восьмая с точкой и шестнадцатая — одна.',
      p5: 'После четверти с точкой восьмая попадает между ударами метронома: «раз, два-и». В 6/8 четверть с точкой — это целая доля.',
      p6: 'Под лигой удар один — на первой ноте. На второй не стучи, но считай её доли.',
      p7: 'Синкопа: нота начинается на слабом месте и тянется через сильное. Считай «раз-и, два-и»: метроном щёлкнет, а ты ждёшь.',
      p8: 'Триоль — три ровные восьмые на месте двух, над ними цифра 3. Первая — вместе с метрономом, все три — за одну долю.',
      hearing: 'Слух', compare: 'Выше или ниже', far: 'Квинта и шире', near: 'Терции и кварта', close: 'Тон и полутон', whichHigher: 'Второй звук выше или ниже?', heights: ['Выше', 'Одинаково', 'Ниже'],
      h1: 'Звучат два звука подряд. Сравни второй с первым: выше он, ниже или такой же. Здесь они далеко друг от друга. Нажми на пару — она прозвучит.',
      h2: 'Теперь звуки ближе: от полутора тонов до двух с половиной. Пропой про себя первый и проверь, куда сдвинулся второй.',
      h3: 'Самые близкие соседи: тон и полутон. Полутон легко принять за тот же звук — не спеши, пару можно послушать ещё раз.',
      degrees: 'Ступени', stable: 'Мажор: 1, 3, 5', lower: 'Мажор: от 1 до 5', seven: 'Мажор: все семь', lowerMinor: 'Минор: от 1 до 5', sevenMinor: 'Минор: все семь', whichDegree: 'Какая это ступень?',
      d1: 'Четыре аккорда показывают тональность, потом звучит одна нота. 1 — тоника, на ней всё успокаивается. 3 и 5 — остальные звуки её аккорда. Нажми на стан — прозвучит.',
      d2: '2 и 4 неустойчивы: 2 тянет вниз к тонике, 4 — вниз к третьей. Допой про себя до тоники и сосчитай шаги.',
      d3: '6 тянет вниз к пятой, 7 — вверх к тонике, до неё полутон. Седьмая звучит острее всех.',
      d4: 'В миноре третья ступень на полтона ниже, чем в мажоре. 1, 4 и 5 — на тех же местах, 2 — вплотную к третьей.',
      d5: '6 — на полтона выше пятой и тянет к ней. 7 здесь натуральная, на тон ниже тоники, а в каденции звучит повышенная.',
      intervals: 'Интервалы', upWide: 'Вверх: ч4, ч5, ч8', upFifth: 'Вверх: до квинты', upAll: 'Вверх: все', downWide: 'Вниз: ч4, ч5, ч8', downFifth: 'Вниз: до квинты', downAll: 'Вниз: все',
      bothWide: 'Вместе: ч4, ч5, ч8', bothFifth: 'Вместе: до квинты', bothAll: 'Вместе: все', whichInterval: 'Какой это интервал?',
      sizes: ['м2', 'б2', 'м3', 'б3', 'ч4', 'тритон', 'ч5', 'м6', 'б6', 'м7', 'б7', 'ч8'],
      i1: 'Два звука подряд, второй выше. ч — чистая: ч4 — кварта, ч5 — квинта, ч8 — октава. Октава — та же нота, только выше. Квинта просторная, кварта — как призыв в начале гимна. Нажми на стан — прозвучит.',
      i2: 'м — малая, б — большая. Секунды — соседние ступени: полутон и тон. С терции начинается аккорд: с малой — минорный, с большой — мажорный.',
      i3: 'Широкие меряй от знакомых: м6 — полутон над квинтой, б6 — тон; м7 — тон до октавы, б7 — полутон. Тритон — ровно между квартой и квинтой.',
      i4: 'Теперь второй звук ниже. Пропой пару про себя наоборот, снизу вверх, — и узнаешь знакомый интервал.',
      i5: 'Секунды вниз — шаг гаммы к тонике. Малая терция вниз — «ку-ку», большая чуть шире и светлее.',
      i6: 'Широкие вниз меряй так же: м6 — на полутон дальше квинты, б7 — полутон не доходит до октавы. Тритон — между квартой и квинтой.',
      i7: 'Оба звука сразу. Октава сливается почти в один звук, квинта ровная и пустая, кварта чуть напряжённее. Пропой про себя нижний звук, потом верхний.',
      i8: 'Секунды трутся, малая — резче всех. Терции мягкие: малая темнее, большая светлее.',
      i9: 'Сексты мягкие, как терции, но шире. Септимы резкие: большая режет слух, малая мягче. Тритон беспокойный, просит продолжения.',
      chords: 'Аккорды', twoKinds: 'Мажор и минор', fourKinds: 'Все четыре вида', turnsMajor: 'Обращения: мажор', turnsMinor: 'Обращения: минор', anyTurn: 'Виды в обращениях',
      whichChord: 'Какой это аккорд?', whichTurn: 'Трезвучие или обращение?', kinds: ['Мажор', 'Минор', 'Увеличенный', 'Уменьшённый'], turns: ['Трезвучие', 'Секстаккорд', 'Квартсекстаккорд'],
      a1: 'Три звука сразу. Мажор светлее, минор темнее: снизу у мажора большая терция, у минора малая. Пропой про себя звуки снизу вверх. Нажми на стан — аккорд прозвучит по нотам, потом целиком.',
      a2: 'Увеличенный — две большие терции: зыбкий, без опоры. Уменьшённый — две малые: тесный и тревожный. В мажоре и миноре крайние звуки — чистая квинта, поэтому они спокойнее.',
      a3: 'В обращении внизу не основной тон. Секстаккорд (6): внизу терция аккорда, кварта — между верхними звуками. Квартсекстаккорд (6/4): внизу квинта, кварта — между нижними. В трезвучии кварты нет.',
      a4: 'Кварта на тех же местах: в секстаккорде сверху, в квартсекстаккорде снизу. Секстаккорд минора начинается с большой терции — не прими его за мажор.',
      a5: 'Найди кварту: её верхний звук — основной тон, от него и слушай терцию. В уменьшённом вместо кварты тритон. Увеличенный в любом обращении звучит одинаково, поэтому записан трезвучием.',
      progressions: 'Последовательности', mainMajor: 'Мажор: I, IV, V', mainMinor: 'Минор: I, IV, V', withSix: 'Мажор: ещё VI', withTwo: 'Мажор: ещё II', withSeven: 'Минор: ещё VI и VII', withThree: 'Минор: ещё III',
      whichChords: 'Первый — I. Какие дальше?', unput: 'Убрать последний аккорд',
      q1: 'Четыре аккорда, первый — всегда I, один и тот же подряд не идёт. Слушай нижний звук: какая это ступень, такой и аккорд. IV — на кварту выше первого, V — на кварту ниже и тянет обратно. Нажми на стан — прозвучит.',
      q2: 'В миноре I и IV минорные, а V мажорный: в нём вводный звук, поэтому он так же тянет к первому.',
      q3: 'VI — минорный среди мажорных, сразу темнеет. Его нижний звук — на терцию ниже первого, у V — ещё на тон ниже.',
      q4: 'II — тоже минорный, нижний звук на тон выше первого. Его легко спутать с IV, оба ведут к V. Но IV мажорный, и внизу он выше.',
      q5: 'VI и VII здесь мажорные. Внизу — шаги гаммы от первого: VII на тон ниже, VI ещё на тон, V ещё на полутон.',
      q6: 'III — мажорный, нижний звук на малую терцию выше первого: будто на миг начался мажор. IV — ещё на тон выше.',
      melody: 'Мелодический диктант', melodyThree: 'Мажор: 1, 2, 3', melodyFive: 'Мажор: от 1 до 5', melodySkips: 'Мажор: скачки 1, 3, 5', melodyAll: 'Мажор: от 1 до 8', melodyLeaps: 'Мажор: любые скачки',
      melodyMinor: 'Минор: от 1 до 5', melodyMinorAll: 'Минор: от 1 до 8', melodyMinorLeaps: 'Минор: любые скачки', writeMelody: 'Запиши мелодию', unsing: 'Убрать последнюю ноту',
      j1: 'Сначала аккорды тональности, потом мелодия, два такта. Ритм уже записан сверху, нажимай ступени по порядку. Мелодия идёт на соседнюю ступень или повторяет звук. Нажми на стан — прозвучит.',
      j2: 'Мелодия начинается и кончается на 1, 3 или 5, там звук стоит прочно. 2 и 4 ведут дальше: 4 тянет вниз к 3, 2 — к 1.',
      j3: 'Один раз мелодия прыгает: между 1, 3 и 5. Пропой про себя всё, что внутри скачка: одна ступень — терция, три — квинта.',
      j4: 'Вся гамма, и появились восьмые. 8 — та же первая ступень октавой выше. 7 стоит к ней вплотную, в полутоне.',
      j5: 'Два скачка, от терции до квинты, с разных ступеней. После широкого скачка мелодия поворачивает обратно на соседнюю ступень.',
      j6: 'В миноре третья ступень ниже: от 2 до неё полутон. Один скачок, между 1, 3 и 5.',
      j7: 'В миноре 6 стоит в полутоне над 5. До 8 от 7 — целый тон, хотя в аккордах перед мелодией седьмая повышена.',
      j8: 'Два скачка, от терции до квинты. Потерял ступень — вспомни 1 из последнего аккорда и считай от неё.',
      tunes: 'Мелодия с ритмом', tuneLong: 'Мажор, 2 такта: четверти', tuneEighths: 'Мажор, 2 такта: восьмые', tuneDots: 'Мажор, 2 такта: точки', tuneMinor: 'Минор, 2 такта: восьмые',
      tuneFour: 'Мажор, 4 такта: четверти', tuneFourEighths: 'Мажор, 4 такта: восьмые', tuneFourMinor: 'Минор, 4 такта: восьмые', tuneFourDots: 'Мажор и минор, 4 такта: точки',
      mine: 'Моя запись', mineShort: 'Моя', mineFirst: 'Послушать свою запись, такты 1–2', mineSecond: 'Послушать свою запись, такты 3–4',
      firstHalf: 'Послушать такты 1–2', secondHalf: 'Послушать такты 3–4', judged: (rhythm, steps) => `Ритм ${rhythm ? '✓' : '✕'} · ступени ${steps ? '✓' : '✕'}`,
      u1: 'Аккорды идут ровно по ударам — это и счёт. Потом мелодия под те же удары. Длительность ставит ноту, ступень — её высоту. Можно сразу весь ритм, потом ступени, а можно по одной ноте.',
      u2: 'Восьмые: два звука на один удар. Сначала запиши ритм, как в ритмическом диктанте, потом послушай ещё раз ради ступеней. Один скачок, между 1, 3 и 5.',
      u3: 'Четверть с точкой тянется через удар, восьмая после неё — между ударами. Вся гамма, от 1 до 8, без скачков.',
      u4: 'Минор: третья ступень ниже, 6 стоит в полутоне над 5. Один скачок, между 1, 3, 5 и 8.',
      u5: 'Четыре такта — две строки. Их можно слушать по отдельности: 1–2 и 3–4. Ритм третьего такта — тот же, что у первого. Конец всегда на 1 или 8.',
      u6: 'Четыре такта с восьмыми, два скачка между 1, 3, 5 и 8. Пиши по строкам: ритм и ступени первой, потом второй.',
      u7: 'То же в миноре. Потерял ступень — послушай строку: перед ней звучит аккорд от 1.',
      u8: 'Мажор или минор — слышно по аккордам. Четверти с точкой и два любых скачка, от терции до квинты.',
      dictation: 'Ритмический диктант', dictRests: 'Паузы', dictTwo: 'Два такта', dictSixteenths: 'Шестнадцатые', dictSkip: 'Восьмая с точкой', writeRhythm: 'Запиши ритм', unwrite: 'Убрать последний знак', rest: 'пауза', triplet: 'триоль',
      k1: 'Сначала такт счёта: низкий звук — первая доля. Потом под те же удары звучит ритм. Нота тянется столько, сколько длится: четверть — до следующего удара, половинная — через удар. Нажми на такт — он прозвучит.',
      k2: 'Две восьмые — на один удар: первая вместе с ним, вторая посередине. Сначала найди удары, где звуков два, остальное — четверти и половинные.',
      k3: 'На паузе слышны только удары. Нота обрывается раньше следующей — между ними пауза. Половинная тянется через удар, четверть с паузой — нет.',
      k4: 'Четверть с точкой тянется через удар, а восьмая после неё звучит между ударами: «раз, два-и». Половинная с точкой — три удара.',
      k5: 'Счёт — один такт, ритм — два. Запоминай по тактам: запиши первый, потом послушай ещё раз и запиши второй.',
      k6: 'Четыре шестнадцатые — на один удар. Восьмая и две шестнадцатые: «раз, и-та». Наоборот: «ра-та-и». Такт короткий, 2/4.',
      k7: 'Восьмая с точкой и шестнадцатая — на один удар: длинный звук и короткий перед самым следующим ударом. Две восьмые ровные, а здесь — вприпрыжку.',
      k8: 'Синкопа: нота начинается между ударами и тянется через удар. Слышно три звука на два удара, средний — длинный: восьмая, четверть, восьмая.',
      k9: 'Триоль — три ровных звука на один удар, на кнопке три восьмые с цифрой 3. У двух восьмых второй звук — ровно посередине.',
      sections: 'Разделы', rhythm: 'Ритм', values: 'Длительности и паузы', noteBeats: 'Ноты в долях', restBeats: 'Паузы в долях', longer: 'Что дольше',
      howMany: 'Сколько долей?', whichLonger: 'Что дольше?', sides: ['Левая', 'Поровну', 'Правая'],
      valueNames: { 1: 'целая', 2: 'половинная', 4: 'четверть', 8: 'восьмая', 16: 'шестнадцатая' },
      v1: 'Доля здесь — четверть. Каждая следующая нота вдвое короче предыдущей.',
      v2: 'Пауза длится столько же, сколько нота с тем же именем. Целая висит под линейкой, половинная лежит на линейке.',
      v3: 'Слева и справа — нота или пауза. Важна только длительность: четвертная пауза длится столько же, сколько четвертная нота.',
      bar: 'Такт', missing: 'Чего не хватает', missingSmall: 'Паузы и шестнадцатые', barLine: 'Где тактовая черта',
      whichMissing: 'Какой ноты не хватает?', whereLine: 'Где тактовая черта?', places: ['А', 'Б', 'В', 'Г'],
      m1: 'Верхняя цифра размера — сколько долей в такте. Нижняя 4 — доля равна четверти. Сложи доли: сколько не хватает, такая и нота.',
      m2: 'Паузы считают так же, как ноты. Две шестнадцатые — это одна восьмая, полдоли.',
      m3: 'Тактовая черта отделяет такт от такта. Складывай доли с начала: набралось столько, сколько в размере, — здесь черта.',
      meter: 'Какой размер', pulse: '3/4 или 6/8', ear: 'На слух', whichMeter: 'Какой размер?', listen: 'Послушать',
      m4: 'Цифр у такта нет. Сложи доли: сколько четвертей набралось, такая и верхняя цифра.',
      m5: 'В обоих размерах по шесть восьмых, разница в группах. 3/4 — три доли по две восьмые, 6/8 — две доли по три. Восьмые одной доли соединены ребром.',
      e1: 'Низкий звук — сильная доля, с неё начинается такт. Считай от неё до следующей: два, три или четыре. Нажми на такт — он прозвучит.',
      e2: 'Низкий звук — начало такта. Такты одной длины: в 3/4 в них три удара, в 6/8 — два, пореже. Нажми на такт — он прозвучит.',
      tap: 'Отстучать', tapLong: 'Четверти и половинные', tapEighths: 'Восьмые', tapSmall: 'Паузы и шестнадцатые', tapPulse: '3/4 и 6/8', tapIt: 'Отстучи ритм', ms: 'мс',
      p1: 'Сначала такт счёта, потом стучи: один удар в начале каждой ноты. Половинная — удар и доля ожидания. Нажми на такт — он прозвучит.',
      p2: 'Две восьмые делят долю пополам: одна — вместе с метрономом, вторая — ровно посередине до следующего удара.',
      p3: 'На паузе не стучи, но считай её доли. Две шестнадцатые занимают место одной восьмой.',
      p4: 'Восьмые в обоих размерах одинаковы, а метроном считает доли: в 3/4 — три по две восьмые, в 6/8 — две по три.',
      goalTap: (hits, of, ms) => `Цель: ${hits} из ${of}, в среднем до ${ms} мс от доли`, steady: 'Приготовься', strike: 'Стучи',
      marks: { ok: '✓', early: 'раньше', late: 'позже', missed: 'нет' }, extra: (n) => `Лишние удары: ${n}`, metronome: 'Метроном',
      lean: (ms) => `Чаще ${ms < 0 ? 'раньше' : 'позже'}, на ${Math.abs(ms)} мс`, delay: (ms) => `Поправка ${ms} мс · проверить`, check: 'Проверить поправку', tune: 'Поправка на задержку',
      tuneSound: 'Звук отстаёт, а в Bluetooth-наушниках — сильно. Стучи вместе со щелчками, пока полоска не заполнится. Не слышно — включи звонок на телефоне или выключи ♪ в списке уроков: метроном будет на экране.',
      tuneScreen: 'Звук выключен, метроном — на экране. Стучи вместе с ним, пока полоска не заполнится.',
      uneven: 'Пока неровно — стучи дальше', tuned: (ms) => `Поправка: ${ms} мс`,
    },
    en: {
      exportFile: 'Export', importFile: 'Import', imported: 'Progress from the file is added', foreign: 'This is not a music-tool progress file. Nothing has changed here.',
      newer: 'The file is from a newer version. Restart the app online and try again.', unread: 'It could not be added. Nothing has changed here.', unsent: 'The file was not saved. Try again.',
      stats: 'Progress', period: 'Period', days: '14 days', weeks: '12 weeks', right: 'Right at the first try', pace: 'Speed against the goal', time: 'Time', percent: '%', min: 'min',
      day: 'Daily practice', dayGo: 'Daily practice · 3 minutes', withEar: 'By ear too', dayEarGo: 'Daily practice, by ear too',
      spots: 'Weak places', noSpots: 'No weak places', spotsRound: 'Practice', spotsGo: 'Practice · up to 3 minutes', spotsEarGo: 'Practice by ear too', mended: (n, of) => `Weak places mended: ${n} of ${of}`, left: 'Still weak', mistakes: 'Mistakes', repeat: 'Repeat', repeatAll: 'Repeat the mistakes', corrected: (n, of) => `Mistakes corrected: ${n} of ${of}`, lessons: 'Lessons', why: { miss: 'mistakes', slow: 'slow', off: 'off the beat' }, ways: { '+': 'up', '-': 'down', '=': 'together' }, firstNote: 'first note',
      notes: 'Notes', read: 'Reading', write: 'Writing', treble: 'Treble clef', bass: 'Bass clef', names: 'Note names', sound: 'Sound',
      start: 'Start', back: 'Back', again: 'Again', next: 'Next', home: 'Lessons', toList: 'To the list', sec: 's', which: 'Which note is it?', put: 'Put the note on the stave',
      passed: 'Lesson passed', almost: 'Almost there', goal: (hits, of, sec) => `Goal: ${hits} of ${of}, up to ${sec} s an answer`, weak: 'Practise',
      anchors: 'Three anchor notes', octave: 'A whole octave', stave: 'The whole stave', ledger: 'Ledger lines', signs: 'Sharps and flats', one: 'One note',
      octaves: { 2: 'octave 2', 3: 'octave 3', 4: 'octave 4', 5: 'octave 5', 6: 'octave 6' },
      t1: 'The curl of the clef marks G, the second line from the bottom. Count the other notes from it and from the two Cs.',
      t2: 'Notes go in a row: a line, a space, a line again.',
      t3: 'After B it all repeats: C, D, E, F, G again.',
      t4: 'Out of the stave, notes sit on short ledger lines.',
      byVoice: 'Answer by voice', relearn: 'Record the words again', myWords: 'My words', learnAgain: 'From the start', learned: 'Done, the words are recorded', sayWord: 'Say this word', allowMic: 'Allow the microphone',
      learnTip: 'Say each word once, the way you will answer. The recording stays on this phone.', noMic: 'No microphone. Answer with the buttons.', noMicLearn: 'No microphone. Allow it in the settings and try again.',
      sayNote: 'Say the note aloud', saySign: 'Say aloud: the note, a pause, the sign', unheard: 'Not clear, say it again', saidWrong: (said, right) => `Not ${said} but ${right}. Say it aloud`, toKeys: 'Answer with the buttons',
      signNames: { '-1': 'flat', 0: 'no sign', 1: 'sharp' }, t5: '♯ is a sharp, it raises a note by a semitone, ♭ is a flat, it lowers it. Choose the note and the sign. If there is none, tap “no sign”.',
      b1: 'The two dots of the clef surround the F line, the fourth from the bottom. Count the other notes from it and from the two Cs.',
      tw1: 'An octave starts at C. Here are the Cs of octaves 4, 5 and 6. Slide a finger over the stave and let go to put the note.',
      bw1: 'An octave starts at C. Here are the Cs of octaves 2, 3 and 4. Slide a finger over the stave and let go to put the note.',
      w2: 'A sign goes to the left of the note, at the same height. Tap the sign first, then put the note.',
      major: 'Key signatures: major', minor: 'Key signatures: minor', tones: { major: 'major', minor: 'minor' },
      whichKey: { major: 'Which major key is it?', minor: 'Which minor key is it?' }, putSigns: 'Put the key signature', undo: 'Remove the last sign', ready: 'Done',
      kmajor: 'No signs is C major. From other notes only signs give the same tones and semitones. The tonic is the step after the last sharp or the last flat but one.',
      kminor: 'The same signs give a major and a minor, whose tonic is two steps lower. No signs: C major, down B, A — A minor.',
      wmajor: 'Sharps: F, C, G, D, A, E. Flats: B, E, A, D, G, C. The order and the places never change. Choose ♯ or ♭, put the signs, tap Done.',
      wminor: 'A minor key has the signs of the major key two steps higher. B minor: up C, D — two sharps, as in D major.',
      majorScale: 'Scales: major', minorScale: 'Scales: minor', putScale: 'Put the notes of the scale on the stave',
      smajor: 'Notes go up in a row to the next tonic: tone, tone, semitone, tone, tone, tone, semitone. The first one is there. The signs are those of the key. Tap the sign, then put the note.',
      sminor: 'Natural minor: tone, semitone, tone, tone, semitone, tone, tone. The first note is there. The signs are those of the key. Tap the sign, then put the note.',
      steps23: 'Seconds and thirds', steps45: 'Fourths and fifths', steps67: 'Sixths and sevenths', triads: 'Triads: major and minor', triads4: 'Triads: all four',
      shapes: { m2: 'minor second', M2: 'major second', m3: 'minor third', M3: 'major third', P4: 'perfect fourth', A4: 'augmented fourth',
        d5: 'diminished fifth', P5: 'perfect fifth', m6: 'minor sixth', M6: 'major sixth', m7: 'minor seventh', M7: 'major seventh', P8: 'perfect octave', TT: 'tritone',
        maj: 'major triad', min: 'minor triad', dim: 'diminished triad', aug: 'augmented triad' },
      up: (name) => `up from ${name}`, putUp: 'Put the notes up from the given one',
      s23: 'The lower note is there, put the upper one. A second is the next step: minor — a semitone, major — a tone. A third skips a step: minor — a tone and a half, major — two tones.',
      s45: 'A fourth is the fourth step counting the given one, a fifth is the fifth. A perfect fourth is two and a half tones, a perfect fifth three and a half. An augmented fourth and a diminished fifth are three tones each.',
      s67: 'Count down from the octave: a major seventh is a semitone below it, a minor one a tone, a major sixth a tone and a half, a minor one two tones.',
      c2: 'The lowest note is there, then two thirds up: all the notes on lines or all in spaces. Major: a major third, then a minor one. Minor: a minor third, then a major one.',
      c4: 'A diminished triad is two minor thirds, an augmented one two major thirds. Major and minor ones will come up too.',
      dots: 'Dotted notes', ties: 'Ties', missingDots: 'With dots', dotted: 'dotted', tapDots: 'Dots', tapTies: 'Ties', tapSync: 'Syncopation', tapTriplets: 'Triplets',
      groups: '5/4 and 7/8', whichGroups: 'What are the groups?', tapFive: '5/4', tapSeven: '7/8',
      m7: 'Beats come in groups of two and three. 5/4 is five quarters: 3+2 or 2+3. 7/8 is seven eighths: one group of three and two of two. No note or beam crosses from group to group.',
      e3: 'The lowest sound starts the bar. 5/4 has five even beats, the second group starts a little lower than the rest. 7/8 has three beats, one is longer: it holds three eighths. Tap a bar to hear it.',
      p9: 'Five even beats in two groups: 3+2 or 2+3. The circles stand the same way, and the second group starts with a lower sound. Count “one-two-three, one-two”.',
      p10: 'The metronome marks the groups, so the beats are uneven: two eighths make a short one, three a long one. Count the eighths: “one-two, one-two, one-two-three”.',
      v4: 'A dot adds half of the note to it. A dotted quarter is a beat and half a beat more.',
      v5: 'A tie between notes of the same height makes one long note of the two. Add up their beats.',
      m6: 'A dot adds half of the note to it. A dotted quarter and an eighth make two beats, a dotted eighth and a sixteenth make one.',
      p5: 'After a dotted quarter the eighth falls between the clicks: “one, two-and”. In 6/8 a dotted quarter is a whole beat.',
      p6: 'Tied notes are one tap, on the first of them. Do not tap on the second one, but count its beats.',
      p7: 'Syncopation: a note starts on a weak place and lasts over a strong one. Count “one-and, two-and”: the metronome clicks while you wait.',
      p8: 'A triplet is three even eighths in the place of two, with a 3 above. The first goes with the metronome, all three take one beat.',
      hearing: 'Hearing', compare: 'Higher or lower', far: 'A fifth and wider', near: 'Thirds and fourths', close: 'Tones and semitones', whichHigher: 'Is the second sound higher?', heights: ['Higher', 'The same', 'Lower'],
      h1: 'Two sounds, one after the other. Compare the second with the first: higher, lower or the same. Here they are far apart. Tap a pair to hear it.',
      h2: 'Now the sounds are closer: from a tone and a half to two and a half. Sing the first one in your head and check where the second has moved.',
      h3: 'The closest neighbours: a tone and a semitone. A semitone is easy to take for the same sound. Take your time, a pair can be heard again.',
      degrees: 'Scale degrees', stable: 'Major: 1, 3, 5', lower: 'Major: 1 to 5', seven: 'Major: all seven', lowerMinor: 'Minor: 1 to 5', sevenMinor: 'Minor: all seven', whichDegree: 'Which degree is it?',
      d1: 'Four chords set the key, then one note sounds. 1 is the tonic, where everything comes to rest. 3 and 5 are the other notes of its chord. Tap a stave to hear it.',
      d2: '2 and 4 are unstable: 2 pulls down to the tonic, 4 down to the third. Sing on to the tonic in your head and count the steps.',
      d3: '6 pulls down to the fifth, 7 up to the tonic, a semitone away. The seventh is the sharpest of all.',
      d4: 'In minor the third degree is a semitone lower than in major. 1, 4 and 5 are in the same places, 2 is right next to the third.',
      d5: '6 is a semitone above the fifth and pulls to it. 7 is natural here, a tone below the tonic, while the cadence has it raised.',
      intervals: 'Intervals', upWide: 'Up: P4, P5, P8', upFifth: 'Up: to a fifth', upAll: 'Up: all', downWide: 'Down: P4, P5, P8', downFifth: 'Down: to a fifth', downAll: 'Down: all',
      bothWide: 'Together: P4, P5, P8', bothFifth: 'Together: to a fifth', bothAll: 'Together: all', whichInterval: 'Which interval is it?',
      sizes: ['m2', 'M2', 'm3', 'M3', 'P4', 'tritone', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8'],
      i1: 'Two sounds, the second one is higher. P is perfect: P4 is a fourth, P5 a fifth, P8 an octave. An octave is the same note, only higher. A fifth is spacious, a fourth is like the call that opens an anthem. Tap a stave to hear it.',
      i2: 'm is minor, M is major. Seconds are neighbours: a semitone and a tone. A third opens a chord: a minor third a minor one, a major third a major one.',
      i3: 'Measure the wide ones from those you know: m6 is a semitone above a fifth, M6 a tone; m7 is a tone below an octave, M7 a semitone. A tritone is right between a fourth and a fifth.',
      i4: 'Now the second sound is lower. Sing the pair in your head the other way, from the bottom up, and you will know the interval.',
      i5: 'Seconds down are a step of a scale to its tonic. A minor third down is a cuckoo call, a major one is a little wider and brighter.',
      i6: 'Measure the wide ones the same way down: m6 is a semitone further than a fifth, M7 a semitone short of an octave. A tritone is between a fourth and a fifth.',
      i7: 'Both sounds at once. An octave melts almost into one sound, a fifth is even and hollow, a fourth a little more tense. Sing the lower sound in your head, then the upper one.',
      i8: 'Seconds rub, a minor one is the harshest of all. Thirds are soft: a minor one is darker, a major one brighter.',
      i9: 'Sixths are soft like thirds, but wider. Sevenths are harsh: a major one cuts, a minor one is milder. A tritone is restless and asks to go on.',
      chords: 'Chords', twoKinds: 'Major and minor', fourKinds: 'All four kinds', turnsMajor: 'Inversions: major', turnsMinor: 'Inversions: minor', anyTurn: 'Kinds in inversions',
      whichChord: 'Which chord is it?', whichTurn: 'Which position is it?', kinds: ['Major', 'Minor', 'Augmented', 'Diminished'], turns: ['Root position', 'First inversion', 'Second inversion'],
      a1: 'Three sounds at once. Major is brighter, minor is darker: at the bottom major has a major third, minor a minor one. Sing the sounds in your head from the bottom up. Tap a stave to hear the chord note by note, then whole.',
      a2: 'Augmented is two major thirds: unsteady, with nothing to lean on. Diminished is two minor ones: tight and anxious. In major and minor the outer sounds make a perfect fifth, so they are calmer.',
      a3: 'In an inversion the root is not at the bottom. First inversion (6): the third of the chord is at the bottom, a fourth is between the upper sounds. Second (6/4): the fifth is at the bottom, the fourth is between the lower ones. Root position has no fourth.',
      a4: 'The fourth is in the same places: at the top in the first inversion, at the bottom in the second. The first inversion of a minor chord starts with a major third: do not take it for major.',
      a5: 'Find the fourth: its upper sound is the root, listen to the third from there. A diminished chord has a tritone instead of the fourth. An augmented one sounds the same in any inversion, so it is written in root position.',
      progressions: 'Progressions', mainMajor: 'Major: I, IV, V', mainMinor: 'Minor: I, IV, V', withSix: 'Major: VI too', withTwo: 'Major: II too', withSeven: 'Minor: VI and VII too', withThree: 'Minor: III too',
      whichChords: 'The first is I. What comes next?', unput: 'Remove the last chord',
      q1: 'Four chords, the first one is always I, the same one never comes twice in a row. Listen to the lowest sound: the degree it is on is the chord. IV is a fourth above the first one, V a fourth below, and it pulls back. Tap a stave to hear it.',
      q2: 'In minor I and IV are minor, but V is major: it has the leading note, so it pulls to the first one just as much.',
      q3: 'VI is a minor chord among major ones, it gets darker at once. Its lowest sound is a third below the first one, that of V a tone lower still.',
      q4: 'II is minor too, its lowest sound is a tone above the first one. It is easy to take for IV, both lead to V. But IV is major, and higher at the bottom.',
      q5: 'VI and VII are major here. The bottom goes down the scale: VII is a tone below the first one, VI a tone more, V a semitone more.',
      q6: 'III is major, its lowest sound is a minor third above the first one: as if a major key had begun for a moment. IV is a tone higher still.',
      melody: 'Melodic dictation', melodyThree: 'Major: 1, 2, 3', melodyFive: 'Major: 1 to 5', melodySkips: 'Major: leaps 1, 3, 5', melodyAll: 'Major: 1 to 8', melodyLeaps: 'Major: any leaps',
      melodyMinor: 'Minor: 1 to 5', melodyMinorAll: 'Minor: 1 to 8', melodyMinorLeaps: 'Minor: any leaps', writeMelody: 'Write the melody down', unsing: 'Remove the last note',
      j1: 'First the chords of the key, then a melody, two bars. Its rhythm is written above, press the degrees one by one. The melody goes to the next degree or repeats the sound. Tap a stave to hear it.',
      j2: 'The melody starts and ends on 1, 3 or 5, where the sound is at rest. 2 and 4 lead on: 4 pulls down to 3, 2 to 1.',
      j3: 'The melody leaps once, between 1, 3 and 5. Sing to yourself what is inside the leap: one degree is a third, three are a fifth.',
      j4: 'The whole scale, and eighths too. 8 is the first degree an octave higher. 7 is right below it, a semitone away.',
      j5: 'Two leaps, from a third to a fifth, from different degrees. After a wide leap the melody turns back to the next degree.',
      j6: 'In minor the third degree is lower: a semitone above 2. One leap, between 1, 3 and 5.',
      j7: 'In minor 6 is a semitone above 5. From 7 to 8 there is a whole tone, though in the chords before the melody the seventh is raised.',
      j8: 'Two leaps, from a third to a fifth. If you lose the degree, recall 1 from the last chord and count from it.',
      tunes: 'Melody with rhythm', tuneLong: 'Major, 2 bars: quarters', tuneEighths: 'Major, 2 bars: eighths', tuneDots: 'Major, 2 bars: dots', tuneMinor: 'Minor, 2 bars: eighths',
      tuneFour: 'Major, 4 bars: quarters', tuneFourEighths: 'Major, 4 bars: eighths', tuneFourMinor: 'Minor, 4 bars: eighths', tuneFourDots: 'Major and minor, 4 bars: dots',
      mine: 'My version', mineShort: 'Mine', mineFirst: 'Listen to my version, bars 1–2', mineSecond: 'Listen to my version, bars 3–4',
      firstHalf: 'Listen to bars 1–2', secondHalf: 'Listen to bars 3–4', judged: (rhythm, steps) => `Rhythm ${rhythm ? '✓' : '✕'} · degrees ${steps ? '✓' : '✕'}`,
      u1: 'The chords go with the clicks: they are the count. Then the melody, to the same clicks. A note value puts a note, a degree — its pitch. Write the whole rhythm first and then the degrees, or note by note.',
      u2: 'Eighths: two sounds to one click. Write the rhythm down first, as in the rhythmic dictation, then listen again for the degrees. One leap, between 1, 3 and 5.',
      u3: 'A dotted quarter lasts over the next click, the eighth after it is between the clicks. The whole scale, 1 to 8, no leaps.',
      u4: 'Minor: the third degree is lower, 6 is a semitone above 5. One leap, between 1, 3, 5 and 8.',
      u5: 'Four bars are two rows. Each can be heard apart: 1–2 and 3–4. The third bar has the rhythm of the first. The end is always on 1 or 8.',
      u6: 'Four bars with eighths, two leaps between 1, 3, 5 and 8. Write row by row: the rhythm and the degrees of the first, then of the second.',
      u7: 'The same in minor. If you lose the degree, listen to a row: a chord on 1 sounds before it.',
      u8: 'Major or minor — the chords tell. Dotted quarters and any two leaps, from a third to a fifth.',
      dictation: 'Rhythmic dictation', dictRests: 'Rests', dictTwo: 'Two bars', dictSixteenths: 'Sixteenths', dictSkip: 'Dotted eighths', writeRhythm: 'Write the rhythm down', unwrite: 'Remove the last sign', rest: 'rest', triplet: 'triplet',
      k1: 'One bar is counted in, the low sound is the first beat. Then the rhythm sounds over the same clicks. A note is held as long as it lasts: a quarter up to the next click, a half over it. Tap a bar to hear it.',
      k2: 'Two eighths take one click: the first goes with it, the second is in the middle. Find the clicks with two sounds first, the rest are quarters and halves.',
      k3: 'On a rest only the clicks are heard. A note breaks off before the next one: there is a rest between them. A half lasts over a click, a quarter with a rest does not.',
      k4: 'A dotted quarter lasts over a click, and the eighth after it falls between the clicks: “one, two-and”. A dotted half is three clicks.',
      k5: 'One bar is counted in, the rhythm takes two. Remember it bar by bar: write the first one, listen again and write the second.',
      k6: 'Four sixteenths take one click. An eighth and two sixteenths: “one, and-a”. The other way round: “one-e-and”. The bar is short, 2/4.',
      k7: 'A dotted eighth and a sixteenth take one click: a long sound and a short one right before the next click. Two eighths are even, this one skips.',
      k8: 'Syncopation: a note starts between the clicks and lasts over a click. There are three sounds to two clicks, the middle one is long: an eighth, a quarter, an eighth.',
      k9: 'A triplet is three even sounds to one click, its button has three eighths with a 3. Of two eighths the second is right in the middle.',
      sections: 'Sections', rhythm: 'Rhythm', values: 'Notes and rests', noteBeats: 'Notes in beats', restBeats: 'Rests in beats', longer: 'Which is longer',
      howMany: 'How many beats?', whichLonger: 'Which is longer?', sides: ['Left', 'Equal', 'Right'],
      valueNames: { 1: 'whole', 2: 'half', 4: 'quarter', 8: 'eighth', 16: 'sixteenth' },
      v1: 'The beat here is a quarter. Each next note is half as long as the one before.',
      v2: 'A rest is as long as the note of the same name. A whole rest hangs from a line, a half rest sits on one.',
      v3: 'There is a note or a rest on each side. Only the length matters: a quarter rest is as long as a quarter note.',
      bar: 'Bars', missing: 'What is missing', missingSmall: 'Rests and sixteenths', barLine: 'Where the bar line goes',
      whichMissing: 'Which note is missing?', whereLine: 'Where does the bar line go?', places: ['A', 'B', 'C', 'D'],
      m1: 'The upper number says how many beats are in a bar. The lower 4 says that a beat is a quarter. Add up the beats: what is missing is the note.',
      m2: 'Rests count just like notes. Two sixteenths make an eighth, half a beat.',
      m3: 'A bar line separates one bar from the next. Add up the beats from the start: as many as the time signature says — the line goes here.',
      meter: 'Which time signature', pulse: '3/4 or 6/8', ear: 'By ear', whichMeter: 'Which time signature?', listen: 'Listen',
      m4: 'The bar has no numbers. Add up the beats: as many quarters as there are, that is the upper number.',
      m5: 'Both have six eighths, the groups differ. 3/4 is three beats of two eighths, 6/8 is two beats of three. The eighths of one beat are joined by a beam.',
      e1: 'The low sound is the strong beat, the bar starts with it. Count from it to the next one: two, three or four. Tap a bar to hear it.',
      e2: 'The low sound starts a bar. The bars are equally long: 3/4 has three beats in them, 6/8 has two, further apart. Tap a bar to hear it.',
      tap: 'Tap the rhythm', tapLong: 'Quarters and halves', tapEighths: 'Eighths', tapSmall: 'Rests and sixteenths', tapPulse: '3/4 and 6/8', tapIt: 'Tap the rhythm', ms: 'ms',
      p1: 'One bar is counted in, then tap: once at the start of every note. A half note is a tap and a beat of waiting. Tap a bar to hear it.',
      p2: 'Two eighths split a beat in half: one goes with the metronome, the other right in the middle before the next click.',
      p3: 'Do not tap on a rest, but count its beats. Two sixteenths take the place of one eighth.',
      p4: 'The eighths are the same in both, the metronome counts the beats: 3/4 — three of two eighths, 6/8 — two of three.',
      goalTap: (hits, of, ms) => `Goal: ${hits} of ${of}, up to ${ms} ms off on average`, steady: 'Get ready', strike: 'Tap',
      marks: { ok: '✓', early: 'early', late: 'late', missed: 'none' }, extra: (n) => `Extra taps: ${n}`, metronome: 'Metronome',
      lean: (ms) => `Mostly ${ms < 0 ? 'early' : 'late'}, by ${Math.abs(ms)} ms`, delay: (ms) => `Correction ${ms} ms · check`, check: 'Check the correction', tune: 'Delay correction',
      tuneSound: 'Sound comes late, in Bluetooth headphones very late. Tap along with the clicks until the line is full. Nothing to hear? Turn off silent mode, or turn off ♪ in the list of lessons: the metronome will be on the screen.',
      tuneScreen: 'The sound is off, the metronome is on the screen. Tap along with it until the line is full.',
      uneven: 'Not even yet, keep tapping', tuned: (ms) => `Correction: ${ms} ms`,
    },
  }
  /** [E-1] Russian phone → Russian, anything else → English. */
  const langOf = (tag) => (/^ru\b/i.test(tag) ? 'ru' : 'en')

  /** The function that works out each answer once: for those asked again and again about the same few things. Nobody changes what it returns. */
  const once = (make) => { const known = new Map(); return (x) => known.get(x) ?? known.set(x, make(x)).get(x) }

  // ---------- notes ----------
  /** [N-1] A note is a step (0 = C … 6 = B), a sign (−1 ♭, 0, 1 ♯) and an octave; its id is 'C4', 'F#4', 'Bb3'. */
  const note = (id) => {
    const [, letter, sign, octave] = /^([A-G])([#b]?)(\d)$/.exec(id)
    return { id, step: 'CDEFGAB'.indexOf(letter), alter: { '': 0, '#': 1, b: -1 }[sign], octave: +octave }
  }
  /** [N-2] The names of the seven steps. */
  const NAMES = { solfege: ['до', 'ре', 'ми', 'фа', 'соль', 'ля', 'си'], solfegeEn: ['do', 're', 'mi', 'fa', 'sol', 'la', 'ti'], letters: [...'CDEFGAB'] }
  const namesOf = (kind, lang) => NAMES[kind === 'solfege' && lang === 'en' ? 'solfegeEn' : kind]
  const SIGN = { '-1': '♭', 0: '', 1: '♯' }
  const nameOf = (n, names) => names[n.step] + SIGN[n.alter]
  /** [K-1] The id of a key is 'D', 'Bb', 'F#m'. The tonic of a key as a note of octave 4; a note is its own tonic. */
  const tonic = (id) => note(/\d$/.test(id) ? id : id.replace('m', '') + '4')
  /** [N-3] MIDI number (C4 = 60) and frequency (A4 = 440). */
  const midi = (n) => 12 * (n.octave + 1) + [0, 2, 4, 5, 7, 9, 11][n.step] + n.alter
  const freq = (m) => 440 * 2 ** ((m - 69) / 12)

  // ---------- the stave ----------
  /** [D-1] Place on the stave: 0 = the bottom line, 1 = the space above it … 8 = the top line. The sign does not matter. */
  const BOTTOM = { treble: 30, bass: 18 } // steps from C0 to the bottom line
  const place = (n, clef) => n.octave * 7 + n.step - BOTTOM[clef]
  /** [D-4] The place under a finger at height `y` of the drawing, three ledger lines at most. It leaves the place `prev`
   *  only when clearly past the border: a finger trembles as it lifts. */
  const placeAt = (y, prev) => {
    const p = Math.min(14, Math.max(-6, (40 - y) / 5))
    return Math.abs(p - prev) < 0.7 ? prev : Math.round(p)
  }
  /** [D-5] The note at a place, with a sign: the reverse of place(). */
  const idAt = (p, clef, alter) => {
    const n = p + BOTTOM[clef]
    return 'CDEFGAB'[n % 7] + { '-1': 'b', 0: '', 1: '#' }[alter] + Math.floor(n / 7)
  }
  /** [D-2] The places of the ledger lines a note needs. */
  const ledgers = (p) => {
    const out = []
    for (let i = -2; i >= p; i -= 2) out.push(i)
    for (let i = 10; i <= p; i += 2) out.push(i)
    return out
  }
  /** [D-3] Where to draw everything, 10 units per staff space, y = 0 at the top line, 40 at the bottom one.
   *  `board` is the stave to write on: always room for so many notes with signs, nothing jumps when one appears.
   *  A whole scale stands closer. */
  function layout(ids, clef, board = 0) {
    const y = (p) => 40 - p * 5
    const single = !board && ids.length === 1
    const gap = ids.length === 8 ? 28 : board || ids.some((id) => id[2]) ? 32 : 24, first = single ? 62 : 50
    const notes = ids.map((id, i) => {
      const n = note(id), p = place(n, clef), x = first + i * gap, up = p < 4
      return { id, x, y: y(p), signX: x - 11.5, sign: { '-1': 'flat', 0: '', 1: 'sharp' }[n.alter], ledgers: ledgers(p).map(y),
        stem: up ? { x: x + 11.3, from: y(p) - 1.7, to: Math.min(y(p) - 35, 20) } : { x: x + 0.6, from: y(p) + 1.7, to: Math.max(y(p) + 35, 20) } }
    })
    return { width: single ? 104 : first + (board || ids.length) * gap, lines: [0, 10, 20, 30, 40], clefY: { treble: 30, bass: 10 }[clef], notes }
  }

  // ---------- key signatures ----------
  /** [K-1] The signs of a key in the order and at the places they are always written; in the bass clef — one line lower. */
  function signature(id, clef) {
    const t = tonic(id), count = [0, 2, 4, -1, 1, 3, 5][t.step] + 7 * t.alter - (id.endsWith('m') ? 3 : 0) // < 0 — flats
    const places = count > 0 ? [8, 5, 9, 6, 3, 7] : [4, 7, 3, 6, 2, 5]
    return places.slice(0, Math.abs(count)).map((p) => idAt(clef === 'bass' ? p - 2 : p, clef, Math.sign(count)))
  }
  /** [K-2] Where to draw the signs, in the units of layout(). There is always room for SLOTS of them. */
  const SLOTS = 7
  const layoutSigns = (ids, clef) => ({ ...layout([], clef), width: 118,
    signs: ids.map((id, i) => ({ id, x: 36 + i * 11, y: 40 - place(note(id), clef) * 5, sign: note(id).alter > 0 ? 'sharp' : 'flat' })) })
  /** [K-3] Is the signature right, and how many signs from the start are. */
  function checkSigns(id, clef, ids) {
    const right = signature(id, clef), wrong = ids.findIndex((x, i) => x !== right[i])
    return { ok: wrong < 0 && ids.length === right.length, kept: wrong < 0 ? ids.length : wrong }
  }

  // ---------- scales ----------
  /** The lowest place of a tonic that needs one ledger line at most: −2…4. */
  const lowest = (t, clef) => (place(t, clef) + 2 + 14) % 7 - 2
  /** [S-1] The scale of a key (natural minor), eight notes up, tonic to tonic, with the signs of the key. It starts from
   *  the lowest tonic that needs one ledger line at most. */
  function scale(id, clef) {
    const signs = signature(id, clef).map(note), first = lowest(tonic(id), clef)
    return Array.from({ length: 8 }, (_, i) => {
      const { step } = note(idAt(first + i, clef, 0))
      return idAt(first + i, clef, signs.find((n) => n.step === step)?.alter ?? 0)
    })
  }

  // ---------- intervals and triads ----------
  /** [I-1] What stands above the given note: [steps, semitones] of each note. */
  const SHAPES = { m2: [[1, 1]], M2: [[1, 2]], m3: [[2, 3]], M3: [[2, 4]], P4: [[3, 5]], A4: [[3, 6]], d5: [[4, 6]], P5: [[4, 7]], m6: [[5, 8]], M6: [[5, 9]],
    m7: [[6, 10]], M7: [[6, 11]], P8: [[7, 12]], maj: [[2, 4], [4, 7]], min: [[2, 3], [4, 7]], dim: [[2, 3], [4, 6]], aug: [[2, 4], [4, 8]] }
  /** The note so many steps and semitones away from this one; both < 0 — down. */
  const away = (id, steps, semitones) => {
    const p = place(note(id), 'treble') + steps // the clef does not matter: there and back
    return idAt(p, 'treble', midi(note(id)) + semitones - midi(note(idAt(p, 'treble', 0))))
  }
  /** [I-1] The notes of an interval or a triad from the given note up; the id is 'D m3', 'Bb maj'. */
  function chord(id, clef) {
    const [name, shape] = id.split(' '), root = idAt(lowest(tonic(name), clef), clef, tonic(name).alter)
    return [root, ...SHAPES[shape].map(([steps, semitones]) => away(root, steps, semitones))]
  }
  /** The notes to put in a lesson where the first one is given. */
  const rowOf = (level, id) => (level.scale ? scale : chord)(id, level.clef)
  /** [S-2] What the board shows: the notes already put (`at` of them), the user's `mine` and, after a mistake, the right
   *  one. There is room for ROW_SLOTS, one is always kept for the next note. */
  const ROW_SLOTS = 3
  const lastNotes = (notes, at, extra) => [...notes.slice(Math.max(0, at - ROW_SLOTS + Math.max(1, extra.length)), at), ...extra]

  // ---------- two sounds ----------
  /** [H-4] A pair is 'G4 D5': the first sound and the second one. How far up the second is, semitones; < 0 — down. */
  const distance = (id) => { const [a, b] = id.split(' ').map((x) => midi(note(x))); return b - a }
  /** [H-4] Pairs at these distances. Every first note goes up, down and stays, so its height tells nothing; the equal pairs are repeated
   *  to make a third of the questions. */
  const pairs = (shapes) => 'G4 A4 B4 C5 D5'.split(' ').flatMap((id) => shapes.split(' ').flatMap((shape) => {
    const [[steps, semitones]] = SHAPES[shape]
    return [`${id} ${away(id, steps, semitones)}`, `${id} ${away(id, -steps, -semitones)}`, `${id} ${id}`]
  }))

  // ---------- intervals by ear ----------
  /** [H-6] A question is 'G4 +P5': the first sound, the way — + up, - down, = together, up from it — and the interval. The buttons, by semitones;
   *  by ear an augmented fourth and a diminished fifth are one tritone. */
  const INTERVALS = ['m2', 'M2', 'm3', 'M3', 'P4', 'TT', 'P5', 'm6', 'M6', 'm7', 'M7', 'P8']
  const isInterval = (id) => / [+=-]/.test(id)
  /** Its two sounds, spelled by steps. */
  function ends(id) {
    const [first, name] = id.split(' '), [[steps, semitones]] = SHAPES[name.slice(1)], way = name[0] === '-' ? -1 : 1
    return [first, away(first, way * steps, way * semitones)]
  }
  /** [L-15] Every interval from every white note of an octave, C4 up or C5 down. A tritone is an augmented fourth or, where that needs E♯ or C♭, a diminished fifth. */
  const intervals = (way, names) => [...'CDEFGAB'].flatMap((letter) => names.split(' ').map((name) => {
    const at = `${letter}${way === '-' ? 5 : 4} ${way}`
    return at + (name !== 'TT' ? name : /E#|Cb/.test(ends(`${at}A4`)[1]) ? 'd5' : 'A4')
  }))
  const WIDE = 'P4 P5 P8', FIFTH = 'm2 M2 m3 M3 P4 P5', NEW = 'TT m6 M6 m7 M7'
  /** [L-15] The same three lessons up, down and together. `intro` — the new intervals, from C. */
  const intervalLessons = [['+', 'up'], ['-', 'down'], ['=', 'both']].flatMap(([way, side]) => [['Wide', WIDE, WIDE, 5000], ['Fifth', FIFTH, 'm2 M2 m3 M3', 6000], ['All', INTERVALS.join(' '), NEW, 8000]]
    .map(([size, names, fresh, ms]) => ({ name: side + size, pool: intervals(way, names), intro: intervals(way, fresh).slice(0, fresh.split(' ').length), ms })))
    .map((l, i) => ({ ...l, id: `i${i + 1}`, tip: `i${i + 1}`, mode: 'hearing', part: 'intervals', clef: 'treble', ear: true }))
  // ---------- chords by ear ----------
  /** [H-7] A question is 'E4 min64' — the lowest sound, then which chord it is — or 'E4 64min' — which inversion: what is asked comes first.
   *  The buttons about the kind and about the inversion, in figures: */
  const KINDS = ['maj', 'min', 'aug', 'dim'], TURNS = ['53', '6', '64']
  const isChord = (id) => /maj|min|aug|dim/.test(id)
  const kindOf = (id) => /[a-z]{3}/.exec(id)[0], turnOf = (id) => /\d+/.exec(id.split(' ')[1])[0]
  /** The inversion as it is written after the kind: '6', '6/4'; nothing in root position. */
  const figures = (id) => ({ 53: '', 6: '6', 64: '6/4' })[turnOf(id)]
  /** Its three sounds from the lowest one up: the triad of SHAPES and the same an octave higher, three in a row from the root, the third or the fifth. */
  function voices(id) {
    const triad = [[0, 0], ...SHAPES[kindOf(id)]], turn = TURNS.indexOf(turnOf(id)), low = id.split(' ')[0]
    const all = [...triad, ...triad.map(([steps, semitones]) => [steps + 7, semitones + 12])].slice(turn, turn + 3)
    return all.map(([steps, semitones]) => away(low, steps - all[0][0], semitones - all[0][1]))
  }
  /** [L-16] Every chord from every one of these lowest sounds: its height tells nothing. B♭, not B: an augmented triad from B needs a double sharp. */
  const chordsOn = (names) => 'C4 D4 E4 F4 G4 A4 Bb4'.split(' ').flatMap((low) => names.split(' ').map((name) => `${low} ${name}`))

  /** [H-6, H-7, H-8] What was heard, on a stave for two notes, of a progression — for four chords, `middles` — where they stand; until it is `solved` — an empty one. Notes that sound together stand one above the other
   *  on one stem, in a second — on both sides of it. Each sign has a column of its own: the upper one is the nearest, then the lowest. */
  function layoutHeard(id, clef, solved) {
    const d = layout(solved && !isProgression(id) ? heardNotes(id) : [], clef, 2)
    if (isProgression(id)) {
      const chords = chordsOf(id).map((ids, i) => together(layout(ids, clef).notes, 74 + i * 50))
      return { ...d, width: 254, notes: solved ? chords.flat() : [], middles: chords.map(([n]) => n.x + 6) }
    }
    return !solved || !id.includes('=') && !isChord(id) ? d : { ...d, notes: together(d.notes, isChord(id) ? 72 : 66) }
  }
  /** Notes on one stem at `x`. */
  function together(notes, x) {
    const low = notes[0], high = notes.at(-1), second = low.y - high.y === 5, up = low.y + high.y > 40
    const stem = { x: x + (up || second ? 11.3 : 0.6), from: up ? low.y - 1.7 : high.y + 1.7, to: up ? Math.min(high.y - 35, 20) : Math.max(low.y + 35, 20) }
    const signed = [high, low, ...notes.slice(1, -1)].filter((n) => n.sign)
    return notes.map((n) => ({ ...n, x: second && n === high ? x + 10.7 : x, signX: x - 11.5 * Math.max(1, signed.indexOf(n) + 1), stem }))
  }

  // ---------- progressions ----------
  /** [H-8] A question is 'Am 1645': the key and the degrees four chords are built on, the first one is always I. The buttons: */
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']
  const isProgression = (id) => / 1\d+$/.test(id)
  /** The buttons of its chords. */
  const stepsOf = (id) => [...id.split(' ')[1]].map((n) => n - 1)
  /** The kinds of the chords on the degrees; V in minor is major, with the leading note, as in the cadence. */
  const ON = { major: ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'], minor: ['min', 'dim', 'maj', 'min', 'maj', 'maj', 'maj'] }
  /** [H-8] The notes of each chord. All in root position: the lowest sound is the degree. V, VI and VII are below the tonic. */
  function chordsOf(id) {
    const key = id.split(' ')[0], s = scale(key, 'treble')
    return stepsOf(id).map((step) => voices(`${step > 3 ? away(s[step], -7, -12) : s[step]} ${ON[toneOf(key)][step]}53`))
  }
  /** [H-8] The number of the first wrong chord of the answer `said`, a list of buttons; all are right → −1. */
  const wrongAt = (id, said) => stepsOf(id).findIndex((step, i) => step !== said[i])
  /** [L-17] These progressions in each of the seven keys. */
  const progressions = (keys, list) => keys.split(' ').flatMap((key) => list.split(' ').map((p) => `${key} ${p}`))

  // ---------- degrees of a key ----------
  /** [H-5] A question is 'D 5' or 'F#m 3': the key and the degree. The buttons: */
  const DEGREES = ['1', '2', '3', '4', '5', '6', '7']
  const toneOf = (id) => (id.includes('m') ? 'minor' : 'major')
  const isDegree = (id) => / \d$/.test(id)
  /** [H-5] I–IV–V–I around the tonic; the leading note is a semitone below it, in minor too. */
  function cadence(key) {
    const s = scale(key, 'treble'), home = [s[0], s[2], s[4]]
    return [home, [s[0], s[3], s[5]], [away(s[0], -1, -1), s[1], s[4]], home]
  }
  /** How it sounds before a question, and how long, in seconds. */
  const CADENCE = 2.4
  const opening = (id) => cadence(id.split(' ')[0]).flatMap((ids, i) => ids.map((x) => ({ time: i * 0.5, id: x, len: i < 3 ? 0.5 : 0.9, volume: 0.15 })))
  /** What the stave shows after a question by ear: [H-4, H-6] both sounds, [H-7] all three, [H-5] the tonic and the sound. */
  function heardNotes(id) {
    if (isChord(id)) return voices(id)
    if (isInterval(id)) return ends(id)
    if (!isDegree(id)) return id.split(' ')
    const s = scale(id.split(' ')[0], 'treble')
    return [s[0], s[choice(id)]]
  }
  /** [L-14] These degrees in every key; three signs at most, the tonics fill the octave: the height of the sound tells nothing. */
  const degrees = (keys, list) => keys.split(' ').flatMap((key) => [...list].map((n) => `${key} ${n}`))
  const MAJOR_EAR = 'C D Eb F G A Bb', MINOR_EAR = 'Cm Dm Em F#m Gm Am Bm'

  // ---------- note values and rests ----------
  /** [V-1] A value is a note 'n4' or a rest 'r4'; the number is its share of a whole one. A beat is a quarter.
   *  [V-4] After the number: '.' — a dot, 't' — one of a triplet, '~' — a tie to the next note: 'n4.', 'n8t', 'n4~ n8'. */
  const VALUES = [1, 2, 4, 8, 16], BEATS = ['4', '2', '1', '½', '¼']
  /** [V-4] The buttons in the lessons about dots and ties. */
  const LONG_BEATS = ['3', '2', '1½', '1', '¾']
  /** The beats of one value or of several together. */
  const beats = once((id) => id.split(' ').reduce((sum, v) => {
    const [, n, dot, triplet] = /^.(\d+)(\.?)(t?)/.exec(v)
    return sum + 4 / n * (dot ? 1.5 : 1) * (triplet ? 2 / 3 : 1)
  }, 0))
  /** Beats as they are written: 1.5 → '1½'. */
  const say = (x) => `${Math.floor(x) || ''}${{ 0: '', 0.25: '¼', 0.5: '½', 0.75: '¾' }[x % 1]}`
  /** [V-4] Where the length of a dotted note or of two tied ones comes from: '1 + ½ = 1½'. */
  function addUp(id) {
    const all = beats(id), parts = id.includes('~') ? id.split(' ').map(beats) : [all / 1.5, all / 3]
    return `${parts.map(say).join(' + ')} = ${say(all)}`
  }
  /** [V-2] The number of the right button. One value: its place in BEATS; a pair 'n2 r4': 0 — the left one is longer, 1 — equal, 2 — the right one.
   *  `buttons` — what is written on them, if not BEATS or FILLS.
   *  [M-2] A bar without one note: the place of the note in FILLS. [M-3] Two bars: the place of the bar line. [M-6, M-7] A full bar: its time signature, [M-10] or its groups.
   *  [H-4] Two sounds: 0 — the second one is higher, 1 — the same, 2 — lower. [H-5] A degree: its place in DEGREES. [H-6] An interval: its place in INTERVALS.
   *  [H-7] A chord: its place in KINDS or, when the inversion is asked, in TURNS. */
  const choice = (id, buttons = id.includes('?') ? FILLS : BEATS) => {
    if (isDegree(id)) return DEGREES.indexOf(id.at(-1))
    if (isChord(id)) return / \d/.test(id) ? TURNS.indexOf(turnOf(id)) : KINDS.indexOf(kindOf(id))
    if (isInterval(id)) return SHAPES[id.split(' ')[1].slice(1)][0][1] - 1
    if (/^[A-G]/.test(id)) return 1 - Math.sign(distance(id))
    if (id.includes('|')) return id.split(' ').indexOf('|') - 2
    if (id.includes('?')) return buttons.indexOf(/\?([\d.]+)/.exec(id)[1])
    if (groupsOf(id).length) return SPLITS.indexOf(groupsOf(id).join('+'))
    if (id[1] === '/') return (inEighths(id) ? PULSES : METERS).indexOf(id.slice(0, 3))
    const [a, b] = id.split(' ')
    return b && !a.endsWith('~') ? 1 + Math.sign(beats(b) - beats(a)) : buttons.indexOf(say(beats(id)))
  }
  /** [V-3] Where to draw one value around `middle`, in the units of layout(). `glyph` is the head or the rest itself. [V-4] `dot`: its middle. */
  function valueAt(id, middle) {
    const n = parseInt(id.slice(1)), rest = id[0] === 'r'
    const x = middle - (n === 1 && !rest ? 8.4 : 6), y = rest ? (n === 1 ? 10 : 20) : 25
    return { id, x, y, glyph: rest ? `rest${n}` : { 1: 'whole', 2: 'half' }[n] ?? 'head',
      stem: rest || n === 1 ? null : { x: x + 11.3, from: y - 1.7, to: y - 35 }, flag: !rest && n > 4 ? `flag${n}` : '',
      dot: id.includes('.') ? { x: x + 17, y } : null }
  }
  /** [V-4] Ties: [from, to] under the heads. */
  const tiesOf = (values) => values.flatMap((v, i) => (v.id.endsWith('~') ? [[v.x + 6, values[i + 1].x + 6]] : []))
  /** [V-3] One value or a pair. */
  function layoutValues(id) {
    const ids = id.split(' '), values = ids.map((v, i) => valueAt(v, ids.length > 1 ? 30 + i * 44 : 52))
    return { width: 104, lines: [0, 10, 20, 30, 40], values, ties: tiesOf(values) }
  }
  /** [L-6] Pairs to compare: a value and the next shorter one, or a note and the rest of the same length, in both orders. */
  const PAIRS = VALUES.flatMap((n, i) => [`n${n} r${n}`, ...(i ? ['n', 'r'].flatMap((a) => ['n', 'r'].map((b) => `${a}${VALUES[i - 1]} ${b}${n}`)) : [])])
    .flatMap((id) => [id, id.split(' ').reverse().join(' ')])

  // ---------- bars ----------
  /** [M-1] Full bars of up to five signs. Beats are never hidden: no syncopation here. */
  const BARS = {
    '4/4': ['n1', 'n2 n2', 'n2 r2', 'n2 n4 n4', 'n4 n4 n2', 'r4 n4 n2', 'n4 n4 n4 n4', 'n2 n4 n8 n8', 'n4 n8 n8 n2', 'n2 n4 r8 n8', 'n2 r4 n8 n8', 'n4 n4 n4 n8 n8', 'n2 n4 n8 n16 n16'],
    '3/4': ['n2 n4', 'n4 n2', 'n2 r4', 'n4 n4 n4', 'n2 n8 n8', 'n4 r4 n4', 'n4 n4 n8 n8', 'n8 n8 n4 n4', 'n2 n8 n16 n16', 'n4 n8 n8 n8 n8', 'n4 r4 n8 n16 n16'],
    '2/4': ['n2', 'n4 n4', 'n4 r4', 'n4 n8 n8', 'n8 n8 n4', 'r4 n8 n8', 'n8 n8 n8 n8', 'n8 n8 r8 n8', 'n4 n8 n16 n16', 'n8 n8 n8 n16 n16'],
  }
  /** [M-2] The notes to fill a bar with. A bar without one note is '3/4 n2 ?4'. */
  const FILLS = ['2', '4', '8', '16']
  /** [M-8] Bars with dotted notes; '+' is a beam. A dotted note starts on a beat, the short one after it ends the beat. */
  const DOTTED = {
    '4/4': ['n2. n4', 'n4 n2.', 'n2. n8+n8', 'n4. n8 n2', 'n2 n4. n8', 'n4. n8 n4 n4', 'n4 n4 n4. n8', 'n4. n8 n4. n8', 'n4. n8 n8+n8 n4', 'n8.+n16 n4 n2', 'n2 n4 n8.+n16'],
    '3/4': ['n2.', 'n4. n8 n4', 'n4 n4. n8', 'n4. n8 n8+n8', 'n8.+n16 n2', 'n2 n8.+n16', 'n8.+n16 n4 n4', 'n4 n4 n8.+n16'],
    '2/4': ['n4. n8', 'n8.+n16 n4', 'n4 n8.+n16', 'n8+n8 n8.+n16', 'n8.+n16 n8.+n16'],
  }
  /** [M-8] The notes to fill such a bar with. */
  const DOT_FILLS = ['2.', '2', '4.', '4', '8']
  const eachBar = (make, set = BARS) => Object.entries(set).flatMap(([meter, bars]) => bars.flatMap((bar) => make(meter, bar.split(' '), bars)))
  /** Every bar of two signs or more without one of its notes: of equal notes the last one goes. */
  const gaps = (fills, set) => eachBar((meter, bar) => bar.length < 2 ? [] : fills.filter((n) => bar.includes(`n${n}`))
    .map((n) => [meter, ...bar.map((v, i) => (i === bar.lastIndexOf(`n${n}`) ? `?${n}` : v))].join(' ')), set)
  const GAPS = gaps(FILLS, BARS)
  const small = (id) => /r|16/.test(id)
  /** [M-3] Two full bars, five signs together: '2/4 n2 | n4 n8 n16 n16'. */
  const LINES = eachBar((meter, bar, bars) => bars.filter((b) => b.split(' ').length + bar.length === 5).map((b) => `${meter} ${bar.join(' ')} | ${b}`))
  /** [M-6] The answers about a full bar of BARS. [M-7] The answers about a bar of GROUPS. */
  const METERS = ['2/4', '3/4', '4/4'], PULSES = ['3/4', '6/8']
  /** [M-7] Bars of six eighths; '+' is a beam, it joins the eighths of one beat. In 6/8 a beat ends in the middle of the bar, in 3/4 never. */
  const GROUPS = {
    '3/4': ['n8+n8 n8+n8 n8+n8', 'n4 n8+n8 n8+n8', 'n8+n8 n4 n8+n8', 'n8+n8 n8+n8 n4', 'n4 n8+n8 n4', 'n8+n8 n4 n4', 'n4 n4 n8+n8', 'n2 n8+n8', 'n8+n8 n2', 'r4 n8+n8 n8+n8', 'n8+n8 n8+n8 r4'],
    '6/8': ['n8+n8+n8 n8+n8+n8', 'n4 n8 n8+n8+n8', 'n8+n8+n8 n4 n8', 'n8 n4 n8+n8+n8', 'n8+n8+n8 n8 n4', 'n4 n8 n4 n8', 'n4 n8 n8 n4', 'n8 n4 n4 n8', 'n8 n4 n8 n4', 'n4 r8 n8+n8+n8', 'n8+n8+n8 n4 r8'],
  }
  /** [M-10] Bars of 5/4 and 7/8. The groups are a part of the time signature: '7/8:223' — two, two and three eighths, '5/4:32' — three and two quarters.
   *  Notes and beams never cross from group to group and fit no other groups of this time signature: the answer is always one. */
  const ODD = {
    '5/4:32': ['n2. n2', 'n2. n4 n4', 'n4 n2 n2', 'n4 n2 n4 n4', 'n2. n8+n8 n4', 'n2. n4 n8+n8', 'n4 n2 n8+n8 n4', 'n8+n8 n2 n2', 'n4 n4. n8 n2', 'n2. r4 n4'],
    '5/4:23': ['n2 n2.', 'n4 n4 n2.', 'n2 n2 n4', 'n4 n4 n2 n4', 'n8+n8 n4 n2.', 'n4 n8+n8 n2.', 'n4 n4 n2 n8+n8', 'n2 n2 n8+n8', 'n2 n4. n8 n4', 'n4 r4 n2.'],
    '7/8:223': ['n8+n8 n8+n8 n8+n8+n8', 'n4 n4 n4.', 'n4 n4 n8+n8+n8', 'n8+n8 n8+n8 n4.', 'n4 n8+n8 n8+n8+n8', 'n8+n8 n4 n4.', 'n4 n4 n4 n8', 'n8+n8 n4 n8+n8+n8'],
    '7/8:232': ['n8+n8 n8+n8+n8 n8+n8', 'n4 n4. n4', 'n4 n8+n8+n8 n4', 'n8+n8 n4. n8+n8', 'n4 n4. n8+n8', 'n8+n8 n4. n4', 'n8+n8 n8+n8+n8 n4', 'n4 n8+n8+n8 n8+n8'],
    '7/8:322': ['n8+n8+n8 n8+n8 n8+n8', 'n4. n4 n4', 'n8+n8+n8 n4 n4', 'n4. n8+n8 n8+n8', 'n4. n4 n8+n8', 'n4. n8+n8 n4', 'n8 n4 n4 n4', 'n8+n8+n8 n4 n8+n8'],
  }
  /** [M-10] The answers about a bar of ODD, and the groups of a bar: ['2', '2', '3'], none in other time signatures. */
  const SPLITS = ['3+2', '2+3', '2+2+3', '2+3+2', '3+2+2']
  const groupsOf = (id) => [...(/:(\d+)/.exec(id)?.[1] ?? '')]
  const inEighths = (id) => id[0] === '6' || !!GROUPS[id.slice(0, 3)]?.includes(id.slice(4))
  /** [T-5] Bars only to be tapped, up to six signs. Dotted notes in 6/8: a dotted quarter is a beat. */
  const DOTTED_6 = { '6/8': ['n4. n4.', 'n4. n8+n8+n8', 'n8+n8+n8 n4.', 'n4. n4 n8', 'n4 n8 n4.'] }
  /** [T-5] Tied notes: the first starts on a beat, the second is not tapped. */
  const TIED = {
    '4/4': ['n4~ n8+n8 n2', 'n2 n4~ n8+n8', 'n2~ n8+n8 n4', 'n4 n4~ n8+n8 n4', 'n4~ n8+n8 n4 n4', 'n4 n4~ n4 n4', 'n4~ n8+n8 n4~ n8+n8'],
    '3/4': ['n4~ n8+n8 n4', 'n4 n4~ n8+n8', 'n2~ n8+n8', 'n8+n8 n4~ n8+n8', 'n4~ n8+n8 n8+n8'],
    '2/4': ['n4~ n8+n8'],
    '6/8': ['n4.~ n8+n8+n8', 'n4.~ n4 n8'],
  }
  /** [T-5] Syncopation: a note starts on a weak place and lasts over a stronger one. */
  const SYNCOPATED = {
    '4/4': ['n8 n4 n8 n2', 'n2 n8 n4 n8', 'n8 n4 n8 n4 n4', 'n4 n4 n8 n4 n8', 'n4 n2 n4', 'n8 n4 n4 n4 n8', 'n4 n8+n8~ n8+n8 n4', 'n8+n8~ n8+n8 n2', 'n4. n8~ n2', 'r8 n4 n8 n2'],
    '3/4': ['n8 n4 n8 n4', 'n4 n8 n4 n8', 'n8+n8~ n8+n8 n4', 'n4 n8+n8~ n8+n8', 'r8 n4 n8 n4'],
    '2/4': ['n8 n4 n8', 'n8+n8~ n8+n8', 'n8 n4.', 'r8 n4 n8'],
  }
  /** [T-5] A triplet of eighths takes one beat; next to it — pairs of eighths, to feel the difference. */
  const TRIPLETS = Object.fromEntries(Object.entries({
    '4/4': ['3 n4 n2', 'n4 3 n2', 'n2 3 n4', 'n2 n4 3', '3 n4 n4 n4', 'n4 3 n4 n4', 'n4 n4 3 n4'],
    '3/4': ['3 n2', 'n2 3', '3 n4 n4', 'n4 3 n4', 'n4 n4 3', 'n8+n8 3 n4', 'n4 3 n8+n8', 'n4 n8+n8 3'],
    '2/4': ['3 n4', 'n4 3', '3 n8+n8', 'n8+n8 3', '3 3'],
  }).map(([meter, bars]) => [meter, bars.map((bar) => bar.replace(/3/g, 'n8t+n8t+n8t'))]))
  const full = (bars) => Object.entries(bars).flatMap(([meter, list]) => list.map((bar) => `${meter} ${bar}`))
  /** [M-4] Where to draw a bar or two, in the units of layout(). `places`: where the bar line may go, only for two bars.
   *  `beams`: [from, to]; `stubs` — short second beams, of a sixteenth after a dotted eighth; `triplets` — the middles of their beams. `asked`: the question is the time signature. */
  function layoutBar(id) {
    const [meter, ...rest] = id.split(/[ +]/), signs = rest.filter((v) => v !== '|'), step = 140 / signs.length
    const values = signs.map((v, i) => ({ ...valueAt(v.replace('?', 'n'), 28 + step * (i + 0.5)), missing: v[0] === '?' }))
    const places = signs.length === rest.length ? [] : values.slice(1).map((v, i) => (values[i].x + (values[i].flag ? 22 : 12) + v.x) / 2)
    const beams = [], stubs = [], triplets = []
    let i = 0
    for (const group of id.split(' ').slice(1).map((g) => g.split('+').length)) {
      const joined = values.slice(i, i += group)
      if (group === 1) continue
      for (const v of joined) v.flag = ''
      const from = joined[0].stem.x, to = joined.at(-1).stem.x
      beams.push([from, to])
      if (joined.at(-1).id === 'n16') stubs.push([to - 8, to])
      if (joined[0].id === 'n8t') triplets.push((from + to) / 2)
    }
    return { width: 174, asked: !/[?|]/.test(id), beams, stubs, triplets, ties: tiesOf(values), lines: [0, 10, 20, 30, 40], time: meter.slice(0, 3).split('/').map((n, i) => ({ glyph: `time${n}`, x: 4, y: 10 + i * 20 })), values, places }
  }
  /** [M-5] The first bar in beats: '2 + ½ + ½ = 3'; a triplet is one beat. [M-7] Of six eighths — the beats in eighths: '3 + 3'; [M-10] in 5/4 and 7/8 — the groups. */
  function sumOf(id) {
    if (groupsOf(id).length) return groupsOf(id).join(' + ')
    if (inEighths(id)) return id[0] === '6' ? '3 + 3' : '2 + 2 + 2'
    const [meter, ...groups] = id.split(' | ')[0].split(' ')
    const parts = groups.flatMap((g) => (g.includes('t') ? [g.replaceAll('+', ' ')] : g.split('+')))
    return `${parts.map((v) => say(beats(v))).join(' + ')} = ${meter[0]}`
  }

  // ---------- bars by ear ----------
  /** [H-1] The beats due before `until`, from the next one on (audio-clock seconds): what to play and where to go on from. `beats` — a bar of
   *  the metronome, { len: seconds, level }; they may be uneven. */
  function ticks(next, beat, beats, until) {
    const out = []
    while (next < until) { out.push({ time: next, beat }); next += beats[beat].len; beat = (beat + 1) % beats.length }
    return { out, next, beat }
  }
  const lengthOf = (beats) => beats.reduce((sum, b) => sum + b.len, 0)
  /** Which beat goes on `time` seconds after the first one; −1 before it. */
  function beatAt(beats, time) {
    let left = time % lengthOf(beats)
    return time < 0 ? -1 : beats.findIndex(({ len }) => (left -= len) < 0)
  }
  /** What a beat sounds like, by its `level`: 0 — weak, 1 — the first of the second group, 2 — the first of the bar. */
  const CLICKS = ['E4', 'C#4', 'A3']
  /** The beats of a bar when a quarter lasts `quarter` seconds. In 6/8 a beat is three eighths; [H-3] in 7/8 — a group, so the beats are uneven;
   *  in 5/4 — a quarter, and the second group is marked. */
  function pulseOf(id, quarter) {
    const groups = groupsOf(id).map(Number), five = id[0] === '5'
    const lens = id[0] === '7' ? groups.map((n) => n / 2) : id.startsWith('6/8') ? [1.5, 1.5] : Array(+id[0]).fill(1)
    return lens.map((len, i) => ({ len: len * quarter, level: i === 0 ? 2 : five && i === groups[0] ? 1 : 0 }))
  }
  /** [T-1] The signs of a bar in quarters: when each starts and how long it sounds; 0 — a rest or a note tied to the one before. */
  function spans(id) {
    const signs = id.split(/[ +]/).slice(1), out = []
    let at = 0, first = null // of the tied notes
    signs.forEach((v, i) => {
      const len = beats(v), tied = i > 0 && signs[i - 1].endsWith('~')
      out.push({ at, len: v[0] === 'n' && !tied ? len : 0 })
      if (tied) first.len += len
      else first = out[i]
      at += len
    })
    return out
  }
  /** [H-4, H-6] A pair: one sound, then the other, or both at once. [H-5] A degree: the cadence, then the sound.
   *  [H-7] A chord: all at once; `apart`, when the answer is known, — first note by note from the lowest one. [H-8] A progression: chord after chord.
   *  [H-2] A bar over and over, 120 quarters a minute: the beats — a low loud note for the strong one — and the notes of the bar above them.
   *  `time` and `len` in seconds. Whole bars, six seconds or, in 5/4 and 7/8, a little more: the length does not give the answer away. */
  function sounds(id, apart = false) {
    if (isDegree(id)) {
      return [...opening(id), { time: CADENCE, id: heardNotes(id)[1], len: 1.2, volume: 0.4 }]
    }
    if (isProgression(id)) return chordsOf(id).flatMap((ids, i) => ids.map((x) => ({ time: i * 0.9, id: x, len: i < 3 ? 0.9 : 1.6, volume: 0.2 })))
    if (isChord(id)) {
      const ids = voices(id), start = apart ? 1.5 : 0
      return [...(apart ? ids.map((x, i) => ({ time: i * 0.5, id: x, len: 0.5, volume: 0.4 })) : []), ...ids.map((x) => ({ time: start, id: x, len: 1.6, volume: 0.2 }))]
    }
    if (id.includes('=')) return ends(id).map((x) => ({ time: 0, id: x, len: 1.6, volume: 0.3 }))
    if (/^[A-G]/.test(id)) return heardNotes(id).map((x, i) => ({ time: i * 0.8, id: x, len: 0.8, volume: 0.4 }))
    const beats = pulseOf(id, 0.5), bar = lengthOf(beats), end = Math.ceil(6 / bar) * bar, out = []
    for (const { time, beat } of ticks(0, 0, beats, end).out) out.push({ time, id: CLICKS[beats[beat].level], len: 0.3, volume: [0.15, 0.3, 0.45][beats[beat].level] })
    for (let from = 0; from < end; from += bar) {
      for (const { at, len } of spans(id)) if (len) out.push({ time: from + at / 2, id: 'A5', len: len / 2, volume: 0.15 })
    }
    return out
  }

  // ---------- rhythmic dictation ----------
  /** [H-9] What a rhythm is written with, as the buttons stand: the notes, the same with a dot and a triplet, the rests. */
  const TRIPLET = 'n8t+n8t+n8t', INK = ['n2', 'n4', 'n8', 'n16', 'n2.', 'n4.', 'n8.', TRIPLET, 'r2', 'r4', 'r8']
  const lasts = (sign) => (sign === TRIPLET ? 1 : beats(sign))
  /** What is written is a list of { id, at }: a sign and the beat it starts on. How many beats are written: */
  const written = (signs) => signs.reduce((sum, s) => sum + lasts(s.id), 0)
  const writeOn = (signs, id) => [...signs, { id, at: written(signs) }]
  /** A question is a bar, '3/4 n4 n8 n8 n4', or two: '2/4 n4 n4 | n2'; [H-12] a melody may have four. Its signs: */
  const signsOf = (id) => id.replaceAll(' |', '').split(' ').slice(1).reduce((signs, v) => writeOn(signs, v), [])
  /** [H-9] Is there room for one more sign? Nothing goes over a bar line. */
  const fits = (id, signs, sign) => written(signs) < written(signsOf(id)) && written(signs) % id[0] + lasts(sign) <= id[0]
  /** [H-9] What is right in the answer. It is cut where a sign starts both in it and in the question, and each piece { from, to } is `ok` when it sounds
   *  the same: the notes start together and last as long. How the rests are written does not matter. */
  function compare(id, signs) {
    const right = signsOf(id), within = (list, from, to) => list.filter((s) => s.at >= from && s.at < to)
    const notes = (list) => list.filter((s) => s.id[0] === 'n').map((s) => `${s.at} ${s.id}`).join()
    const cuts = [...right.map((s) => s.at).filter((at) => signs.some((s) => s.at === at)), written(right)]
    return cuts.slice(1).map((to, i) => {
      const from = cuts[i], mine = within(signs, from, to)
      return { from, to, ok: written(mine) === to - from && notes(mine) === notes(within(right, from, to)) }
    })
  }
  /** [H-9] The sign to correct the answer with: the first one missing in the first wrong piece; all is right → undefined. */
  function nextSign(id, signs) {
    const piece = compare(id, signs).find((p) => !p.ok)
    return piece && signsOf(id).find((s) => s.at >= piece.from && !signs.some((x) => x.fixed && x.at === s.at))
  }
  /** Puts that sign, `fixed`, in the place of the wrong ones. */
  function mend(id, signs) {
    const piece = compare(id, signs).find((p) => !p.ok), next = nextSign(id, signs)
    return [...signs.filter((s) => s.fixed || s.at < piece.from || s.at >= piece.to), { ...next, fixed: true }].sort((a, b) => a.at - b.at)
  }
  /** [H-9] What sounds, 80 quarters a minute: a bar of count, then the rhythm over the same clicks, quieter. The notes are `held`: their length is heard. */
  function dictated(id) {
    const beats = pulseOf(id, 0.75), bar = lengthOf(beats), end = bar * (id.includes('|') ? 3 : 2)
    const clicks = ticks(0, 0, beats, end - 0.01).out.map(({ time, beat }) => ({ time, id: CLICKS[beats[beat].level], len: 0.3, volume: (beat ? 0.25 : 0.45) * (time < bar ? 1 : 0.6) }))
    return [...clicks, ...spans(id.replace(' |', '')).filter((s) => s.len).map(({ at, len }) => ({ time: bar + at * 0.75, id: 'A5', len: len * 0.75 - 0.05, volume: 0.15, held: true }))]
  }
  /** [H-9] Where to draw the signs of a question, in the units of layout(), values and beams as in layoutBar(). Every sign stands at its moment: nothing moves when the next
   *  one comes, and an answer stands right above the question. `per` — the parts of a beat that need a place of their own; `left`, `room` — where the signs begin and
   *  how much place there is for them. `beats`: the place of each beat. */
  function layoutInk(id, signs, per = 2, left = 28, room = 140) {
    const size = +id[0], total = written(signsOf(id)), wide = Math.max(room / total, 17.5 * per), xAt = (t) => left + t * wide + (t >= size && t < total ? 12 : 0)
    const values = signs.flatMap((s) => s.id.split('+').map((v, i, all) => {
      const at = s.at + i / all.length
      return { ...valueAt(v, xAt(at) + 9), at: s.at, fixed: !!s.fixed, group: all[1] ? `3 ${s.at}` : v[0] === 'n' && beats(v) < 1 ? Math.floor(at) : null }
    }))
    const beams = [], stubs = [], triplets = []
    for (let i = 0, end; i < values.length; i = end) {
      for (end = i + 1; values[i].group !== null && values[end]?.group === values[i].group;) end++
      const joined = values.slice(i, end), short = (v) => v?.id === 'n16'
      if (joined.length === 1) continue
      for (const v of joined) v.flag = ''
      const xs = joined.map((v) => v.stem.x)
      beams.push([xs[0], xs.at(-1)])
      if (joined[0].id === 'n8t') triplets.push(xs[1])
      joined.forEach((v, k) => {
        if (!short(v)) return
        if (short(joined[k + 1])) stubs.push([xs[k], xs[k + 1]])
        else if (!short(joined[k - 1])) stubs.push(k ? [xs[k] - 8, xs[k]] : [xs[k], xs[k] + 8])
      })
    }
    const time = id.slice(0, 3).split('/').map((n, i) => ({ glyph: `time${n}`, x: 4, y: 10 + i * 20 })), two = total > size
    return { width: left + 8 + total * wide + (two ? 12 : 0), lines: [0, 10, 20, 30, 40], time, values, beams, stubs, triplets, ties: [], lineX: two ? xAt(size) - 3 : null,
      beats: Array.from({ length: total }, (_, i) => ({ x: xAt(i), width: wide })), xAt }
  }

  // ---------- melodic dictation ----------
  /** [H-10] A question is 'D 1234 2/4 n4 n4 | n4 n4': the key, the degree of each note, 8 — the tonic above, and the rhythm, which is given. The buttons: */
  const TO_EIGHT = [...DEGREES, '8']
  const rhythmOf = (id) => id.split(' ').slice(2).join(' ')
  const notesOf = (id, steps) => { const all = scale(id.split(' ')[0], 'treble'); return steps.map((step) => all[step]) }
  /** The melody itself from the moment `start`, 80 quarters a minute, the notes `held`. */
  function tones(id, start) {
    const notes = notesOf(id, stepsOf(id))
    return signsOf(rhythmOf(id)).map((s, i) => ({ time: start + s.at * 0.75, id: notes[i], len: lasts(s.id) * 0.75 - 0.05, volume: 0.35, held: true }))
  }
  /** [H-10] What sounds: the cadence, then the melody. */
  const sung = (id) => [...opening(id), ...tones(id, CADENCE)]
  /** [H-10] Where to draw the notes put so far, `steps` — a list of buttons, in the units of layout(): `signs` of the key at the clef, `values` as in layoutBar(), but at their
   *  own height: `up` — which way the stem goes. A `beam` is [from, to, its top]. `rhythm`: the whole rhythm, as in layoutInk(), right above; `middles` of all the notes.
   *  The rhythm is given; [H-12] if not — `all` the signs written so far. */
  function layoutMelody(id, steps, all = signsOf(rhythmOf(id))) {
    const key = id.split(' ')[0], rhythm = rhythmOf(id), ink = (signs) => layoutInk(rhythm, signs, 1, 96, 184), whole = ink(all)
    const { notes, ...stave } = layout(notesOf(id, steps), 'treble'), put = ink(all.slice(0, steps.length)).values
    const values = put.map((v, i) => {
      const mates = put.flatMap((x, k) => (k === i || v.group !== null && x.group === v.group ? [notes[k].y] : [])), low = Math.max(...mates), high = Math.min(...mates), up = low + high > 40
      const { y, id: note, ledgers } = notes[i]
      return { ...v, note, y, ledgers, up, stem: { x: v.x + (up ? 11.3 : 0.6), from: y + (up ? -1.7 : 1.7), to: up ? Math.min(high - 35, 20) : Math.max(low + 35, 20) },
        dot: v.dot && { x: v.dot.x, y: y % 10 ? y : y - 5 } } // a dot stands in a space
    })
    const beams = values.slice(1).flatMap((v, i) => (v.group !== null && v.group === values[i].group ? [[values[i].stem.x, v.stem.x, v.up ? v.stem.to : v.stem.to - 5]] : []))
    return { ...stave, width: whole.width, signs: layoutSigns(signature(key, 'treble'), 'treble').signs, time: whole.time.map((t) => ({ ...t, x: 72 })), lineX: whole.lineX - 3, values, beams,
      rhythm: whole, middles: whole.values.map((v) => v.x + 6) }
  }
  /** [G-2] What the history keeps: a melody hardly ever comes twice, so it is the moves — 'major 1-3', the first note is 'major 3' — each with `ok`: was it to the right note.
   *  [H-13] A note not heard at all is a mistake in the rhythm: nothing is known about its move. */
  function moves(id, said) {
    const steps = stepsOf(id), ok = {}
    steps.forEach((step, i) => {
      if (said[i] === undefined) return
      const move = moveOf(id, steps[i - 1], step)
      ok[move] = ok[move] !== false && said[i] === step
    })
    return ok
  }
  const moveOf = (key, from, to) => `${toneOf(key)} ${from === undefined ? '' : `${from + 1}-`}${to + 1}`
  const stable = (step) => [0, 2, 4, 7].includes(step), semitones = once((key) => scale(key, 'treble').map((n) => midi(note(n))))
  /** [H-11] May a melody leap so? `all` — semitones(), `near` — only between 1, 3, 5 and 8. */
  const canLeap = (all, near, from, to) => Math.abs(to - from) > 1 && Math.abs(to - from) < 5 && from !== 6 && Math.abs(all[to] - all[from]) !== 6 && (!near || stable(from) && stable(to))
  /** [H-11] Makes a question by the rules of the lesson, `random` gives numbers 0 ≤ r < 1: another key than in the question before, `prev`, one of the rhythms, then note
   *  after note; the moves the user misses come more often,
   *  [H-14] and so do the bars; `weightOf` — as in pick(). A dead end takes the last note back. */
  function compose(progress, level, prev, random, weightOf = (id) => weight(progress, level, id)) {
    const { keys, steps, leaps, near, rhythms } = level.melody, any = (list) => list[Math.floor(random() * list.length)]
    const key = any(keys.split(' ').filter((k) => k !== prev?.split(' ')[0])), rhythm = draw(rhythms, (x) => Math.max(...barsOf(x).map(weightOf)), random()), count = signsOf(rhythm).length, all = semitones(key)
    const leapAt = [] // the numbers of the notes a leap leads to, never two in a row
    while (leapAt.length < leaps) leapAt.push(any(Array.from({ length: count - 1 }, (_, i) => i + 1).filter((i) => leapAt.every((x) => Math.abs(x - i) > 1))))
    const list = [...steps].map((n) => n - 1), last = (step) => (level.tune ? step % 7 === 0 : stable(step))
    const legal = (put, to) => {
      const [first, before, from] = [put.at(-3), put.at(-2), put.at(-1)], way = to - from, far = Math.abs(way), came = from - before
      if (from === undefined) return stable(to)
      if (leapAt.includes(put.length)) return canLeap(all, near, from, to)
      if (Math.abs(came) > 2) return way === -Math.sign(came)
      return far < 2 && !(way === 0 && (came === 0 || put.filter((x, i) => x === put[i - 1]).length > 1)) && !(to === before && from === first)
    }
    const grow = (put) => {
      if (put.length === count) return last(put.at(-1)) ? put : null
      let left = list.filter((to) => legal(put, to))
      while (left.length) {
        const to = draw(left, (x) => weightOf(moveOf(key, put.at(-1), x)) * (x === put.at(-1) ? 0.5 : 1), random()), done = grow([...put, to])
        if (done) return done
        left = left.filter((x) => x !== to)
      }
      return null
    }
    const done = grow([]) // a few places for the leaps cannot be reached
    return done ? `${key} ${done.map((step) => step + 1).join('')} ${rhythm}` : compose(progress, level, prev, random)
  }

  // ---------- a melody with its rhythm ----------
  /** [H-12] A question is as in [H-10], of two bars or four: 'C 3211 2/4 n4 n4 | n4 n4'. The rhythm is not given, it is written with these signs: */
  const LENGTHS = ['n2.', 'n2', 'n4.', 'n4', 'n8']
  /** The bars of a rhythm: '2/4 n4 n4 | n2' → ['2/4 n4 n4', '2/4 n2']. */
  const barsOf = (rhythm) => rhythm.slice(4).split(' | ').map((bar) => `${rhythm.slice(0, 3)} ${bar}`)
  /** [H-12] A melody by two bars: they stand in one row and may be heard apart. */
  function halves(id) {
    const [key, degrees] = id.split(' '), bars = barsOf(rhythmOf(id)), out = []
    for (let i = 0, from = 0; i < bars.length; i += 2) {
      const rhythm = `${bars[i]} |${bars[i + 1].slice(3)}`, count = signsOf(rhythm).length
      out.push(`${key} ${degrees.slice(from, from += count)} ${rhythm}`)
    }
    return out
  }
  /** [H-12] What sounds, 80 quarters a minute: the cadence, a chord to a beat, is the count; then the melody over the same clicks, quieter. `part`: only these two bars
   *  after a bar with the first chord. The clicks are too high and short to have a pitch: it would be heard as a wrong note. */
  function timed(id, part) {
    const beats = pulseOf(rhythmOf(id), 0.75), bar = lengthOf(beats), chords = cadence(id.split(' ')[0]).slice(0, part === undefined ? 4 : 1)
    const start = bar * Math.ceil(chords.length / beats.length), notes = tones(halves(id)[part] ?? id, start), end = start + bar * (part === undefined ? barsOf(rhythmOf(id)).length : 2)
    return [...ticks(0, 0, beats, end - 0.01).out.map(({ time, beat }) => ({ time, id: 'C8', len: 0.05, volume: (beat ? 0.12 : 0.3) * (time < start ? 1 : 0.6) })),
      ...chords.flatMap((ids, i) => ids.map((x) => ({ time: i * 0.75, id: x, len: i < chords.length - 1 ? 0.75 : start - i * 0.75, volume: 0.15 }))), ...notes]
  }
  /** [H-12] The answer is a list of taps: a sign adds a note, a degree — the number of its button — goes to the first note without one. What is written: */
  const jotted = (taps) => ({ ink: taps.filter((t) => typeof t === 'string').reduce((signs, v) => writeOn(signs, v), []), steps: taps.filter((t) => typeof t === 'number') })
  /** [H-15] A full answer to a dictation written down as a question, so that it sounds the same way: `ink` — its signs, `steps` — the degrees when it is a melody. */
  function asWritten(id, { ink, steps }) {
    const melody = /^[A-G]/.test(id), rhythm = melody ? rhythmOf(id) : id
    const bars = barsOf(rhythm).map((_, i) => ink.filter((s) => Math.floor(s.at / rhythm[0]) === i).map((s) => s.id).join(' '))
    return `${melody ? `${id.split(' ')[0]} ${steps.map((step) => step + 1).join('')} ` : ''}${rhythm.slice(0, 3)} ${bars.join(' | ')}`
  }
  /** Are the bars full, and has every note a degree? */
  const isFull = (id, { ink, steps }) => written(ink) === written(signsOf(rhythmOf(id))) && steps.length === ink.length
  /** [H-13] The degree the user gave to each note of the question. Bar by bar: with as many notes in it as there should be — in order, so that a mistake in the rhythm is not
   *  taken for one in the pitch; otherwise — to the notes that start together; undefined — there is no such note. */
  function matched(id, { ink, steps }) {
    const right = signsOf(rhythmOf(id)), barOf = (s) => Math.floor(s.at / rhythmOf(id)[0])
    return right.map((s) => {
      const [mine, all] = [ink, right].map((list) => list.filter((x) => barOf(x) === barOf(s)))
      return steps[ink.indexOf(mine.length === all.length ? mine[all.indexOf(s)] : mine.find((x) => x.at === s.at))]
    })
  }
  /** [H-13] What to correct the answer with, first the rhythm, then the degrees `said`, as from matched(): a sign, the number of a button or, when all is right, undefined. */
  const nextTap = (id, { ink, said }) => nextSign(rhythmOf(id), ink)?.id ?? stepsOf(id)[wrongAt(id, said)]
  /** [H-14] Which bars of the rhythm were written right: { '2/4 n4 n4': true }. */
  function barsRight(id, ink) {
    const size = +rhythmOf(id)[0], bad = compare(rhythmOf(id), ink).filter((p) => !p.ok).map((p) => Math.floor(p.from / size)), ok = {}
    barsOf(rhythmOf(id)).forEach((bar, i) => { ok[bar] = ok[bar] !== false && !bad.includes(i) })
    return ok
  }
  /** [H-12] Where to draw it: a row, as in layoutMelody(), for each two bars. `from` — the beat it starts on, `first` — the number of its first note. */
  function layoutTune(id, { ink, steps }) {
    let from = 0, first = 0
    return halves(id).map((half) => {
      const start = from, note = first, end = from += written(signsOf(rhythmOf(half))), signs = ink.filter((s) => s.at >= start && s.at < end).map((s) => ({ ...s, at: s.at - start }))
      first += signs.length
      return { ...layoutMelody(half, steps.slice(note, first), signs), from: start, first: note }
    })
  }

  // ---------- tapping a bar ----------
  /** [T-1] What to tap, 80 quarters a minute: `beats` of the metronome as in ticks(), `length` of the bar in seconds,
   *  `onsets` — when each note starts, null for a rest and for a note tied to the one before. */
  function tapBar(id) {
    const beats = pulseOf(id, 0.75)
    return { beats, length: lengthOf(beats), onsets: spans(id).map(({ at, len }) => (len ? at * 0.75 : null)) }
  }
  /** [T-2] How far from its moment a tap is still right, and how far it is still a tap for this note, in seconds. */
  const EXACT = 0.08, REACH = 0.3
  /** [T-2] Judges the taps (seconds from the start of the bar, the delay taken off). The closest pairs of a note and a tap go first. The reach
   *  is never longer than the shortest note, so the pairs cannot cross. `marks` — for each sign, null where there is no onset; `offs` — how far
   *  each tapped note is, seconds, < 0 — early; `ms` — the average distance, a missed note counts as REACH. */
  function judge({ onsets }, taps) {
    const at = onsets.filter((t) => t !== null), reach = Math.min(REACH, ...at.slice(1).map((t, i) => t - at[i]))
    const pairs = onsets.flatMap((t, i) => (t === null ? [] : taps.map((tap, j) => ({ i, j, off: tap - t })))).filter((p) => Math.abs(p.off) <= reach)
      .sort((a, b) => Math.abs(a.off) - Math.abs(b.off))
    const off = {}, used = new Set()
    for (const p of pairs) {
      if (p.i in off || used.has(p.j)) continue
      off[p.i] = p.off
      used.add(p.j)
    }
    const markOf = (d) => (d === undefined ? 'missed' : Math.abs(d) <= EXACT ? 'ok' : d < 0 ? 'early' : 'late')
    const marks = onsets.map((t, i) => (t === null ? null : markOf(off[i]))), offs = Object.values(off)
    const extra = taps.filter((t, j) => t >= 0 && !used.has(j)).length // before the bar one may tap along with the count
    const sum = offs.reduce((a, b) => a + Math.abs(b), 0) + (at.length - offs.length) * REACH
    return { marks, offs, extra, ok: !extra && marks.every((m) => !m || m === 'ok'), ms: (sum / at.length) * 1000 }
  }
  const median = (list) => {
    const s = [...list].sort((a, b) => a - b), half = s.length / 2
    return (s[Math.ceil(half) - 1] + s[Math.floor(half)]) / 2
  }
  /** [T-3] The metronome of the calibration, 100 beats a minute, and how many last taps it looks at. */
  const TUNE = { beats: [2, 0, 0, 0].map((level) => ({ len: 0.6, level })), taps: 8 }
  /** [T-3] The delay in ms from taps along with the metronome (seconds from its first beat), or null while they are too few or uneven: at least
   *  6 of the last 8 have to be within 50 ms of the median. A tap belongs to the beat from 150 ms before it to 450 ms after. */
  function delayOf(taps) {
    const beat = TUNE.beats[0].len, offs = taps.slice(-TUNE.taps).map((t) => t - Math.floor(t / beat + 0.25) * beat)
    if (offs.length < TUNE.taps) return null
    const mid = median(offs)
    return offs.filter((d) => Math.abs(d - mid) <= 0.05).length >= 6 ? Math.round(mid * 1000) : null
  }
  /** [T-4] Which way the taps of a round lean, ms, < 0 — early; 0 when it is less than 30: that much is natural. From STRAY on it looks like a wrong delay. */
  const STRAY = 60
  function leanOf(offs) {
    const ms = offs.length ? Math.round(median(offs) * 1000) : 0
    return Math.abs(ms) < 30 ? 0 : ms
  }

  // ---------- answering by voice ----------
  /** The power spectrum of a frame; its length is a power of two. */
  function spectrum(frame) {
    const n = frame.length, re = Float64Array.from(frame), im = new Float64Array(n)
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1
      for (; j & bit; bit >>= 1) j ^= bit
      j ^= bit
      if (i < j) [re[i], re[j]] = [re[j], re[i]]
    }
    for (let len = 2; len <= n; len *= 2) {
      for (let k = 0; k < len / 2; k++) {
        const c = Math.cos(2 * Math.PI * k / len), s = -Math.sin(2 * Math.PI * k / len)
        for (let i = k; i < n; i += len) {
          const j = i + len / 2, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c
          re[j] = re[i] - x
          im[j] = im[i] - y
          re[i] += x
          im[i] += y
        }
      }
    }
    return re.slice(0, n / 2).map((x, i) => x * x + im[i] * im[i])
  }
  /** [A-1] A word as a row of descriptions of its sound, one every 10 ms: 12 cepstral coefficients, without the loudness.
   *  What is much quieter than the word itself is taken for silence: another room does not change the print. */
  function voicePrint(samples, rate) {
    const wide = Math.round(rate * 0.025), hop = Math.round(rate * 0.01), size = 2 ** Math.ceil(Math.log2(wide)), bands = 26
    const mel = (f) => 2595 * Math.log10(1 + f / 700), low = mel(100), top = mel(Math.min(7600, rate / 2))
    const edges = Array.from({ length: bands + 2 }, (_, i) => 700 * (10 ** ((low + (top - low) * i / (bands + 1)) / 2595) - 1) * size / rate)
    const out = [], energy = (from) => samples.slice(from, from + wide).reduce((sum, x) => sum + x * x, 0)
    let loudest = 0
    for (let at = 1; at + wide <= samples.length; at += hop) loudest = Math.max(loudest, energy(at))
    for (let at = 1; at + wide <= samples.length; at += hop) {
      const frame = new Float64Array(size)
      for (let i = 0; i < wide; i++) frame[i] = (samples[at + i] - 0.97 * samples[at + i - 1]) * (0.54 - 0.46 * Math.cos(2 * Math.PI * i / (wide - 1)))
      const power = spectrum(frame)
      const logs = Array.from({ length: bands }, (_, b) => {
        const [from, middle, to] = edges.slice(b, b + 3)
        let sum = 0
        for (let k = Math.ceil(from); k < Math.min(to, power.length); k++) sum += power[k] * (k < middle ? (k - from) / (middle - from) : (to - k) / (to - middle))
        return Math.log(sum + 1e-7 + loudest * 0.01)
      })
      out.push(Array.from({ length: 12 }, (_, i) => +logs.reduce((sum, x, b) => sum + x * Math.cos(Math.PI * (i + 1) * (b + 0.5) / bands), 0).toFixed(1)))
    }
    return out
  }
  /** [A-2] How different two words are; either may be stretched in time. */
  function unlike(a, b) {
    const far = (x, y) => Math.sqrt(x.reduce((sum, v, i) => sum + (v - y[i]) ** 2, 0))
    let row = [0, ...Array(b.length).fill(Infinity)]
    for (const x of a) {
      const next = [Infinity]
      b.forEach((y, j) => next.push(far(x, y) + Math.min(row[j], row[j + 1], next[j])))
      row = next
    }
    return row.at(-1) / (a.length + b.length)
  }
  /** [A-3] Cuts words out of the sound as it comes: push() takes a block and returns null or { sound, ago } — a word and how long ago it began, ms.
   *  A word is louder than the room and ends with `hold` seconds of silence. */
  function wordCutter(rate, hold) {
    const hop = Math.round(rate * 0.01)
    let rest = [], frames = [], room = Infinity, loud = 0, quiet = 0, long = 0
    return (block) => {
      let word = null
      rest.push(...block)
      while (rest.length >= hop) {
        const f = rest.splice(0, hop), power = Math.sqrt(f.reduce((sum, x) => sum + x * x, 0) / hop)
        room = Math.min(room * 1.003, power < room ? Math.max(power, room === Infinity ? 0 : room * 0.8) : Infinity)
        const over = power > Math.max(0.004, room * 3)
        frames.push(f)
        loud = over ? loud + 1 : 0
        quiet = over ? 0 : quiet + 1
        if (long) long++
        else if (loud === 4) long = 4
        else if (frames.length > 18) frames.shift()
        if (long && (quiet >= hold * 100 || long >= 300)) {
          if (long - quiet >= 8) word = { sound: frames.slice(0, frames.length - quiet + 4).flat(), ago: long * 10 }
          frames = []
          long = loud = 0
        }
      }
      return word
    }
  }
  /** [A-2] What was said: { step, alter } or null — say it again. `words` — the prints of the seven names, then of 'sharp' and 'flat'; `signs`: a sign may follow
   *  the name. A mistake has to be clear: when the right answer `right` is almost as close as the closest one, nobody knows which of them it was. */
  function hear(words, print, right, signs) {
    const all = words.slice(0, 7).flatMap((word, step) => (signs ? [0, 1, -1] : [0]).map((alter) => ({ step, alter, far: unlike(alter ? [...word, ...words[alter > 0 ? 7 : 8]] : word, print) })))
    const best = all.reduce((a, b) => (b.far < a.far ? b : a)), wanted = all.find((x) => x.step === right.step && x.alter === right.alter)
    const between = median(words.slice(1, 7).map((word) => unlike(word, words[0])))
    return best.far > between * CLOSE || best !== wanted && best.far > wanted.far * CLEAR ? null : { step: best.step, alter: best.alter }
  }
  /** [A-2] A word is told if it is no further than this from what two different words are; a mistake — this much closer than the right answer. */
  const CLOSE = 1.2, CLEAR = 0.85

  // ---------- lessons ----------
  const MAJOR = 'G D A E B F# F Bb Eb Ab Db Gb', MINOR = 'Em Bm F#m C#m G#m D#m Dm Gm Cm Fm Bbm Ebm'
  /** [L-5] Every shape from every white key, F♯ and B♭. */
  const from = (roots, shapes) => shapes.split(' ').flatMap((s) => roots.split(' ').map((r) => `${r} ${s}`))
  const ROOTS = 'C D E F G A B F# Bb'
  /** [L-5] Intervals and triads, the same lessons in both clefs. F♯ and B are not asked for an augmented triad: it needs a double sharp. */
  const chordLessons = (clef) => [
    { name: 'steps23', pool: from(ROOTS, 'm2 M2 m3 M3'), intro: from('C', 'm2 M2 m3 M3'), tip: 's23' },
    { name: 'steps45', pool: from(ROOTS, 'P4 A4 d5 P5'), intro: from('C', 'P4 A4 d5 P5'), tip: 's45' },
    { name: 'steps67', pool: from(ROOTS, 'm6 M6 m7 M7'), intro: from('C', 'm6 M6 m7 M7'), tip: 's67' },
    { name: 'triads', pool: from(ROOTS, 'maj min'), intro: from('C', 'maj min'), tip: 'c2' },
    { name: 'triads4', pool: [...from(ROOTS, 'maj min dim'), ...from('C D E F G A Bb', 'aug')], intro: from('C', 'dim aug'), tip: 'c4' },
  ].map((l, i) => ({ ...l, id: `${clef[0]}w${i + 7}`, mode: 'write', clef, chord: true }))
  /** [L-18] The rhythms to write down, without ties: there is no button for them, and what they would tell is told by dots and syncopation. */
  const plain = (list) => list.map((id) => id.split(' ').map((v) => (v === TRIPLET ? v : v.replaceAll('+', ' '))).join(' '))
  const each = (meter, bars) => bars.split(', ').map((bar) => `${meter} ${bar}`)
  const cross = (a, b, join) => a.split(', ').flatMap((x) => b.split(', ').map((y) => `${x} ${join}${y}`))
  const LONG = full(BARS).filter((id) => !small(id) && !/n1|n8/.test(id)), CELLS = 'n4, n8 n8, n16 n16 n16 n16, n8 n16 n16, n16 n16 n8'
  const DICTATION = [
    ['tapLong', LONG, ['4/4 n2 n4 n4', '3/4 n2 n4', '4/4 n4 n4 n4 n4'], 15000],
    ['tapEighths', [...full(BARS).filter((id) => !small(id) && /n8/.test(id)), ...each('4/4', 'n8 n8 n4 n2, n8 n8 n4 n8 n8 n4, n4 n8 n8 n4 n4, n8 n8 n8 n8 n2, n2 n8 n8 n4, n4 n8 n8 n4 n8 n8'), ...each('3/4', 'n4 n8 n8 n4, n8 n8 n4 n8 n8, n8 n8 n2')],
      ['2/4 n4 n8 n8', '3/4 n8 n8 n4 n4', '4/4 n4 n8 n8 n2'], 15000],
    ['dictRests', [...full(BARS).filter((id) => /r/.test(id) && !/16/.test(id)), ...each('4/4', 'n4 r4 n4 r4, n4 n8 n8 n4 r4, n4 r8 n8 n2, n4 n4 r2'), ...each('3/4', 'r4 n4 n4, n4 n8 n8 r4, n4 r8 n8 n4'), ...each('2/4', 'n4 r8 n8, r8 n8 n4')],
      ['3/4 n4 r4 n4', '3/4 n2 r4', '2/4 n4 r8 n8'], 20000],
    ['tapDots', full(DOTTED).filter((id) => !small(id)), ['2/4 n4. n8', '3/4 n4. n8 n4', '4/4 n2. n4'], 20000],
    ['dictTwo', [...cross('n4 n4, n4 n8 n8, n8 n8 n4, n8 n8 n8 n8, n4. n8', 'n2, n4 r4, n4 n4, n8 n8 n4', '| ').map((x) => `2/4 ${x}`), ...cross('n4 n4 n4, n2 n4, n4. n8 n4, n4 n8 n8 n4, n8 n8 n4 n4', 'n2., n2 r4, n4 n2', '| ').map((x) => `3/4 ${x}`)],
      ['2/4 n4 n8 n8 | n4 n4', '2/4 n4. n8 | n2', '3/4 n2 n4 | n2.'], 25000],
    ['dictSixteenths', cross(CELLS, CELLS, '').filter((x) => /16/.test(x)).map((x) => `2/4 ${x}`), ['2/4 n16 n16 n16 n16 n4', '2/4 n8 n16 n16 n4', '2/4 n16 n16 n8 n4'], 20000],
    ['dictSkip', [...cross('n8. n16', `n8. n16, ${CELLS}`, ''), ...cross(CELLS, 'n8. n16', '')].map((x) => `2/4 ${x}`), ['2/4 n8. n16 n4', '2/4 n8 n8 n8. n16', '2/4 n8. n16 n8. n16'], 20000],
    ['tapSync', full(SYNCOPATED).filter((id) => !/~/.test(id)), ['2/4 n8 n4 n8', '3/4 n4 n8 n4 n8', '4/4 n4 n2 n4'], 20000],
    ['tapTriplets', full(TRIPLETS), [`2/4 ${TRIPLET} n4`, `2/4 n8 n8 ${TRIPLET}`, `3/4 n4 ${TRIPLET} n4`], 20000],
  ].map(([name, bars, intro, ms], i) => {
    const pool = plain(bars), used = new Set(pool.flatMap(signsOf).map((s) => s.id))
    return { id: `k${i + 1}`, mode: 'rhythm', part: 'dictation', ear: true, name, pool, intro, tip: `k${i + 1}`, ms, ink: INK.filter((v) => used.has(v)), per: used.has('n16') ? 4 : used.has(TRIPLET) ? 3 : 2 }
  })
  /** [L-19] The melodies to write down: the degrees `steps`, how many `leaps`, `near` — only between 1, 3, 5 and 8. There is no `pool`: compose() makes them by these rules. */
  const SLOW = ['2/4 n4 n4 | n4 n4', ...each('3/4', 'n4 n4 n4 | n2., n2 n4 | n2 n4, n2 n4 | n4 n4 n4, n4 n4 n4 | n2 n4')]
  const QUICK = [...cross('n4 n8 n8, n8 n8 n4, n4. n8, n8 n8 n8 n8', 'n2, n4 n4, n8 n8 n4', '| ').map((x) => `2/4 ${x}`), ...cross('n4 n4 n4, n4 n8 n8 n4, n4. n8 n4, n8 n8 n4 n4', 'n2., n2 n4, n4 n4 n4', '| ').map((x) => `3/4 ${x}`)]
    .filter((id) => signsOf(id).length > 4)
  const MELODIES = [
    ['Three', MAJOR_EAR, '123', 0, true, SLOW, 'C 1123 2/4 n4 n4 | n4 n4,C 32123 3/4 n2 n4 | n4 n4 n4', 20000],
    ['Five', MAJOR_EAR, '12345', 0, true, SLOW, 'C 5433 3/4 n4 n4 n4 | n2.,C 34543 3/4 n4 n4 n4 | n2 n4', 20000],
    ['Skips', MAJOR_EAR, '12345', 1, true, SLOW, 'C 1321 2/4 n4 n4 | n4 n4,C 15433 3/4 n4 n4 n4 | n2 n4', 20000],
    ['All', MAJOR_EAR, '12345678', 0, true, QUICK, 'C 56788 2/4 n4 n8 n8 | n4 n4,C 876543 3/4 n4 n8 n8 n4 | n2 n4', 25000],
    ['Leaps', MAJOR_EAR, '12345678', 2, false, QUICK, 'C 51243 2/4 n4. n8 | n8 n8 n4,C 587643 3/4 n4 n8 n8 n4 | n2 n4', 30000],
    ['Minor', MINOR_EAR, '12345', 1, true, SLOW, 'Am 1321 2/4 n4 n4 | n4 n4,Am 53211 3/4 n2 n4 | n4 n4 n4', 20000],
    ['MinorAll', MINOR_EAR, '12345678', 0, true, QUICK, 'Am 55678 2/4 n4 n8 n8 | n4 n4,Am 876543 3/4 n4 n8 n8 n4 | n2 n4', 25000],
    ['MinorLeaps', MINOR_EAR, '12345678', 2, false, QUICK, 'Am 51243 2/4 n4. n8 | n8 n8 n4,Am 587643 3/4 n4 n8 n8 n4 | n2 n4', 30000],
  ].map(([name, keys, steps, leaps, near, rhythms, intro, ms], i) => ({ id: `j${i + 1}`, mode: 'hearing', part: 'melody', clef: 'treble', ear: true, name: `melody${name}`, pool: [], intro: intro.split(','), tip: `j${i + 1}`, ms, melody: { keys, steps, leaps, near, rhythms } }))
  /** [L-20] The melodies to write down with their rhythm. In four bars the third one repeats the rhythm of the first, the last one is a long note. */
  const two = (meter, a, b) => cross(a, b, '| ').map((x) => `${meter} ${x}`).filter((id) => signsOf(id).length > 3)
  const four = (meter, a, b, end) => a.split(', ').flatMap((x) => b.split(', ').map((y) => `${meter} ${x} | ${y} | ${x} | ${end}`))
  const TWO_LONG = [...two('2/4', 'n4 n4', 'n4 n4'), ...two('3/4', 'n4 n4 n4, n2 n4, n4 n2', 'n2., n2 n4, n4 n4 n4')]
  const TWO_EIGHTHS = [...two('2/4', 'n4 n8 n8, n8 n8 n4, n8 n8 n8 n8', 'n2, n4 n4, n8 n8 n4'), ...two('3/4', 'n4 n8 n8 n4, n8 n8 n4 n4, n4 n4 n8 n8', 'n2., n2 n4, n4 n4 n4')]
  const TWO_DOTS = [...two('2/4', 'n4. n8', 'n4 n4, n8 n8 n4'), ...two('3/4', 'n4. n8 n4, n4 n4. n8', 'n2., n2 n4, n4 n4 n4, n4. n8 n4')]
  const FOUR_LONG = [...four('2/4', 'n4 n4', 'n2, n4 n4', 'n2'), ...four('3/4', 'n4 n4 n4, n2 n4', 'n2., n2 n4, n4 n2', 'n2.')]
  const FOUR_EIGHTHS = [...four('2/4', 'n4 n8 n8, n8 n8 n4, n8 n8 n8 n8', 'n2, n4 n4', 'n2'), ...four('3/4', 'n4 n8 n8 n4, n8 n8 n4 n4', 'n2., n2 n4', 'n2.')]
  const FOUR_DOTS = [...four('2/4', 'n4. n8', 'n4 n4, n8 n8 n4', 'n2'), ...four('2/4', 'n4 n8 n8', 'n4. n8', 'n2'), ...four('3/4', 'n4. n8 n4, n4 n4. n8', 'n2 n4, n4 n8 n8 n4', 'n2.')]
  const TUNES = [
    ['Long', 2, MAJOR_EAR, '12345', 0, true, TWO_LONG, 'C 3211 2/4 n4 n4 | n4 n4,C 54321 3/4 n2 n4 | n4 n4 n4', 40000],
    ['Eighths', 2, MAJOR_EAR, '12345', 1, true, TWO_EIGHTHS, 'C 13211 2/4 n4 n8 n8 | n4 n4,C 534321 3/4 n4 n8 n8 n4 | n2 n4', 45000],
    ['Dots', 2, MAJOR_EAR, '12345678', 0, true, TWO_DOTS, 'C 3211 2/4 n4. n8 | n4 n4,C 56788 3/4 n4. n8 n4 | n2 n4', 50000],
    ['Minor', 2, MINOR_EAR, '12345678', 1, true, TWO_EIGHTHS, 'Am 13211 2/4 n4 n8 n8 | n4 n4,Am 856788 3/4 n4 n8 n8 n4 | n2 n4', 50000],
    ['Four', 4, MAJOR_EAR, '12345', 0, true, FOUR_LONG, 'C 34543211 3/4 n4 n4 n4 | n2. | n4 n4 n4 | n2.', 70000],
    ['FourEighths', 4, MAJOR_EAR, '12345678', 2, true, FOUR_EIGHTHS, 'C 134553211 2/4 n4 n8 n8 | n4 n4 | n4 n8 n8 | n2', 80000],
    ['FourMinor', 4, MINOR_EAR, '12345678', 2, true, FOUR_EIGHTHS, 'Am 1345587678 3/4 n4 n8 n8 n4 | n2. | n4 n8 n8 n4 | n2.', 80000],
    ['FourDots', 4, `${MAJOR_EAR} ${MINOR_EAR}`, '12345678', 2, false, FOUR_DOTS, 'C 1542321 2/4 n4. n8 | n4 n4 | n4. n8 | n2', 90000],
  ].map(([name, tune, keys, steps, leaps, near, rhythms, intro, ms], i) => {
    const used = new Set(rhythms.flatMap(signsOf).map((s) => s.id))
    return { id: `u${i + 1}`, mode: 'hearing', part: 'tunes', clef: 'treble', ear: true, name: `tune${name}`, pool: [], intro: intro.split(','), tip: `u${i + 1}`, ms, round: 6, hits: 5, tune, lengths: LENGTHS.filter((v) => used.has(v)), melody: { keys, steps, leaps, near, rhythms } }
  })
  /** [L-1] Lessons from simple to hard: `pool` is asked, `intro` is shown first; `ms` is the pace to pass.
   *  [L-2] `mode`: 'read' — a note → its name; 'write' — a name → the note on the stave; [L-6] 'rhythm' — a value → a choice,
   *  [L-13, L-14, L-15, L-16] 'hearing' — two sounds, a degree of a key, an interval or a chord → a choice; [L-17] a progression → a few.
   *  `part`: the heading it stands under.
   *  [L-3] `tone`: the pool is keys, not notes; `keys` — the task is a key signature, [L-4] `scale` — a scale,
   *  [L-5] `chord` — an interval or a triad; `given`: the first note is there, the rest are put one by one.
   *  [L-9] `ear`: the question is heard, not seen.
   *  [L-10] `tap`: the bar is tapped along with the metronome; `ms` is then not time but the average distance from the beat.
   *  [L-18] `ink`: the rhythm heard is written down with these signs; `per` — as in layoutInk().
   *  [L-19] `melody`: the melody heard is written down by degrees; the rules of compose().
   *  [L-20] `tune`: its rhythm is written down too, with the signs `lengths`; how many bars it has.
   *  `round`: answers in a round, `hits` of them must be right. */
  const LEVELS = [
    { id: 't1', clef: 'treble', name: 'anchors', pool: 'C4 G4 C5' },
    { id: 't2', clef: 'treble', name: 'octave', pool: 'C4 D4 E4 F4 G4 A4 B4' },
    { id: 't3', clef: 'treble', name: 'stave', pool: 'C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5', intro: 'C5 D5 E5 F5 G5' },
    { id: 't4', clef: 'treble', name: 'ledger', pool: 'G3 A3 B3 C4 D4 G5 A5 B5 C6' },
    { id: 't5', clef: 'treble', name: 'signs', pool: 'F4 F#4 C5 C#5 G4 G#4 D5 D#5 A4 A#4 B4 Bb4 E4 Eb4 Ab4 Db5 Gb4', intro: 'F4 F#4 B4 Bb4' },
    { id: 't6', clef: 'treble', name: 'major', pool: MAJOR, intro: 'C G D F Bb Eb', tip: 'kmajor' },
    { id: 't7', clef: 'treble', name: 'minor', pool: MINOR, intro: 'C G F Am Em Dm', tip: 'kminor' },
    { id: 'b1', clef: 'bass', name: 'anchors', pool: 'C3 F3 C4' },
    { id: 'b2', clef: 'bass', name: 'octave', pool: 'C3 D3 E3 F3 G3 A3 B3' },
    { id: 'b3', clef: 'bass', name: 'stave', pool: 'F2 G2 A2 B2 C3 D3 E3 F3 G3 A3 B3 C4', intro: 'F2 G2 A2 B2 C3' },
    { id: 'b4', clef: 'bass', name: 'ledger', pool: 'C2 D2 E2 F2 B3 C4 D4 E4' },
    { id: 'b5', clef: 'bass', name: 'signs', pool: 'F3 F#3 C3 C#3 G3 G#3 D3 D#3 A3 A#3 B2 Bb2 E3 Eb3 Ab3 Db3 Gb3', intro: 'F3 F#3 B2 Bb2' },
    { id: 'b6', clef: 'bass', name: 'major', pool: MAJOR, intro: 'C G D F Bb Eb', tip: 'kmajor' },
    { id: 'b7', clef: 'bass', name: 'minor', pool: MINOR, intro: 'C G F Am Em Dm', tip: 'kminor' },
    { id: 'tw1', mode: 'write', clef: 'treble', name: 'one', pool: 'G3 A3 B3 C4 D4 E4 F4 G4 A4 B4 C5 D5 E5 F5 G5 A5 B5 C6', intro: 'C4 C5 C6', tip: 'tw1' },
    { id: 'tw2', mode: 'write', clef: 'treble', name: 'signs', pool: 'F4 F#4 C5 C#5 G4 G#4 D5 D#5 A4 A#4 B4 Bb4 E4 Eb4 Ab4 Db5 Gb4', intro: 'F4 F#4 B4 Bb4', tip: 'w2' },
    { id: 'tw3', mode: 'write', clef: 'treble', name: 'major', pool: MAJOR, intro: 'D Bb F# Gb', tip: 'wmajor' },
    { id: 'tw4', mode: 'write', clef: 'treble', name: 'minor', pool: MINOR, intro: 'D Bm Bb Gm', tip: 'wminor' },
    { id: 'tw5', mode: 'write', clef: 'treble', name: 'majorScale', pool: 'C ' + MAJOR, intro: 'C D', tip: 'smajor' },
    { id: 'tw6', mode: 'write', clef: 'treble', name: 'minorScale', pool: 'Am ' + MINOR, intro: 'Am Dm', tip: 'sminor' },
    ...chordLessons('treble'),
    { id: 'bw1', mode: 'write', clef: 'bass', name: 'one', pool: 'C2 D2 E2 F2 G2 A2 B2 C3 D3 E3 F3 G3 A3 B3 C4 D4 E4', intro: 'C2 C3 C4', tip: 'bw1' },
    { id: 'bw2', mode: 'write', clef: 'bass', name: 'signs', pool: 'F3 F#3 C3 C#3 G3 G#3 D3 D#3 A3 A#3 B2 Bb2 E3 Eb3 Ab3 Db3 Gb3', intro: 'F3 F#3 B2 Bb2', tip: 'w2' },
    { id: 'bw3', mode: 'write', clef: 'bass', name: 'major', pool: MAJOR, intro: 'D Bb F# Gb', tip: 'wmajor' },
    { id: 'bw4', mode: 'write', clef: 'bass', name: 'minor', pool: MINOR, intro: 'D Bm Bb Gm', tip: 'wminor' },
    { id: 'bw5', mode: 'write', clef: 'bass', name: 'majorScale', pool: 'C ' + MAJOR, intro: 'C D', tip: 'smajor' },
    { id: 'bw6', mode: 'write', clef: 'bass', name: 'minorScale', pool: 'Am ' + MINOR, intro: 'Am Dm', tip: 'sminor' },
    ...chordLessons('bass'),
    { id: 'v1', mode: 'rhythm', part: 'values', name: 'noteBeats', pool: 'n1 n2 n4 n8 n16', tip: 'v1' },
    { id: 'v2', mode: 'rhythm', part: 'values', name: 'restBeats', pool: 'r1 r2 r4 r8 r16', tip: 'v2' },
    { id: 'v3', mode: 'rhythm', part: 'values', name: 'longer', pool: PAIRS, intro: ['n2 n4', 'r2 r1', 'n4 r4', 'r8 n16'], tip: 'v3', ms: 4000 },
    { id: 'v4', mode: 'rhythm', part: 'values', name: 'dots', pool: 'n2. n2 n4. n4 n8.', intro: 'n2. n4. n8.', tip: 'v4', ms: 4000 },
    { id: 'v5', mode: 'rhythm', part: 'values', name: 'ties', pool: ['n2~ n4', 'n4~ n2', 'n4~ n4', 'n4.~ n8', 'n4~ n8', 'n8~ n4', 'n8~ n8', 'n8.~ n16', 'n8~ n16', 'n16~ n8'], intro: ['n2~ n4', 'n4~ n8', 'n8~ n8', 'n4.~ n8'], tip: 'v5', ms: 5000 },
    { id: 'm1', mode: 'rhythm', part: 'bar', name: 'missing', pool: GAPS.filter((id) => !small(id)), intro: ['4/4 n2 n4 ?4', '3/4 ?2 n4', '2/4 n4 n8 ?8'], tip: 'm1', ms: 6000 },
    { id: 'm2', mode: 'rhythm', part: 'bar', name: 'missingSmall', pool: GAPS.filter(small), intro: ['3/4 n4 r4 ?4', '2/4 n4 n8 n16 ?16', '2/4 n8 n8 r8 ?8'], tip: 'm2', ms: 8000 },
    { id: 'm3', mode: 'rhythm', part: 'bar', name: 'barLine', pool: LINES, intro: ['4/4 n2 n4 n4 | n2 n2', '3/4 n2 n4 | n4 n4 n4', '2/4 n4 n8 n8 | n4 n4'], tip: 'm3', ms: 8000 },
    { id: 'm4', mode: 'rhythm', part: 'bar', name: 'meter', pool: full(BARS), intro: ['2/4 n4 n8 n8', '3/4 n2 n4', '4/4 n2 n4 n4'], tip: 'm4', ms: 6000 },
    { id: 'm5', mode: 'rhythm', part: 'bar', name: 'pulse', pool: full(GROUPS), intro: ['3/4 n8+n8 n8+n8 n8+n8', '6/8 n8+n8+n8 n8+n8+n8', '6/8 n4 n8 n8+n8+n8'], tip: 'm5', ms: 5000 },
    { id: 'm6', mode: 'rhythm', part: 'bar', name: 'missingDots', pool: gaps(DOT_FILLS, DOTTED), intro: ['4/4 ?2. n4', '3/4 n4. ?8 n4', '2/4 n8.+n16 ?4'], tip: 'm6', ms: 8000 },
    { id: 'm7', mode: 'rhythm', part: 'bar', name: 'groups', pool: full(ODD), intro: ['5/4:32 n2. n4 n4', '5/4:23 n4 n4 n2.', '7/8:223 n8+n8 n8+n8 n8+n8+n8'], tip: 'm7', ms: 8000 },
    { id: 'p1', mode: 'rhythm', part: 'tap', tap: true, name: 'tapLong', pool: full(BARS).filter((id) => !small(id) && !/n8/.test(id)), intro: ['4/4 n4 n4 n4 n4', '4/4 n2 n4 n4', '3/4 n2 n4'], tip: 'p1', ms: 50 },
    { id: 'p2', mode: 'rhythm', part: 'tap', tap: true, name: 'tapEighths', pool: full(BARS).filter((id) => !small(id) && /n8/.test(id)), intro: ['2/4 n4 n8 n8', '2/4 n8 n8 n4', '3/4 n4 n4 n8 n8'], tip: 'p2', ms: 50 },
    { id: 'p3', mode: 'rhythm', part: 'tap', tap: true, name: 'tapSmall', pool: full(BARS).filter(small), intro: ['3/4 n4 r4 n4', '2/4 r4 n8 n8', '2/4 n4 n8 n16 n16'], tip: 'p3', ms: 50 },
    { id: 'p4', mode: 'rhythm', part: 'tap', tap: true, name: 'tapPulse', pool: full(GROUPS), intro: ['3/4 n8+n8 n8+n8 n8+n8', '6/8 n8+n8+n8 n8+n8+n8', '6/8 n4 n8 n4 n8'], tip: 'p4', ms: 50 },
    { id: 'p5', mode: 'rhythm', part: 'tap', tap: true, name: 'tapDots', pool: [...full(DOTTED), ...full(DOTTED_6)], intro: ['2/4 n4. n8', '2/4 n8.+n16 n4', '6/8 n4. n8+n8+n8'], tip: 'p5', ms: 50 },
    { id: 'p6', mode: 'rhythm', part: 'tap', tap: true, name: 'tapTies', pool: full(TIED), intro: ['2/4 n4~ n8+n8', '3/4 n2~ n8+n8', '4/4 n4 n4~ n4 n4'], tip: 'p6', ms: 50 },
    { id: 'p7', mode: 'rhythm', part: 'tap', tap: true, name: 'tapSync', pool: full(SYNCOPATED), intro: ['2/4 n8 n4 n8', '2/4 n8+n8~ n8+n8', '4/4 n4 n2 n4'], tip: 'p7', ms: 50 },
    { id: 'p8', mode: 'rhythm', part: 'tap', tap: true, name: 'tapTriplets', pool: full(TRIPLETS), intro: ['2/4 n8t+n8t+n8t n4', '2/4 n8+n8 n8t+n8t+n8t', '3/4 n4 n8t+n8t+n8t n4'], tip: 'p8', ms: 50 },
    { id: 'p9', mode: 'rhythm', part: 'tap', tap: true, name: 'tapFive', pool: full(ODD).filter((id) => id[0] === '5'), intro: ['5/4:32 n2. n4 n4', '5/4:23 n4 n4 n2.'], tip: 'p9', ms: 50 },
    { id: 'p10', mode: 'rhythm', part: 'tap', tap: true, name: 'tapSeven', pool: full(ODD).filter((id) => id[0] === '7'), intro: ['7/8:223 n4 n4 n4.', '7/8:232 n4 n4. n4', '7/8:322 n4. n4 n4'], tip: 'p10', ms: 50 },
    { id: 'e1', mode: 'rhythm', part: 'ear', ear: true, name: 'meter', pool: full(BARS), intro: ['2/4 n4 n4', '3/4 n4 n4 n4', '4/4 n4 n4 n4 n4'], tip: 'e1', ms: 8000 },
    { id: 'e2', mode: 'rhythm', part: 'ear', ear: true, name: 'pulse', pool: full(GROUPS), intro: ['3/4 n8+n8 n8+n8 n8+n8', '6/8 n8+n8+n8 n8+n8+n8'], tip: 'e2', ms: 8000 },
    { id: 'e3', mode: 'rhythm', part: 'ear', ear: true, name: 'groups', pool: full(ODD), intro: ['5/4:32 n2. n2', '5/4:23 n2 n2.', '7/8:223 n4 n4 n4.'], tip: 'e3', ms: 10000 },
    ...DICTATION,
    { id: 'h1', mode: 'hearing', part: 'compare', clef: 'treble', ear: true, name: 'far', pool: pairs('P5 m6 M6 m7 M7 P8'), intro: ['G4 D5', 'C5 F4', 'A4 A4', 'C5 C6'], tip: 'h1', ms: 4000 },
    { id: 'h2', mode: 'hearing', part: 'compare', clef: 'treble', ear: true, name: 'near', pool: pairs('m3 M3 P4'), intro: ['A4 D5', 'C5 A4', 'B4 B4', 'G4 B4'], tip: 'h2', ms: 4000 },
    { id: 'h3', mode: 'hearing', part: 'compare', clef: 'treble', ear: true, name: 'close', pool: pairs('m2 M2'), intro: ['G4 A4', 'C5 B4', 'A4 A4', 'B4 C5'], tip: 'h3', ms: 4000 },
    { id: 'd1', mode: 'hearing', part: 'degrees', clef: 'treble', ear: true, name: 'stable', pool: degrees(MAJOR_EAR, '135'), intro: degrees('C', '135'), tip: 'd1', ms: 6000 },
    { id: 'd2', mode: 'hearing', part: 'degrees', clef: 'treble', ear: true, name: 'lower', pool: degrees(MAJOR_EAR, '12345'), intro: degrees('C', '24'), tip: 'd2', ms: 6000 },
    { id: 'd3', mode: 'hearing', part: 'degrees', clef: 'treble', ear: true, name: 'seven', pool: degrees(MAJOR_EAR, '1234567'), intro: degrees('C', '67'), tip: 'd3', ms: 7000 },
    { id: 'd4', mode: 'hearing', part: 'degrees', clef: 'treble', ear: true, name: 'lowerMinor', pool: degrees(MINOR_EAR, '12345'), intro: degrees('Am', '1235'), tip: 'd4', ms: 6000 },
    { id: 'd5', mode: 'hearing', part: 'degrees', clef: 'treble', ear: true, name: 'sevenMinor', pool: degrees(MINOR_EAR, '1234567'), intro: degrees('Am', '67'), tip: 'd5', ms: 7000 },
    ...intervalLessons,
    { id: 'a1', mode: 'hearing', part: 'chords', clef: 'treble', ear: true, name: 'twoKinds', pool: chordsOn('maj53 min53'), intro: ['C4 maj53', 'C4 min53'], tip: 'a1', ms: 5000 },
    { id: 'a2', mode: 'hearing', part: 'chords', clef: 'treble', ear: true, name: 'fourKinds', pool: chordsOn('maj53 min53 aug53 dim53'), intro: ['C4 aug53', 'C4 dim53'], tip: 'a2', ms: 6000 },
    { id: 'a3', mode: 'hearing', part: 'chords', clef: 'treble', ear: true, name: 'turnsMajor', pool: chordsOn('53maj 6maj 64maj'), intro: ['C4 53maj', 'E4 6maj', 'G4 64maj'], tip: 'a3', ms: 8000 },
    { id: 'a4', mode: 'hearing', part: 'chords', clef: 'treble', ear: true, name: 'turnsMinor', pool: chordsOn('53min 6min 64min'), intro: ['A4 53min', 'C4 6min', 'E4 64min'], tip: 'a4', ms: 8000 },
    // An augmented triad is repeated: its inversions sound the same, and each kind is a quarter of the questions.
    { id: 'a5', mode: 'hearing', part: 'chords', clef: 'treble', ear: true, name: 'anyTurn', pool: chordsOn('maj53 maj6 maj64 min53 min6 min64 dim53 dim6 dim64 aug53 aug53 aug53'), intro: ['E4 maj6', 'G4 maj64', 'C4 min6', 'E4 min64'], tip: 'a5', ms: 8000 },
    ...[
      ['mainMajor', MAJOR_EAR, '1414 1415 1451 1454 1514 1515 1541 1545', 'C 1451', 12000],
      ['mainMinor', MINOR_EAR, '1414 1415 1451 1454 1514 1515 1541 1545', 'Am 1451', 12000],
      ['withSix', MAJOR_EAR, '1645 1654 1641 1651 1456 1465 1546 1564 1451 1415 1541 1514', 'C 1645,C 1564', 15000],
      ['withTwo', MAJOR_EAR, '1251 1245 1254 1256 1265 1425 1625 1562 1451 1456 1564 1645', 'C 1251,C 1625', 15000],
      ['withSeven', MINOR_EAR, '1671 1645 1647 1641 1761 1765 1741 1745 1467 1451 1456 1541', 'Am 1671,Am 1765', 15000],
      ['withThree', MINOR_EAR, '1637 1634 1376 1371 1345 1347 1736 1734 1671 1765 1645 1741', 'Am 1637,Am 1345', 15000],
    ].map(([name, keys, list, intro, ms], i) => ({ id: `q${i + 1}`, mode: 'hearing', part: 'progressions', clef: 'treble', ear: true, name, pool: progressions(keys, list), intro: intro.split(','), tip: `q${i + 1}`, ms })),
    ...MELODIES,
    ...TUNES,
  ].map((l) => {
    const tone = /^major|^minor/.exec(l.name)?.[0], scale = l.name.endsWith('Scale'), keys = !!tone && !scale, chord = !!l.chord, triad = l.name.startsWith('triads')
    const signs = !!tone || chord || l.name === 'signs', list = (x) => (typeof x === 'string' ? x.split(' ') : x), pool = list(l.pool), short = scale || triad || !!l.tap || l.part === 'progressions' || !!l.ink || !!l.melody, mode = l.mode ?? 'read'
    const ms = scale ? 20000 : triad ? 12000 : chord ? 8000 : keys ? { read: 5000, write: 10000 }[mode] : (mode === 'write' ? 5000 : 3000) + (signs ? 1000 : 0)
    return { ms, part: l.clef, ear: false, tap: false, round: short ? 10 : 20, hits: short ? 9 : 18, ...l, mode, pool, tone, keys, scale, chord, given: scale || chord, intro: l.intro ? list(l.intro) : pool, signs, tip: l.tip ?? (l.id === 'b1' ? 'b1' : 't' + l.id[1]) }
  })
  const levelOf = (id) => LEVELS.find((l) => l.id === id)

  // ---------- progress ----------
  /** [G-1] What is kept on the phone; anything unreadable or of another version → a clean start. */
  function readProgress(text) {
    let p = null
    try { p = JSON.parse(text) } catch { /* broken text: the same clean start as no text */ }
    return p?.v === 1 && p.notes && p.levels ? p : { v: 1, notes: {}, levels: {} }
  }
  /** Where the history of a note is kept: its own for each clef, for reading and writing, for scales, for rhythm, for bars by ear, for tapped bars.
   *  [H-4] Of two sounds — the distance and the direction, 'hearing compare +7': these are hard or easy, not the notes.
   *  [H-5] Of a degree — major or minor and the degree, 'hearing degrees major 5'.
   *  [H-6] Of an interval — the way and the semitones, 'hearing intervals -7', together — '=7'.
   *  [H-7] Of a chord — what is asked, the kind and the inversion: 'hearing chords min64', '64min'.
   *  [H-8] Of a progression — major or minor and the chords, 'hearing progressions minor 1645'. [H-9] Of a dictation — the rhythm, 'rhythm dictation 2/4 n4 n4'.
   *  [H-10] Of a melody — one move, `id` is of moves(): 'hearing melody major 1-3'; [H-14] with its rhythm — also a bar: 'hearing tunes major 1-3', 'hearing tunes 2/4 n4 n4'. */
  const heardKey = (id) => isProgression(id) ? `${toneOf(id)} ${id.split(' ')[1]}` : isChord(id) ? id.split(' ')[1] : isDegree(id) ? `${toneOf(id)} ${id.at(-1)}` : isInterval(id) ? `${id.split(' ')[1][0]}${choice(id) + 1}` : `${distance(id) > 0 ? '+' : ''}${distance(id)}`
  const keyOf = (level, id) => level.melody ? `hearing ${level.part} ${id}` : level.mode === 'hearing' ? `hearing ${level.part} ${heardKey(id)}` : level.mode === 'rhythm' ? `rhythm ${level.ink ? 'dictation ' : level.ear ? 'ear ' : level.tap ? 'tap ' : ''}${id}` : `${level.mode === 'write' ? 'write ' : ''}${level.scale ? 'scale ' : ''}${level.clef} ${id}`
  /** The time of an answer that counts: a phone put aside does not spoil the history. */
  const timeOf = (level, ms) => Math.min(ms, Math.max(10000, 2 * level.ms))
  /** [G-2] One answer: a running share of mistakes and time (ms; at most 10 s or twice the pace) for this note, and when it was, `now`. Of a melody — for each
   *  of its moves, by the notes `said`, [H-14] and for each bar of the rhythm written, `ink`. */
  function remember(progress, level, id, ok, ms, now, said, ink) {
    return Object.entries(partsOf(level, id, ok, said, ink)).reduce((p, [part, right]) => trace(p, level, part, right, ms, now), progress)
  }
  /** What an answer tells about: { question: was it right }; of a melody — its moves and bars. */
  const partsOf = (level, id, ok, said, ink) => (level.melody ? { ...moves(id, said), ...(level.tune && barsRight(id, ink)) } : { [id]: ok })
  function trace(progress, level, id, ok, ms, now) {
    const time = timeOf(level, ms), key = keyOf(level, id), old = progress.notes[key] ?? { miss: ok ? 0 : 1, ms: time }
    const mix = (a, b) => a * 0.7 + b * 0.3
    return { ...progress, notes: { ...progress.notes, [key]: { miss: mix(old.miss, ok ? 0 : 1), ms: mix(old.ms, time), at: now } } }
  }
  /** [G-3] How often to ask a note: 1 when it is easy, up to 7 when it is missed and slow; a new one — 3. */
  const weight = (progress, level, id) => weightAt(progress, level, keyOf(level, id))
  function weightAt(progress, level, key) {
    const s = progress.notes[key]
    return s ? 1 + 4 * s.miss + 2 * Math.min(1, Math.max(0, s.ms / level.ms - 0.5)) : 3
  }
  /** One of the list by weight. `r` is a random number, 0 ≤ r < 1. */
  function draw(list, weightOf, r) {
    const w = list.map(weightOf)
    let left = r * w.reduce((a, b) => a + b)
    return list.find((x, i) => (left -= w[i]) < 0)
  }
  /** [G-4] The next note: by weight, never the same twice in a row; `weightOf` — in the practice of the day, urgency(), in a round of weak places — aimed(). */
  const pick = (progress, level, prev, r, weightOf = (id) => weight(progress, level, id)) => draw(level.pool.filter((id) => id !== prev), weightOf, r)
  /** [G-5] The right answer: the step and the sign, of the note or of the tonic; [V-2, M-2, M-3] in rhythm and [H-4, H-5, H-6, H-7] by ear `step` is the number of the button, one of `buttons` as in choice(). */
  const target = (id, buttons) => (/^[nr\d]|\d | \d$/.test(id) ? { step: choice(id, buttons), alter: 0 } : tonic(id))
  const check = (id, step, alter, buttons) => { const n = target(id, buttons); return n.step === step && n.alter === alter }
  /** [G-6] The end of a round; `answers` are { id, ok, ms }: right at the first try, median time, up to 4 notes to repeat; of progressions and melodies — 2, they are wide, of melodies with their rhythm — 1. */
  function summary(level, answers) {
    const times = answers.map((a) => a.ms).sort((a, b) => a - b)
    const hits = answers.filter((a) => a.ok).length, ms = (times[level.round / 2 - 1] + times[level.round / 2]) / 2
    const cost = {}
    for (const a of answers) cost[a.id] = Math.max(cost[a.id] ?? 0, a.ok ? (a.ms > level.ms ? a.ms : 0) : 1e6 + a.ms)
    const weak = Object.keys(cost).filter((id) => cost[id]).sort((a, b) => cost[b] - cost[a]).slice(0, level.tune ? 1 : /progressions|melody/.test(level.part) ? 2 : 4)
    return { hits, ms, passed: hits >= level.hits && ms <= level.ms, weak }
  }
  /** [G-7] Keeps the best round of the lesson: passed beats not passed, then more right answers, then the faster one. */
  function finish(progress, level, { hits, ms, passed }) {
    const old = progress.levels[level.id]
    const better = !old || [passed - old.passed, hits - old.hits, old.ms - ms].find((d) => d) > 0
    return better ? { ...progress, levels: { ...progress.levels, [level.id]: { hits, ms, passed } } } : progress
  }
  /** [G-8] The lesson to do now: the first one of this mode not passed; everything passed → none. In rhythm the lessons by ear lead only to one another, and so do
   *  the dictations: `part` — only of this part. */
  const nextLevel = (progress, mode, ear = mode === 'hearing', part = undefined) => LEVELS.find((l) => l.mode === mode && l.ear === ear && (part ? l.part === part : !l.ink) && !progress.levels[l.id]?.passed)
  // ---------- the practice of the day ----------
  /** [W-3] How long it takes, how long the questions come from one lesson, and the most one question adds: a locked phone does not eat the time up. All in ms. */
  const DAY = { ms: 180000, series: 25000, longest: 30000 }
  /** [W-2] All that a lesson can ask, as the history keeps it, each once. [W-5] Of melodies — the moves their rules allow and, with the rhythm, the bars.
   *  A lesson never changes, so it is worked out only once: the weak places look through all of them after every answer. */
  const topics = once((level) => {
    if (!level.melody) return new Set(level.pool.map((id) => keyOf(level, id)))
    const { keys, steps, leaps, near, rhythms } = level.melody, list = [...steps].map((n) => n - 1)
    const tones = new Map(keys.split(' ').map((key) => [toneOf(key), key])) // the moves are the same in all major keys
    const all = [...tones.values()].flatMap((key) => {
      const heights = semitones(key), from = (to) => list.filter((x) => Math.abs(to - x) < 2 || leaps && canLeap(heights, near, x, to))
      return list.flatMap((to) => [...(stable(to) ? [undefined] : []), ...from(to)].map((x) => moveOf(key, x, to)))
    })
    return new Set([...all, ...(level.tune ? rhythms.flatMap(barsOf) : [])].map((id) => keyOf(level, id)))
  })
  /** [W-1] The open lessons: a round of them has been finished. Tapping only if the delay is measured, `tapping`; by ear — only in the practice
   *  with hearing, `ear`, [W-5] and no melodies of four bars. A lesson is left out when another open one asks all the same and more. */
  function dayLessons(progress, tapping, ear = false) {
    const open = LEVELS.filter((l) => progress.levels[l.id] && (ear ? !(l.tune > 2) : !l.ear) && (tapping || !l.tap)).map((l) => ({ l, asks: topics(l) }))
    return open.filter(({ asks }) => !open.some((big) => big.asks.size > asks.size && [...asks].every((k) => big.asks.has(k)))).map(({ l }) => l)
  }
  /** [W-2] How much a question needs an answer: its weight and up to 4 more, growing for two weeks since the last answer. An answer without a date is an old one. */
  const urgency = (progress, level, id, now) => urgencyAt(progress, level, keyOf(level, id), now)
  function urgencyAt(progress, level, key, now) {
    const s = progress.notes[key], days = s ? (now - (s.at ?? 0)) / 86400000 : 0
    return weightAt(progress, level, key) + 4 * Math.min(1, Math.max(0, days / 14))
  }
  /** [W-3] The lesson of the next series. `done` — ids of the lessons so far: none comes again before the others have been, and reading, writing and
   *  rhythm take turns while there is a choice. By urgency: that of the four most urgent questions, or a big lesson would hide its weak places.
   *  [W-5] By ear and not by ear go in turn, by ear first; all the rest is counted in each half apart. */
  function dayNext(progress, lessons, done, now, r) {
    const turn = lessons.filter((l) => l.ear !== !!levelOf(done.at(-1))?.ear), half = turn.length ? turn : lessons, last = half.find((l) => l.id === done.findLast((id) => half.some((x) => x.id === id)))
    const times = (l) => done.filter((id) => id === l.id).length, least = Math.min(...half.map(times))
    const fresh = half.filter((l) => times(l) === least && l !== last), other = fresh.filter((l) => l.mode !== last?.mode)
    const need = (l) => {
      const top = [...topics(l)].map((key) => urgencyAt(progress, l, key, now)).sort((a, b) => b - a).slice(0, 4)
      return top.reduce((a, b) => a + b) / top.length
    }
    return draw([other, fresh, half].find((list) => list.length), need, r)
  }
  /** [W-4] The result: right at the first try, in all and in each lesson; the lessons with more mistakes go first. `answers` are { level: its id, ok }. */
  function daySummary(answers) {
    const count = (list) => ({ hits: list.filter((a) => a.ok).length, of: list.length })
    const lessons = [...new Set(answers.map((a) => a.level))].map((id) => ({ id, ...count(answers.filter((a) => a.level === id)) }))
    return { ...count(answers), lessons: lessons.sort((a, b) => b.of - b.hits - (a.of - a.hits)) }
  }
  /** [W-6] What was wrong in one answer: the question itself, of a melody — the moves and the bars missed. The arguments are those of remember(). */
  const missed = (level, id, ok, said, ink) => Object.entries(partsOf(level, id, ok, said, ink)).flatMap(([part, right]) => (right ? [] : [part]))
  /** [W-6] All the mistakes of the practice, { level, id, times }: each question once, as the history knows it, in the lesson where it was missed first; those missed more often go
   *  first, equal ones — as they were asked. `answers` are { level: its id, missed: as from missed() }. */
  function mistakes(answers) {
    const found = new Map()
    for (const a of answers) for (const id of a.missed) {
      const level = levelOf(a.level), key = keyOf(level, id), x = found.get(key) ?? { level, id, times: 0 }
      found.set(key, { ...x, times: x.times + 1 })
    }
    return [...found.values()].sort((a, b) => b.times - a.times)
  }
  // ---------- weak places ----------
  /** [B-1, B-2] What the history knows to be weak: a question that weighs as much as a new one or more, however long ago it was. Up to five of each section, the weakest first:
   *  { level, id, why } — the lesson that asks it, the question (of a melody — a move or a bar) and what is wrong more: 'miss' — mistakes, 'slow' — time, 'off' — the distance from the beat.
   *  Of several lessons it is the last open one: it is there that the question is mixed up with the others. None is open → the last one begun, then simply the first one. */
  function weakPlaces(progress) {
    const begun = new Set(Object.values(progress.days ?? {}).flatMap(Object.keys)), rank = (l) => (progress.levels[l.id] ? 2 : begun.has(l.id) ? 1 : 0), home = new Map()
    for (const l of LEVELS) for (const key of topics(l)) if (progress.notes[key] && (!home.has(key) || rank(l) && rank(l) >= rank(home.get(key)))) home.set(key, l)
    const all = [...home].map(([key, level]) => ({ key, level, weight: weightAt(progress, level, key) })).filter((x) => x.weight >= 3).sort((a, b) => b.weight - a.weight)
    return ['read', 'write', 'rhythm', 'hearing'].flatMap((mode) => all.filter((x) => x.level.mode === mode).slice(0, 5)).map(({ key, level, weight }) => ({
      level, id: level.melody ? key.slice(keyOf(level, '').length) : level.pool.find((id) => keyOf(level, id) === key),
      why: 8 * progress.notes[key].miss >= weight - 1 ? 'miss' : level.tap ? 'off' : 'slow' }))
  }
  /** [B-3] Those of these places a round can take, in the same order. No melodies: a weak move cannot be asked without the rest of the melody. By ear — only with hearing, `ear`;
   *  tapping — only if the delay is measured, `tapping`. */
  const taken = (places, tapping, ear) => places.filter(({ level: l }) => !l.melody && (tapping || !l.tap) && (ear || !l.ear))
  /** [B-3] The weak places a round can take. */
  const askable = (progress, tapping, ear) => taken(weakPlaces(progress), tapping, ear)
  /** [W-7] Which of these places have not been answered right twice in a row in a round, whatever comes in between: a single right answer may be a guess.
   *  `answers` — those of the round, { level: its id, id, ok }. For the mistakes of the practice of the day it is all that counts. */
  const uncorrected = (places, answers) => places.filter(({ level, id }) => {
    const key = keyOf(level, id), last = answers.filter((a) => keyOf(levelOf(a.level), a.id) === key).slice(-2)
    return last.length < 2 || !last.every((a) => a.ok)
  })
  /** [B-6] Which of these places a round has not mended yet: those uncorrected() and those still weak. */
  function unmended(progress, places, answers) {
    const shaky = uncorrected(places, answers)
    return places.filter((x) => shaky.includes(x) || weight(progress, x.level, x.id) >= 3)
  }
  /** [B-5] What a round still has to ask: the places of its start, `was`, until they are mended, then the weak ones it can take now, as askable(). */
  function stillWeak(progress, was, answers, tapping, ear) {
    const left = unmended(progress, was, answers)
    return left.length ? left : askable(progress, tapping, ear)
  }
  /** [B-7, W-7] What a round can take of the places `left` by the one before, but for those mended since in a lesson — answered after it, `before` is the history at its end,
   *  and not weak now. */
  const remaining = (progress, left, before, tapping, ear) => taken(left, tapping, ear).filter(({ level, id }) => {
    const key = keyOf(level, id)
    return weightAt(progress, level, key) >= 3 || progress.notes[key] === before[key]
  })
  /** [B-7] The places of the next round of weak places: those remaining(); nothing is left → all the weak ones, as askable(). */
  function again(progress, left, before, tapping, ear) {
    const same = remaining(progress, left, before, tapping, ear)
    return same.length ? same : askable(progress, tapping, ear)
  }
  /** [B-4] The weights for pick() in such a round: the places of this lesson, `places` — from stillWeak(), together weigh twice as much as all its other questions, each of these — as usual, weight(). */
  function aimed(progress, level, places) {
    const keys = new Set(places.filter((x) => x.level === level).map((x) => keyOf(level, x.id))), isWeak = (id) => keys.has(keyOf(level, id))
    const sum = (list) => list.reduce((a, id) => a + weight(progress, level, id), 0), weak = sum(level.pool.filter(isWeak)), rest = sum(level.pool) - weak
    return (id) => weight(progress, level, id) * (isWeak(id) ? Math.max(1, 2 * rest / weak) : 1)
  }
  // ---------- the progress chart ----------
  /** [C-1] The number of the local day; `offset` is getTimezoneOffset(), minutes. Day 0 is a Thursday. */
  const dayOf = (now, offset) => Math.floor((now - offset * 60000) / 86400000)
  /** [C-1] Adds an answered question to its day and lesson: how many, right at the first try, the time of the answers (tapping: the distance from
   *  the beat) and the time spent, with corrections. Sums only: what is shown is worked out from them. */
  function tally(progress, day, { level, ok, ms }, spent) {
    const days = progress.days ?? {}, old = days[day]?.[level] ?? { n: 0, hits: 0, ms: 0, spent: 0 }
    const sum = { n: old.n + 1, hits: old.hits + (ok ? 1 : 0), ms: Math.round(old.ms + timeOf(levelOf(level), ms)), spent: Math.round(old.spent + spent) }
    return { ...progress, days: { ...days, [day]: { ...days[day], [level]: sum } } }
  }
  /** [C-2] What the chart shows: 14 days or 12 weeks from Monday, the last one is now. Each point and `total`: right — the share of right answers,
   *  pace — the time allowed by the lessons to the time taken (1 is the goal, more is faster; tapping has none), time — ms. Nothing to tell → null. */
  function history(progress, today, weeks) {
    const size = weeks ? 7 : 1, count = weeks ? 12 : 14, last = weeks ? today - ((today + 3) % 7) : today
    const sum = (from, to) => {
      const rows = Object.entries(progress.days ?? {}).filter(([day]) => day >= from && day < to).flatMap(([, day]) => Object.entries(day))
      const all = (list, f) => list.reduce((a, [id, s]) => a + f(s, levelOf(id)), 0), timed = rows.filter(([id]) => !levelOf(id).tap)
      const over = (a, b) => (b ? a / b : null)
      return { from, to: to - 1, right: over(all(rows, (s) => s.hits), all(rows, (s) => s.n)), pace: over(all(timed, (s, l) => s.n * l.ms), all(timed, (s) => s.ms)), time: all(rows, (s) => s.spent) || null }
    }
    const first = last - (count - 1) * size
    return { points: Array.from({ length: count }, (_, i) => sum(first + i * size, first + (i + 1) * size)), total: sum(first, today + 1) }
  }
  /** [C-3] One chart: `at` — how high each point is, 0…1, or null; `mark` — the value of the line across, the goal or the longest time, `line` — how high it is. */
  function chart(name, points) {
    const values = points.map((p) => p[name]), known = values.filter((v) => v !== null)
    const low = name === 'time' ? 0 : Math.min({ right: 0.7, pace: 0.5 }[name], Math.floor(Math.min(...known) * 10) / 10)
    const high = { right: 1, pace: Math.max(1.5, ...known), time: Math.max(60000, ...known) }[name], mark = { right: 0.9, pace: 1, time: high }[name]
    const at = (v) => (v - low) / (high - low)
    return { at: values.map((v) => (v === null ? null : at(v))), mark, line: at(mark) }
  }
  // ---------- the file with the progress ----------
  /** [F-1] What goes into the file: the progress and whose it is. The settings and the delay belong to the phone and its headphones. */
  const fileOf = (progress) => JSON.stringify({ app: 'music-tool', ...progress })
  const isMap = (x) => typeof x === 'object' && x !== null && !Array.isArray(x), isNumber = (x) => Number.isFinite(x) && x >= 0
  const allIn = (map, ok) => isMap(map) && Object.entries(map).every(([key, x]) => ok(x, key))
  const isNote = (s) => isMap(s) && isNumber(s.miss) && s.miss <= 1 && isNumber(s.ms) && (s.at === undefined || isNumber(s.at))
  const isBest = (s) => isMap(s) && isNumber(s.hits) && isNumber(s.ms) && typeof s.passed === 'boolean'
  const isSum = (s) => isMap(s) && s.n > 0 && ['n', 'hits', 'ms', 'spent'].every((k) => isNumber(s[k])) && s.hits <= s.n
  /** [F-2] The text of a file → { progress } or { error }: 'foreign' — not ours or damaged, 'newer' — of a version or with lessons this one does not know. */
  function readFile(text) {
    let p = null
    try { p = JSON.parse(text) } catch { /* not JSON: foreign, as below */ }
    if (p?.app !== 'music-tool') return { error: 'foreign' }
    if (p.v > 1) return { error: 'newer' }
    const { v, notes, levels, days = {} } = p
    if (v !== 1 || !allIn(notes, isNote) || !allIn(levels, isBest) || !allIn(days, (day, key) => /^\d+$/.test(key) && allIn(day, isSum))) return { error: 'foreign' }
    if (![levels, ...Object.values(days)].flatMap(Object.keys).every(levelOf)) return { error: 'newer' }
    return { progress: { v, notes, levels, ...(p.days && { days }) } }
  }
  /** [F-3] Two histories in one, nothing is lost and the same file twice changes nothing: of a question — the later answer, of a lesson — the best round,
   *  of a lesson in a day — the longer practice (not the sum: the days of a copy are the same days). Equal ones stay as they are in `mine`. */
  function merge(mine, other) {
    const join = (a, b, better) => ({ ...a, ...Object.fromEntries(Object.entries(b).filter(([key, x]) => !a[key] || better(x, a[key]))) })
    const notes = join(mine.notes, other.notes, (x, old) => (x.at ?? 0) > (old.at ?? 0))
    const { levels } = Object.entries(other.levels).reduce((p, [id, best]) => finish(p, levelOf(id), best), mine)
    if (!other.days) return { ...mine, notes, levels }
    const days = { ...mine.days }
    for (const [day, lessons] of Object.entries(other.days)) days[day] = join(days[day] ?? {}, lessons, (x, old) => x.n > old.n)
    return { ...mine, notes, levels, days }
  }
  /** [G-9] Seconds with one decimal: a comma in Russian, a point in English. */
  const seconds = (ms, lang) => (ms / 1000).toFixed(1).replace('.', lang === 'ru' ? ',' : '.')

  return { STR, langOf, note, namesOf, nameOf, midi, freq, place, placeAt, idAt, ledgers, layout,
    tonic, signature, SLOTS, layoutSigns, checkSigns, scale, chord, rowOf, ROW_SLOTS, lastNotes, INTERVALS, KINDS, TURNS, figures, layoutHeard, ROMAN, isProgression, stepsOf, wrongAt, DEGREES, toneOf, heardNotes, BEATS, LONG_BEATS, beats, say, addUp, choice, valueAt, layoutValues, BARS, DOTTED, FILLS, DOT_FILLS, METERS, PULSES, ODD, SPLITS, layoutBar, sumOf, ticks, beatAt, CLICKS, sounds, TRIPLET, INK, written, writeOn, signsOf, fits, compare, nextSign, mend, dictated, layoutInk, TO_EIGHT, sung, layoutMelody, moves, compose, LENGTHS, rhythmOf, halves, timed, jotted, asWritten, isFull, matched, nextTap, barsRight, layoutTune, tapBar, judge, TUNE, delayOf, STRAY, leanOf, voicePrint, unlike, wordCutter, hear, LEVELS, levelOf,
    readProgress, remember, weight, pick, target, check, summary, finish, nextLevel, DAY, topics, dayLessons, urgency, dayNext, daySummary, missed, mistakes, weakPlaces, askable, aimed, uncorrected, unmended, stillWeak, remaining, again, dayOf, tally, history, chart, fileOf, readFile, merge, seconds }
})
