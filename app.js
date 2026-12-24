// The screen only: draws what core.js returns and handles taps. No musical logic here.
'use strict'
const lang = 'ru' // [E-1] Russian on every phone for now; to bring English back: core.langOf(navigator.language)
const S = core.STR[lang]
const $ = (id) => document.getElementById(id)
document.documentElement.lang = lang
for (const el of document.querySelectorAll('[data-t]')) el.textContent = S[el.dataset.t]
for (const el of document.querySelectorAll('[data-ta]')) el.setAttribute('aria-label', S[el.dataset.ta])

let progress = core.readProgress(localStorage.getItem('progress'))
let kind = localStorage.getItem('names') === 'letters' ? 'letters' : 'solfege'
let sound = localStorage.getItem('sound') !== 'off'
let mode = ['write', 'rhythm', 'hearing'].find((m) => m === localStorage.getItem('mode')) ?? 'read'
let voice = localStorage.getItem('voice') === 'on' // [A-4] answers in reading are said aloud
let level = null // the open lesson
let from = home // [U-55] shows the screen the lesson was opened from: the lessons, the weak places or the result of the day
// While notes are asked: { answers, id, since, tried, sign, wait } and, in writing, what is put so far:
// notes (one, a scale, an interval, a triad) — { notes: all the right ones, at: how many are done, missed: is this one missed, put: the user's wrong one };
// the practice of the day — day: { ear: is it with hearing, was: null or, in a round of weak places, these places at its start, lessons, done: ids of the lessons so far, spent: ms in all, series: ms in this lesson };
// tapping — offs: how far each note of the first tries was tapped, seconds;
// a key signature — { put: the places of the signs, bad: the signs of the last mistake }
let round = null

/** An element with text, a class and a test id. */
function el(tag, text = '', cls = '', testid = '') {
  const e = Object.assign(document.createElement(tag), { textContent: text, className: cls })
  if (testid) e.dataset.testid = testid
  return e
}
function svg(tag, attrs) {
  const e = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const k in attrs) e.setAttribute(k, attrs[k])
  return e
}
const names = () => core.namesOf(kind, lang)
/** Rhythm and hearing: the buttons to choose from, and what is written below a value: 'половинная · 2', '1 + ½ = 1½', or below a pair: 'Поровну'. */
const choices = () => level.ink ? core.INK : level.tune ? [...core.LENGTHS, ...core.TO_EIGHT] : level.melody ? core.TO_EIGHT : level.part === 'progressions' ? core.ROMAN : level.part === 'degrees' ? core.DEGREES : level.part === 'intervals' ? S.sizes : ({ longer: S.sides, meter: core.METERS, pulse: core.PULSES, groups: core.SPLITS, missing: core.FILLS, missingSmall: core.FILLS, missingDots: core.DOT_FILLS, dots: core.LONG_BEATS, ties: core.LONG_BEATS, barLine: S.places, far: S.heights, near: S.heights, close: S.heights,
  twoKinds: S.kinds, fourKinds: S.kinds, anyTurn: S.kinds, turnsMajor: S.turns, turnsMinor: S.turns })[level.name] ?? core.BEATS
/** Is the answer one of choices(), not a note? */
const choosing = () => level.mode === 'rhythm' || level.mode === 'hearing'
const valueName = (id) => /[.~]/.test(id) ? core.addUp(id) : level.name === 'longer' ? S.sides[core.choice(id)] : `${S.valueNames[id.slice(1)]} · ${core.say(core.beats(id))}`
/** A note on a button: 'четверть с точкой' for '4.'. */
const fillName = (fill) => S.valueNames[parseInt(fill)] + (fill.endsWith('.') ? ` ${S.dotted}` : '')
/** A sign on a button of the dictation: 'четверть с точкой', 'пауза: четверть', 'триоль'. */
const signName = (id) => id === core.TRIPLET ? S.triplet : (id[0] === 'r' ? `${S.rest}: ` : '') + fillName(id.slice(1))
/** The name of a note, of a key in the lessons about keys: 'ре мажор', or of an interval or a triad: 'малая терция'. */
const nameOf = (id) => level.chord ? S.shapes[id.split(' ')[1]] : core.nameOf(core.tonic(id), names()) + (level.tone ? ` ${S.tones[core.toneOf(id)]}` : '')
/** The goal of a lesson and a result: seconds an answer or, in tapping, milliseconds from the beat. */
const goalOf = (l) => (l.tap ? S.goalTap(l.hits, l.round, l.ms) : S.goal(l.hits, l.round, l.ms / 1000))
const scoreOf = (l, r) => `${r.hits}/${l.round} · ${l.tap ? `${Math.round(r.ms)} ${S.ms}` : `${core.seconds(r.ms, lang)} ${S.sec}`}`
/** Shows one of the screens: home, stats, spots, intro, tune, play, done, dayDone. */
function show(screen) { for (const s of document.querySelectorAll('main')) s.hidden = s.id !== screen }

// ---------- sound ----------
let ctx = null
let bus = null // the volume of the bar being played by ear or of the metronome
let heard = null // the last note: { at: page time, t: audio time }
/** Forgets the context; the next note makes a new one. Closing one that iOS already closed rejects — nothing to do then. */
function dropSound() {
  if (ctx) ctx.close().catch(() => {})
  ctx = null
}
/** 'ambient': the mute switch silences the trainer and the user's own music goes on playing. 'playback', for lessons by ear and the practice with hearing: it sounds anyway. */
function session(type) {
  closeMic()
  hush()
  if (!navigator.audioSession || navigator.audioSession.type === type) return
  dropSound()
  navigator.audioSession.type = type
}
/** Makes sure there is a live context. `ctx.state` lies: WebKit may call a closed context 'running'. What tells is its clock — if it has
 *  not moved since the last note, the context is dead (closed, interrupted, stalled) and gets replaced. */
function audio() {
  const at = performance.now()
  if (ctx && at - heard.at > 300 && ctx.currentTime === heard.t) dropSound()
  ctx ??= new AudioContext()
  ctx.resume().catch(() => {}) // rejects if the context is closed before it has started: the next note makes a new one
  heard = { at, t: ctx.currentTime }
}
/** One plucked note into `out` from the audio time `t`; of a key — its tonic. `held`: it does not fade until its end. */
function pluck(id, t, len, volume, out, held) {
  const gain = ctx.createGain(), osc = ctx.createOscillator()
  osc.type = 'triangle'
  osc.frequency.value = core.freq(core.midi(core.tonic(id)))
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(volume, t + 0.01)
  if (held) gain.gain.setValueAtTime(volume, t + len - 0.03)
  gain.gain.exponentialRampToValueAtTime(0.001, t + len)
  osc.connect(gain).connect(out)
  osc.start(t)
  osc.stop(t + len + 0.1)
}
/** One note now, `len` seconds, unless the sound is off. */
function play(id, len = 1.2) {
  if (!sound) return
  const short = round?.day?.ear // the next question may be heard: this note must not run into it
  short ? newBus() : audio()
  pluck(id, ctx.currentTime + 0.01, len, 0.4, short ? bus : ctx.destination)
}
/** The scale of a key, up: all major keys sound alike, and so do all minor ones — that is what the signs are for. */
function playScale(id) {
  if (!sound) return
  newBus()
  core.scale(id, level.clef).forEach((n, i) => pluck(n, ctx.currentTime + 0.05 + i * 0.3, 0.5, 0.4, bus))
}
/** A volume of its own for what comes next, instead of what is still playing. */
function newBus() {
  hush()
  audio()
  bus = ctx.createGain()
  bus.connect(ctx.destination)
}
/** A bar, a pair of sounds or a chord — `apart`: first note by note —, from its start, instead of the one still playing. By ear it sounds even with ♪ off: there is nothing else in the lesson.
 *  `half` — only these two bars of a melody. */
function listen(id, apart, half) {
  if (!sound && !level.ear) return
  newBus()
  const t = ctx.currentTime + 0.05
  for (const n of level.ink ? core.dictated(id) : level.tune ? core.timed(id, half) : level.melody ? core.sung(id) : core.sounds(id, apart)) pluck(n.id, t + n.time, n.len, n.volume, bus, n.held)
}
/** Silences the bar being played, with a short fade: no click. */
function hush() {
  if (bus) bus.gain.setTargetAtTime(0, bus.context.currentTime, 0.01)
  bus = null
}
// After a locked screen iOS may return a context that looks alive but is silent: the next note makes a new one.
document.addEventListener('visibilitychange', () => {
  dropSound()
  if (run) lose()
  if (!$('learn').hidden) intro(level)
  else if (!$('play').hidden && voiced()) document.hidden ? closeMic() : listenIn() // iOS takes the microphone away behind a locked screen
})

// ---------- the microphone ----------
/** The open microphone: { ctx, stream, lock }. While it is open the trainer is silent, or it would hear itself. */
let mic = null
const freeStream = (stream) => stream.getTracks().forEach((t) => t.stop())
function closeMic() {
  if (!mic) return
  const { ctx, stream, lock } = mic
  mic = null
  if (stream) freeStream(stream)
  lock?.then((l) => l?.release())
  ctx.close().catch(() => {})
}
/** Listens until closeMic(): `heard` gets each word { sound, ago } and the sample rate, `opened` is called when it starts, `failed` — when it cannot. */
async function openMic(hold, opened, heard, failed) {
  session('play-and-record')
  const mine = mic = { ctx: new AudioContext() } // on a tap, before the question about the microphone
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
    if (mic !== mine) return freeStream(stream) // left meanwhile
    mine.stream = stream
    mine.lock = navigator.wakeLock?.request('screen').catch(() => {}) // nobody touches the screen, it must not go dark
    mine.ctx.resume().catch(() => {})
    const cut = core.wordCutter(mine.ctx.sampleRate, hold), node = mine.node = mine.ctx.createScriptProcessor(1024, 1, 1) // kept, or it is collected
    node.onaudioprocess = (e) => {
      const word = cut(e.inputBuffer.getChannelData(0))
      if (word && mic === mine) heard(word, mine.ctx.sampleRate)
    }
    mine.ctx.createMediaStreamSource(stream).connect(node)
    node.connect(mine.ctx.destination)
    opened()
  } catch {
    if (mic !== mine) return
    session('ambient')
    failed()
  }
}
const voiced = () => voice && level.mode === 'read' && !round?.day
/** The user's words for the names chosen now: the prints of the seven notes, of a sharp and of a flat. */
const wordsKey = () => `voice ${kind}`
const wordsOf = () => JSON.parse(localStorage.getItem(wordsKey()))
/** Records the words, one after another. */
function learn() {
  const list = [...names(), S.signNames[1], S.signNames[-1]], prints = []
  const next = () => {
    $('learnBar').value = prints.length
    $('learnWord').textContent = list[prints.length] ?? '✓'
  }
  $('learnBar').max = list.length
  $('learnSay').textContent = S.allowMic
  $('learnGo').classList.add('off')
  next()
  show('learn')
  openMic(0.35, () => { $('learnSay').textContent = S.sayWord }, ({ sound }, rate) => {
    prints.push(core.voicePrint(sound, rate))
    next()
    if (prints.length < list.length) return
    session('ambient')
    localStorage.setItem(wordsKey(), JSON.stringify(prints))
    $('learnSay').textContent = S.learned
    $('learnGo').classList.remove('off')
  }, () => { $('learnSay').textContent = S.noMicLearn })
}
const hint = () => (level.signs ? S.saySign : S.sayNote)
/** Takes the buttons of the answer away, so that the names of the notes are not peeped at, or brings them back. */
function hideKeys(away) {
  $('keys').hidden = away
  $('signs').hidden = away || !level.signs
  $('toKeys').hidden = !away
}
$('toKeys').onclick = () => hideKeys(false)
/** Listens to the answers of a round. */
function listenIn() {
  const words = wordsOf()
  $('hear').textContent = S.allowMic
  openMic(level.signs ? 0.5 : 0.25, () => { $('hear').textContent = hint() }, ({ sound, ago }, rate) => {
    const ms = performance.now() - ago - round.since // till the word began: a tap has no words to wait for
    if (round.wait || ms < 0) return
    const said = core.hear(words, core.voicePrint(sound, rate), core.target(round.id), level.signs)
    if (said) answer(said.step, said.alter, ms)
    else $('hear').textContent = S.unheard
  }, () => {
    $('hear').textContent = S.noMic
    round.byKeys = true
    hideKeys(false)
  })
}
$('byVoice').onclick = () => { voice = !voice; localStorage.setItem('voice', voice ? 'on' : 'off'); intro(level) }
$('relearn').onclick = learn
$('learnAgain').onclick = learn
$('learnGo').onclick = start

// ---------- the metronome ----------
// One metronome runs at a time: { taps: page times of the taps, lost: what to do if it breaks off, start: its first beat, shift: page time − its time,
// next, beat: the click to schedule next }. All in seconds. Its time is the audio clock, with ♪ off — the page clock.
let run = null
/** The correction for this way of hearing the metronome, or null if it has not been measured: ♪ on — sound, off — the screen. */
const delayKey = () => (sound ? 'delay' : 'delay screen')
const delay = () => localStorage.getItem(delayKey())
/** Calls `tick` on every frame with the time from the first beat. The audio clock moves in steps, so it is read as the page clock minus the smallest
 *  difference seen. A clock that does not start or stops halfway (a call, another app) breaks the metronome off. */
function metronome(tick, lost) {
  if (sound) newBus()
  const from = performance.now() / 1000, still = sound ? ctx.currentTime : 0
  const mine = run = { taps: [], lost, start: null, shift: sound ? Infinity : 0, next: 0, beat: 0 }
  const frame = () => {
    if (run !== mine) return
    const at = performance.now() / 1000
    if (sound) {
      if (ctx.currentTime !== still) mine.shift = Math.min(mine.shift, at - ctx.currentTime)
      if (mine.shift === Infinity ? at - from > 3 : at - mine.shift - ctx.currentTime > 0.3) return lose()
    }
    if (mine.shift < Infinity) {
      mine.start ??= at - mine.shift + 0.2
      tick(at - mine.shift - mine.start)
    }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
/** The taps in seconds from the first beat. */
const tapped = () => run.taps.map((t) => t - run.shift - run.start)
/** Sends the clicks due before `until` to the audio clock; the lower, the stronger the beat. */
function clicks(beats, until) {
  if (!sound) return
  const r = core.ticks(run.next, run.beat, beats, until)
  for (const { time, beat } of r.out) pluck(core.CLICKS[beats[beat].level], run.start + time, 0.15, [0.3, 0.4, 0.5][beats[beat].level], bus)
  Object.assign(run, { next: r.next, beat: r.beat })
}
/** The beats on the screen: circles with numbers, `now` is lit. A beat longer than the others is wider, the second group of 5/4 stands apart. */
function showBeats(box, beats) {
  const short = Math.min(...beats.map((b) => b.len))
  box.replaceChildren(...beats.map((b, i) => el('span', i + 1, b.len > short ? 'long' : b.level === 1 ? 'apart' : '')))
}
function light(box, now) { [...box.children].forEach((b, i) => b.classList.toggle('now', i === now)) }
function stopRun() {
  hush()
  run = null
}
function lose() {
  const { lost } = run
  stopRun()
  lost()
}
for (const b of [$('pad'), $('tunePad')]) b.onpointerdown = () => { if (run) run.taps.push(performance.now() / 1000) }

/** Measures the delay: the user taps along with the clicks or, with ♪ off, with the beats on the screen. While it sounds the screen
 *  does not blink: before the delay is known the two would not agree. */
function calibrate() {
  show('tune')
  $('tuneTip').textContent = sound ? S.tuneSound : S.tuneScreen
  $('tuneBeats').hidden = sound
  showBeats($('tuneBeats'), core.TUNE.beats)
  $('tuneBar').max = core.TUNE.taps
  $('tuneBar').value = 0
  $('tuneSay').textContent = ''
  $('tuneGo').classList.add('off')
  $('tunePad').classList.remove('off')
  metronome((x) => {
    const { beats, taps } = core.TUNE, n = run.taps.length, ms = core.delayOf(tapped())
    clicks(beats, x + 0.3)
    light($('tuneBeats'), core.beatAt(beats, x))
    $('tuneBar').value = n
    if (ms === null) {
      $('tuneSay').textContent = n < taps ? '' : S.uneven
      return
    }
    stopRun()
    localStorage.setItem(delayKey(), ms)
    $('tuneSay').textContent = S.tuned(ms)
    $('tuneGo').classList.remove('off')
    $('tunePad').classList.add('off')
  }, () => intro(level))
}
$('tuneGo').onclick = start
$('check').onclick = calibrate
$('fix').onclick = calibrate

// ---------- tapping a bar ----------
/** A bar of the metronome, then the bar to tap. What is seen is as late as what is heard, so both agree with the taps. */
function attempt() {
  const bar = core.tapBar(round.id), late = delay() / 1000, lag = sound ? late : 0
  $('redo').classList.add('off')
  $('pad').classList.remove('off')
  $('askOctave').textContent = S.tapIt
  showBeats($('beats'), bar.beats)
  drawBars($('stave'), [round.id], false)
  metronome((x) => {
    clicks(bar.beats, Math.min(x + 0.3, 2 * bar.length - 0.01))
    const going = x - lag >= bar.length
    light($('beats'), core.beatAt(bar.beats, x - lag))
    $('beats').classList.toggle('going', going)
    $('pad').classList.toggle('going', going)
    $('pad').textContent = going ? S.strike : S.steady
    if (x - late >= 2 * bar.length) judged(core.judge(bar, tapped().map((t) => t - late - bar.length)))
  }, offer)
}
function judged(r) {
  stopRun()
  if (!round.tried) {
    record(r.ok, r.ms)
    round.offs.push(...r.offs)
  }
  drawBars($('stave'), [round.id], true, r.marks)
  if (r.extra) $('askOctave').textContent = S.extra(r.extra)
  if (!r.ok) return offer()
  rest('✓')
  advance(1000) // time to see the marks
}
/** Nothing is being tapped. */
function rest(text) {
  light($('beats'), -1)
  $('pad').classList.remove('going')
  $('pad').classList.add('off')
  $('pad').textContent = text
}
/** After a mistake: the same bar again, not counted, or the next one. If the metronome broke off, only again. The tap also wakes the sound up. */
function offer() {
  rest('')
  $('onward').hidden = !round.tried
  $('redo').classList.remove('off')
}
$('retry').onclick = attempt
$('onward').onclick = () => onward()

// ---------- the stave ----------
/** The empty stave with its clef (none in rhythm); `top` and `height` cut the drawing `d`. */
function staveOf(d, top, height) {
  const root = svg('svg', { viewBox: `0 ${top} ${d.width} ${height}` })
  root.append(...linesOf(d))
  return root
}
/** Its lines and its clef. */
function linesOf(d) {
  const lines = d.lines.map((y) => svg('path', { class: 'line', d: `M0 ${y}H${d.width}` }))
  return level.clef ? [...lines, svg('path', { d: GLYPHS[level.clef], transform: `translate(4 ${d.clefY})` })] : lines
}
/** One note: ledger lines, head, stem, sign. */
function noteOf(n) {
  const g = svg('g', { class: 'note', 'data-note': n.id })
  for (const y of n.ledgers) g.append(svg('path', { class: 'line', d: `M${n.x - 4} ${y}h20` }))
  g.append(svg('path', { d: GLYPHS.head, transform: `translate(${n.x} ${n.y})` }), svg('path', { class: 'stem', d: `M${n.stem.x} ${n.stem.from}V${n.stem.to}` }))
  if (n.sign) g.append(svg('path', { d: GLYPHS[n.sign], transform: `translate(${n.signX} ${n.y})` }))
  return g
}
/** One sign of a key signature. */
function signOf(s, cls) {
  const g = svg('g', { class: `sign ${cls}`, 'data-sign': s.id })
  g.append(svg('path', { d: GLYPHS[s.sign], transform: `translate(${s.x} ${s.y})` }))
  return g
}
/** Makes a drawn note sound on a tap, at any height of the drawing. */
function sounding(g, n, len) {
  g.append(svg('rect', { x: n.x - 6, y: -32, width: 24, height: 122, fill: 'transparent' }))
  g.onclick = () => play(n.id, len)
}
/** Draws scales, intervals or triads, each on its own stave with the name below; the notes sound on a tap. */
function drawRows(box, ids) {
  box.replaceChildren(...ids.map((id) => {
    const row = core.rowOf(level, id), d = core.layout(row, level.clef, row.length), root = staveOf(d, -24, 100), triad = row.length === 3
    const text = svg('text', { class: triad ? 'big' : '', x: d.width / 2, y: 72 })
    text.textContent = triad ? nameOf(id).split(' ')[0] : nameOf(id) // 'мажорное': the whole name would be too small
    root.append(text)
    for (const n of d.notes) {
      const g = noteOf(n)
      sounding(g, n)
      root.append(g)
    }
    return root
  }))
}
/** Draws key signatures, each on its own stave; `labels` puts the names of the keys below and makes their scales sound. */
function drawKeys(box, ids, labels) {
  box.replaceChildren(...ids.map((id) => {
    const d = core.layoutSigns(core.signature(id, level.clef), level.clef), root = staveOf(d, -24, labels ? 98 : 88)
    for (const s of d.signs) root.append(signOf(s, ''))
    if (labels) {
      const text = svg('text', { x: d.width / 2, y: 70 })
      text.textContent = nameOf(id)
      root.append(text)
      root.onclick = () => playScale(id)
    }
    return root
  }))
}
/** One note or rest of layoutValues() or layoutBar(). */
function valueOf(v) {
  const g = svg('g', { 'data-value': v.id })
  g.append(svg('path', { d: GLYPHS[v.glyph], transform: `translate(${v.x} ${v.y})` }))
  if (v.stem) g.append(svg('path', { class: 'stem', d: `M${v.stem.x} ${v.stem.from}V${v.stem.to}` }))
  if (v.flag) g.append(svg('path', { d: GLYPHS[v.flag], transform: `translate(${v.stem.x - 0.65} ${v.stem.to})${v.up === false ? ' scale(1 -1)' : ''}` }))
  if (v.dot) g.append(svg('circle', { 'data-dot': '', cx: v.dot.x, cy: v.dot.y, r: 2.2 }))
  return g
}
/** A tie under two heads, thicker in the middle. */
const tieOf = ([from, to]) => svg('path', { 'data-tie': '', d: `M${from} 33Q${(from + to) / 2} 43.5 ${to} 33Q${(from + to) / 2} 40 ${from} 33Z` })
/** Makes a note value sound as long as it lasts, 100 beats a minute; a rest is silent. */
function lasting(g, v) { if (v.id[0] === 'n') sounding(g, { ...v, id: 'A4' }, core.beats(v.id) * 0.6) }
/** Draws note values and rests or pairs of them, each on its own stave; `labels` puts the answers below, and notes sound as long as they last. */
function drawValues(box, ids, labels) {
  box.replaceChildren(...ids.map((id) => {
    const d = core.layoutValues(id), root = staveOf(d, labels ? -13 : -32, labels ? 80 : 110)
    for (const v of d.values) {
      const g = valueOf(v)
      if (labels && !d.ties.length) lasting(g, v)
      root.append(g)
    }
    root.append(...d.ties.map(tieOf))
    if (labels && d.ties.length) root.onclick = () => play('A4', core.beats(id) * 0.6) // tied notes are one sound
    if (labels) {
      const text = svg('text', { class: 'value', x: d.width / 2, y: 60 })
      text.textContent = valueName(id)
      root.append(text)
    }
    return root
  }))
}
/** The beams of layoutBar(), layoutInk() or layoutMelody(), the short second ones and the 3 above a triplet. */
const beamsOf = (d) => [...d.beams.map(([from, to, y = -10]) => svg('path', { 'data-beam': '', d: `M${from - 0.65} ${y}H${to + 0.65}V${y + 5}H${from - 0.65}Z` })),
  ...d.stubs.map(([from, to]) => svg('path', { d: `M${from - 0.65} -2.5H${to + 0.65}V2.5H${from - 0.65}Z` })),
  ...d.triplets.map((x) => Object.assign(svg('text', { class: 'triplet', x, y: -13 }), { textContent: '3' }))]
/** Draws bars, each on its own stave: a gap instead of the missing note or of the time signature, letters where the bar line may go; by ear
 *  there are no notes. `solved` shows the answer and the sum of the beats, and makes the notes sound, by ear and in
 *  tapping — the whole bar. `marks` — what became of each note tapped. */
function drawBars(box, ids, solved, marks) {
  box.replaceChildren(...ids.map((id) => {
    const d = core.layoutBar(id), top = d.triplets.length ? -24 : -16, root = staveOf(d, top, 76 - top)
    const write = (text, x, y, cls = 'value') => root.append(Object.assign(svg('text', { class: cls, x, y }), { textContent: text }))
    const line = (x, cls) => root.append(svg('path', { class: `barline ${cls}`, d: `M${x} 0V40` }))
    const gap = (x, y) => root.append(svg('rect', { class: 'gap', 'data-gap': '', x, y, width: 18, height: 42, rx: 4 }))
    const asked = d.asked && !level.tap, whole = level.ear || level.tap
    if (asked && !solved) gap(4, -1)
    else for (const t of d.time) root.append(svg('path', { class: asked ? 'right' : '', 'data-time': t.glyph, d: GLYPHS[t.glyph], transform: `translate(${t.x} ${t.y})` }))
    const heard = level.ear && !solved
    for (const v of heard ? [] : d.values) {
      if (v.missing && !solved) {
        gap(v.x - 3, -8)
        continue
      }
      const g = valueOf(v)
      if (v.missing) g.classList.add('right')
      if (solved && !whole) lasting(g, v)
      root.append(g)
    }
    if (!heard) root.append(...beamsOf(d), ...d.ties.map(tieOf))
    if (solved && whole) root.onclick = () => listen(id)
    d.places.forEach((x, i) => write(S.places[i], x, 55))
    if (solved && d.places.length) line(d.places[core.choice(id)], 'answer')
    line(d.width - 0.6, '')
    if (marks) marks.forEach((m, i) => { if (m) write(S.marks[m], d.values[i].x + 6, marks.length > 4 && i % 2 ? 66 : 56, `mark ${m}`) }) // five words do not fit in a row
    else if (solved) write(core.sumOf(id), d.width / 2, 71)
    return root
  }))
}
/** A row of signs with the time signature and the bar lines on a stave `down` below the first one; `clsOf` tells the class of each sign. */
function inkRow(d, down, clsOf) {
  const g = svg('g', { 'data-row': '', transform: `translate(0 ${down})` })
  for (const y of d.lines) g.append(svg('path', { class: 'line', d: `M0 ${y}H${d.width}` }))
  for (const t of d.time) g.append(svg('path', { d: GLYPHS[t.glyph], transform: `translate(${t.x} ${t.y})` }))
  for (const x of [d.lineX, d.width - 0.6]) if (x) g.append(svg('path', { class: 'barline', d: `M${x} 0V40` }))
  for (const v of d.values) {
    const sign = valueOf(v)
    sign.setAttribute('class', clsOf(v))
    g.append(sign)
  }
  g.append(...beamsOf(d))
  return g
}
/** Draws a dictation: before the lesson and after it — the rhythms, in the lesson — what is written and how much of the bar is left. Once it is full, every piece of it
 *  is ticked or crossed out; after a mistake the right rhythm stands below, and the sign to put next is marked. A tap makes the rhythm sound. */
function drawInk(box, ids, labels) {
  box.replaceChildren(...ids.map((id) => {
    const { ink, tried } = labels ? { ink: core.signsOf(id) } : round, d = core.layoutInk(id, ink, level.per)
    const root = svg('svg', { viewBox: `0 -25 ${d.width} ${labels ? 70 : 147}` }), pieces = tried ? core.compare(id, ink) : [], next = tried && core.nextSign(id, ink)
    root.append(inkRow(d, 0, (v) => (!v.fixed && pieces.some((p) => !p.ok && v.at >= p.from && v.at < p.to) ? 'wrong' : '')))
    const write = (text, x, cls) => root.append(Object.assign(svg('text', { class: cls, x, y: 61 }), { textContent: text }))
    if (labels || tried) root.onclick = () => listen(id)
    if (labels) return root
    if (!tried) d.beats.forEach(({ x, width }, i) => { // how much of the bar is written
      const part = Math.min(1, Math.max(0, core.written(ink) - i))
      root.append(svg('rect', { class: 'beat', x: x + 1, y: 46, width: width - 2, height: 5 }), svg('rect', { class: 'beat full', 'data-part': part, x: x + 1, y: 46, width: (width - 2) * part, height: 5 }))
      write(i % id[0] + 1, x + 9, '')
    })
    for (const p of pieces) write(p.ok ? '✓' : '✕', d.xAt(p.from) + 9, p.ok ? 'mark ok' : 'mark bad')
    if (tried && !round.answers.at(-1).ok) root.append(inkRow(core.layoutInk(id, core.signsOf(id), level.per), 81, (v) => (v.at === next?.at ? 'right' : '')))
    return root
  }))
  if (!labels) [...$('keys').children].slice(0, -1).forEach((b, i) => { // the last one is ⌫
    const sign = core.INK[i]
    b.disabled = !level.ink.includes(sign) || !round.tried && !core.fits(ids[0], round.ink, sign)
    b.classList.toggle('right', !!round.tried && core.nextSign(ids[0], round.ink)?.id === sign)
  })
}
const intervalName = (step) => S.shapes[core.INTERVALS[step]]
/** The key of a question by ear: 'ре мажор'. */
const keyName = (id) => `${core.nameOf(core.tonic(id.split(' ')[0]), names())} ${S.tones[core.toneOf(id)]}`
/** What was heard, in words: 'Выше', '5 · ре мажор', 'чистая квинта', 'Секстаккорд' or 'Минор · 6'. */
const heardName = (id) => level.part === 'degrees' ? `${id.at(-1)} · ${keyName(id)}` : level.part === 'intervals' ? intervalName(core.choice(id)) : level.part === 'chords' ? [choices()[core.choice(id)], choices() === S.kinds && core.figures(id)].filter(Boolean).join(' · ') : S.heights[core.choice(id)]
/** How many of the chords or notes to choose are given: the first chord of a progression, nothing in a melody. */
const given = () => (level.melody ? 0 : 1)
/** The names of the chords of a progression or the degrees of a melody under them. In the lesson they are the slots of the answer: what is given, then what is `round.said`,
 *  the one to choose now is marked. Once it is judged, every chord is ticked or crossed out with the right one below, until that one is chosen. */
function nameChords(root, id, d, width = 34) {
  const all = choices(), steps = core.stepsOf(id), { said, tried } = round ?? { said: steps }, now = tried ? core.wrongAt(id, said) : said.length
  const write = (text, x, y, cls) => root.append(Object.assign(svg('text', { class: cls, x, y }), { textContent: text }))
  d.middles.forEach((x, i) => {
    const text = all[said[i]] ?? '', ok = said[i] === steps[i]
    if (!round || i < given()) return write(text, x, 94, 'chordName')
    root.append(svg('rect', { class: i === now ? 'slot now' : 'slot', 'data-slot': '', x: x - width / 2, y: 80, width, height: 20, rx: 5 }))
    write(text, x, 94, tried && !ok ? 'chordName missed' : 'chordName')
    if (tried) write(ok ? '✓' : all[steps[i]], x, 113, 'chordName')
  })
}
/** Draws pairs of sounds, intervals, chords, progressions or degrees with their tonics, each on its own stave: no notes until they are `solved`, then a tap makes them sound. */
function drawHeard(box, ids, solved) {
  box.replaceChildren(...ids.map((id) => {
    const d = core.layoutHeard(id, level.clef, solved), root = staveOf(d, d.middles ? -22 : -32, d.middles ? (round ? 140 : 122) : 122)
    root.append(...d.notes.map(noteOf))
    if (d.middles) nameChords(root, id, d)
    if (solved) {
      if (!d.middles) root.append(Object.assign(svg('text', { class: level.part === 'chords' ? 'value' : 'big', x: d.width / 2, y: 86 }), { textContent: heardName(id) }))
      root.onclick = () => listen(id, true)
    }
    return root
  }))
}
/** What stands on the stave of layoutMelody(): the signs, the time signature — only in the first row of layoutTune() —, the bar lines and the notes; `isRight` tells by its number whether a note is marked. */
function melodyOn(d, isRight) {
  const notes = d.values.map((v, i) => {
    const g = valueOf(v)
    g.dataset.note = v.note
    if (isRight(i)) g.setAttribute('class', 'right')
    for (const y of v.ledgers) g.prepend(svg('path', { class: 'line', d: `M${v.x - 4} ${y}h20` }))
    return g
  })
  return [...d.signs.map((s) => signOf(s, '')), ...(d.from ? [] : d.time).map((t) => svg('path', { d: GLYPHS[t.glyph], transform: `translate(${t.x} ${t.y})` })),
    ...[d.lineX, d.width - 0.6].map((x) => svg('path', { class: 'barline', d: `M${x} 0V40` })), ...notes, ...beamsOf({ stubs: [], triplets: [], ...d })]
}
/** Draws melodies with their degrees. In the lesson the given rhythm stands above the stave, the note to put now is marked in it and among the slots; the notes put stand on the
 *  stave. Once all are put, the right melody is there instead, and the notes missed are marked until they are put again. A tap makes the melody sound. */
function drawMelody(box, ids, labels) {
  box.replaceChildren(...ids.map((id) => {
    const steps = core.stepsOf(id), { said, tried } = labels ? { said: steps } : round, d = core.layoutMelody(id, tried ? steps : said), root = staveOf(d, labels ? -24 : -72, labels ? 106 : 176)
    const now = tried ? core.wrongAt(id, said) : said.length, names = svg('g', { transform: 'translate(0 -14)' })
    root.append(...melodyOn(d, (i) => tried && said[i] !== steps[i]))
    if (!labels) {
      const row = svg('g', { 'data-rhythm': '', transform: 'translate(0 -57)' })
      d.rhythm.values.forEach((v, i) => {
        const g = valueOf(v)
        if (i === now) g.setAttribute('class', 'right')
        row.append(g)
      })
      row.append(...beamsOf(d.rhythm))
      root.append(row)
    }
    nameChords(names, id, d, 14)
    root.append(names)
    if (labels || tried) root.onclick = () => listen(id)
    return root
  }))
}
/** A sign of the rhythm in a slot under the stave, around `x`: small and with a short stem. */
function smallSign(id, x) {
  const v = core.valueAt(id, 0), g = svg('g', { transform: `translate(${v.flag ? x - 3 : x} 65) scale(.62)` })
  g.append(valueOf({ ...v, stem: { ...v.stem, to: 0 } }))
  return g
}
/** Draws melodies with their rhythm, two bars in a row. In the lesson there is a slot for each sign written: the sign, then the degree given to it — and the note comes to the
 *  stave; the slot to fill now is marked, dots are the beats to come. Once all is written, the right melody stands on the stave. First the rhythm is corrected: the user's one is
 *  below, its pieces ticked or crossed out; then the degrees, as in drawMelody(). What to put next is marked on the stave. A tap makes the melody sound. */
function drawTune(box, ids, labels) {
  box.replaceChildren(...ids.flatMap((id) => {
    const rhythm = core.rhythmOf(id), right = { ink: core.signsOf(rhythm), steps: core.stepsOf(id) }, tried = !labels && round.tried
    const { ink, steps } = labels ? right : tried ? { ink: round.ink, steps: round.said } : core.jotted(round.taps)
    const next = tried && core.nextSign(rhythm, ink), pieces = next ? core.compare(rhythm, ink) : [], now = tried ? core.wrongAt(id, steps) : steps.length
    const shown = core.layoutTune(id, tried ? right : { ink, steps }), rows = core.layoutTune(id, { ink, steps: [] })
    const drawn = rows.map((d, n) => {
      const g = svg('g', { 'data-row': '', transform: `translate(0 ${labels ? 0 : n * 126})` }), count = d.rhythm.values.length
      const write = (text, x, y, cls) => g.append(Object.assign(svg('text', { class: cls, x, y }), { textContent: text }))
      const slot = (i, x) => g.append(svg('rect', { class: i === now ? 'slot now' : 'slot', 'data-slot': '', x: x - 7, y: 66, width: 14, height: 20, rx: 5 }))
      g.append(...linesOf(d), ...melodyOn(shown[n], (i) => tried && (next ? right.ink[shown[n].first + i].at === next.at : steps[d.first + i] !== right.steps[d.first + i])))
      d.rhythm.values.forEach((v, k) => {
        const i = d.first + k, x = d.middles[k], at = v.at + d.from, text = core.TO_EIGHT[steps[i]]
        if (!labels && !next) slot(i, x)
        if (next || !tried && !text) {
          const small = smallSign(v.id, x)
          small.setAttribute('class', pieces.some((p) => !p.ok && at >= p.from && at < p.to) ? 'wrong' : '')
          small.dataset.small = v.id
          return g.append(small)
        }
        const ok = steps[i] === right.steps[i]
        write(text ?? '', x, 80, tried && !ok ? 'chordName missed' : 'chordName')
        if (tried) write(ok ? '✓' : core.TO_EIGHT[right.steps[i]], x, 99, 'chordName')
      })
      for (const p of pieces) if (p.from >= d.from && p.from < d.from + d.rhythm.beats.length) write(p.ok ? '✓' : '✕', d.rhythm.xAt(p.from - d.from) + 9, 99, p.ok ? 'mark ok' : 'mark bad')
      const end = core.written(ink) - d.from
      if (!tried) d.rhythm.beats.forEach(({ x }, i) => { if (i > end) g.append(svg('circle', { class: 'ahead', cx: x + 9, cy: 76, r: 1.6 })) })
      if (end >= 0 && end < d.rhythm.beats.length) slot(d.first + count, d.rhythm.xAt(end) + 9)
      return g
    })
    const drawings = labels ? drawn.map((g) => [g]) : [drawn] // turned, two drawings stand side by side
    return drawings.map((list) => {
      const root = svg('svg', { viewBox: `0 -24 ${shown[0].width} ${labels ? 112 : 126 * list.length}` })
      root.append(...list)
      if (labels || tried) root.onclick = () => listen(id)
      return root
    })
  }))
  if (labels) return
  const [id] = ids, rhythm = core.rhythmOf(id), { tried } = round, { ink, steps } = tried ? round : core.jotted(round.taps), next = tried && core.nextTap(id, round)
  choices().forEach((name, i) => {
    const b = $('keys').children[i], step = i - core.LENGTHS.length
    b.disabled = step < 0 ? !level.lengths.includes(name) || !tried && !core.fits(rhythm, ink, name) : !level.melody.steps.includes(name) || !tried && steps.length === ink.length
    b.classList.toggle('right', tried && next === (step < 0 ? name : step))
  })
}
/** Is the lesson about bars, seen, heard or tapped? */
const bars = () => level.mode === 'rhythm' && !level.ink && (level.part === 'bar' || level.ear || level.tap)
/** Notes, keys, scales, chords, note values or bars, whatever the lesson is about. */
function draw(box, ids, labels) {
  const bar = bars(), wide = bar || level.ink || level.melody || level.part === 'progressions'
  box.classList.toggle('many', level.chord || (level.keys || choosing() && !wide) && labels)
  box.classList.toggle('long', level.scale || wide && labels)
  ;(level.ink ? drawInk : level.tune ? drawTune : level.melody ? drawMelody : bar ? drawBars : level.mode === 'hearing' ? drawHeard : level.mode === 'rhythm' ? drawValues : level.given ? drawRows : level.keys ? drawKeys : drawStave)(box, ids, labels)
}
/** Draws notes on a stave; `labels` puts their names below and makes them sound on a tap. */
function drawStave(box, ids, labels) {
  const d = core.layout(ids, level.clef), root = staveOf(d, -32, labels ? 122 : 110)
  for (const n of d.notes) {
    const g = noteOf(n)
    if (labels) {
      const text = svg('text', { x: n.x + 6, y: 86 })
      text.textContent = nameOf(n.id)
      g.append(text)
      sounding(g, n)
    }
    root.append(g)
  }
  box.replaceChildren(root)
}
/** The stave to write on. `id` is the user's note, `state` is what became of it: 'drag' — under the finger, 'wrong', 'right'.
 *  After a mistake the right note stands next to it until it is put. In a scale or a chord the notes already put stand before. */
function drawBoard(id, state) {
  const extra = id ? [id] : []
  if (round.missed && state !== 'right') extra.push(round.notes[round.at])
  const ids = core.lastNotes(round.notes, round.at, extra), mine = ids.length - extra.length
  const d = core.layout(ids, level.clef, level.given ? core.ROW_SLOTS : 2), root = staveOf(d, -36, 112)
  d.notes.forEach((n, i) => {
    const g = noteOf(n), is = i < mine ? 'done' : i > mine ? 'right' : state
    g.classList.add(is)
    if (is === 'drag') root.append(svg('rect', { class: 'band', x: 0, y: n.y - 5, width: d.width, height: 10 })) // seen around the finger
    if (is === 'wrong') g.append(svg('path', { class: 'cross', d: `M${n.x - 4} ${n.y - 9}l20 18` }))
    if (is === 'right') g.append(svg('path', { class: 'tick', d: `M${n.x + 18} ${n.y}l3 3.5l6 -8` }))
    root.append(g)
  })
  $('stave').replaceChildren(root)
}
/** The user's signs as they are now. */
const signsPut = () => round.put.map((p) => core.idAt(p, level.clef, round.sign))
/** The stave to put a key signature on. The sign under the finger takes the next free slot. After a mistake the user's
 *  wrong signs are crossed out and the right ones are shown in the same slots until they are put. */
function drawSigns(ok) {
  const at = (ids) => core.layoutSigns(ids, level.clef).signs, free = round.put.length
  const d = core.layoutSigns(signsPut(), level.clef), root = staveOf(d, -36, 112)
  if (round.tried && !ok) {
    const right = core.signature(round.id, level.clef)
    for (const s of at(round.bad).filter((s, i) => i >= free && s.id !== right[i])) {
      const g = signOf(s, 'wrong')
      g.append(svg('path', { class: 'cross', d: `M${s.x - 1} ${s.y - 7}l12 14` }))
      root.append(g)
    }
    for (const s of at(right).slice(free)) root.append(signOf(s, 'right'))
  }
  for (const s of d.signs) root.append(signOf(s, ok ? 'right' : 'put'))
  if (ok) root.append(svg('path', { class: 'tick', d: `M${d.signs.at(-1).x + 13} ${d.signs.at(-1).y}l3 3.5l6 -8` }))
  if (drag) {
    const s = at([...signsPut(), dragged()]).at(-1)
    root.append(svg('rect', { class: 'band', x: 0, y: s.y - 5, width: d.width, height: 10 }), signOf(s, 'drag'))
  }
  $('undo').disabled = $('ready').disabled = !free
  $('stave').replaceChildren(root)
}

// ---------- lessons ----------
/** Leaves a lesson, or any other screen, for the one it was opened from. */
function leave() {
  const back = from
  round = drag = null
  from = home
  stopRun()
  session('ambient')
  back()
}
/** Opens a lesson from `list`, a list on another screen: `back` shows that screen again, and the list stays where it was. */
function introFrom(l, list, back) {
  const at = list.scrollTop
  from = () => {
    back()
    list.scrollTop = at
  }
  intro(l)
}
function home() {
  const now = core.nextLevel(progress, mode), list = $('levels'), levels = core.LEVELS.filter((l) => l.mode === mode)
  const noteless = mode === 'rhythm' || mode === 'hearing' // no names of notes there
  list.replaceChildren()
  for (const part of new Set(levels.map((l) => l.part))) {
    list.append(el('h2', S[part]))
    levels.filter((l) => l.part === part).forEach((l, i) => {
      const best = progress.levels[l.id], b = el('button', '', l === now ? 'level now' : 'level', `level-${l.id}`)
      b.append(el('b', best?.passed ? '✓' : `${i + 1}`), el('span', S[l.name]))
      if (best) b.append(el('small', scoreOf(l, best)))
      b.onclick = () => intro(l)
      list.append(b)
    })
  }
  for (const b of $('names').children) b.setAttribute('aria-pressed', b.value === kind)
  for (const b of $('modes').children) b.setAttribute('aria-pressed', b.value === mode)
  $('sound').setAttribute('aria-pressed', sound)
  $('title').textContent = S[noteless ? mode : 'notes']
  $('names').hidden = noteless
  drawStarts($('days'), openLessons, S.day, S.dayGo, S.dayEarGo)
  show('home')
}
/** The two buttons of a practice, the usual one and with hearing: each is there if it has something to ask. `lessonsOf(ear)` — its lessons; `both` — the first button
 *  next to the second one, `alone` and `earAlone` — when there is only one. */
function drawStarts(box, lessonsOf, both, alone, earAlone) {
  const [usual, byEar] = box.children, seen = lessonsOf(false).length > 0, ear = lessonsOf(true).some((l) => l.ear)
  usual.hidden = !seen
  usual.textContent = ear ? both : alone
  byEar.hidden = !ear
  byEar.textContent = seen ? S.withEar : earAlone
  byEar.classList.toggle('main', !seen)
  box.hidden = !seen && !ear
}
for (const b of $('names').children) b.onclick = () => { kind = b.value; localStorage.setItem('names', kind); home() }
for (const b of $('modes').children) b.onclick = () => { mode = b.value; localStorage.setItem('mode', mode); home() }
$('sound').onclick = () => { sound = !sound; localStorage.setItem('sound', sound ? 'on' : 'off'); home() }
for (const b of document.querySelectorAll('.back')) b.onclick = leave

// ---------- the progress chart ----------
let weeks = false
const today = () => core.dayOf(Date.now(), new Date().getTimezoneOffset())
const dateOf = (day) => new Date(day * 86400000).toLocaleDateString(lang, { day: 'numeric', month: 'short', timeZone: 'UTC' })
const datesOf = (p) => (p.from === p.to ? dateOf(p.from) : `${dateOf(p.from)} – ${dateOf(p.to)}`)
/** A value of a chart in words: '87 %', '12 мин'. */
const figure = (name, v) => v === null ? '—' : name === 'time' ? `${Math.max(1, Math.round(v / 60000))} ${S.min}` : Math.round(v * 100) + S.percent
const GUTTER = 52 // for the value of the line across
/** The three charts; under a finger, at the point `now`, the figures are of that day or week, otherwise of the whole period. */
function drawStats(now = null) {
  const { points, total } = core.history(progress, today(), weeks), shown = points[now] ?? total
  for (const b of $('period').children) b.setAttribute('aria-pressed', (b.value === 'weeks') === weeks)
  $('when').textContent = datesOf(shown)
  for (const root of document.querySelectorAll('#charts svg')) root.previousElementSibling.lastChild.textContent = figure(root.dataset.name, shown[root.dataset.name]) // before measuring
  for (const root of document.querySelectorAll('#charts svg')) {
    const { name } = root.dataset, { at, mark, line } = core.chart(name, points), { width, height } = root.getBoundingClientRect()
    const step = (width - GUTTER) / points.length, x = (i) => GUTTER + (i + 0.5) * step, y = (v) => height - 6 - v * (height - 14)
    const text = Object.assign(svg('text', { x: 0, y: y(line) + 4 }), { textContent: figure(name, mark) })
    const known = at.flatMap((v, i) => (v === null ? [] : [{ x: x(i), y: y(v) }]))
    root.setAttribute('viewBox', `0 0 ${width} ${height}`)
    root.setAttribute('aria-label', `${S[name]}. ${points.filter((p) => p[name] !== null).map((p) => `${datesOf(p)}: ${figure(name, p[name])}`).join(', ')}`)
    root.replaceChildren(text, svg('path', { class: 'mark', d: `M${GUTTER} ${y(line)}H${width}` }))
    if (points[now]) root.prepend(svg('rect', { class: 'band', x: x(now) - step / 2, y: 0, width: step, height }))
    if (name === 'time') {
      const wide = Math.min(step * 0.6, 16)
      root.append(svg('path', { class: 'base', d: `M${GUTTER} ${y(0)}H${width}` }), ...known.map((p) => svg('path', { class: 'bar', d: `M${p.x} ${y(0)}V${Math.min(p.y, y(0) - 2)}`, 'stroke-width': wide })))
    } else root.append(svg('polyline', { points: known.map((p) => `${p.x},${p.y}`).join(' ') }), ...known.map((p) => svg('circle', { cx: p.x, cy: p.y, r: 3.5 })))
  }
}
$('charts').append(...['right', 'pace', 'time'].map((name) => {
  const box = el('div', '', 'chart'), title = el('p'), root = svg('svg', { role: 'img', 'data-name': name, 'data-testid': `chart-${name}` })
  title.append(el('span', S[name]), el('b', '', '', `figure-${name}`))
  box.append(title, root)
  root.onpointerdown = root.onpointermove = (e) => {
    if (e.type === 'pointerdown') root.setPointerCapture(e.pointerId)
    else if (!root.hasPointerCapture(e.pointerId)) return
    const r = root.getBoundingClientRect(), count = core.history(progress, today(), weeks).points.length
    drawStats(Math.min(count - 1, Math.max(0, Math.floor((e.clientX - r.left - GUTTER) / (r.width - GUTTER) * count))))
  }
  root.onlostpointercapture = () => drawStats()
  return box
}))
$('toStats').onclick = () => { show('stats'); fileSay('') }
for (const b of $('period').children) b.onclick = () => { weeks = b.value === 'weeks'; drawStats() }
addEventListener('resize', () => { if (!$('stats').hidden) drawStats() })

// ---------- weak places ----------
/** A question of `level` in words, as the history keeps it: 'ля♭ · первая октава', 'малая терция вверх от ре', 'чистая квинта вниз', '5 · мажор', '1 → 3 · мажор'. */
function spotName(id) {
  const [first, second] = id.split(' ')
  if (level.melody) return `${second.length > 1 ? second.replace('-', ' → ') : `${S.firstNote} ${second}`} · ${S.tones[first]}`
  if (level.mode !== 'hearing') return level.chord ? `${nameOf(id)} ${S.up(core.nameOf(core.tonic(first), names()))}` : level.tone ? nameOf(id) : `${nameOf(id)} · ${S.octaves[core.note(id).octave]}`
  if (level.part === 'compare') {
    const way = core.midi(core.note(second)) - core.midi(core.note(first))
    return way ? `${intervalName(Math.abs(way) - 1)} ${S.ways[way > 0 ? '+' : '-']}` : heardName(id)
  }
  if (level.part === 'intervals') return `${heardName(id)} ${S.ways[second[0]]}`
  if (level.part === 'chords') return heardName(id)
  return `${level.part === 'degrees' ? second : core.stepsOf(id).map((step) => core.ROMAN[step]).join(' – ')} · ${S.tones[core.toneOf(first)]}`
}
/** What stands for a question in the list: words or, of rhythm, its notes. */
function spotOf(id) {
  if (level.mode !== 'rhythm' && !/\//.test(id)) return el('span', spotName(id))
  const box = el('span', '', 'stave')
  ;(level.ink || level.tune ? drawInk : bars() ? drawBars : drawValues)(box, [id], true)
  const root = box.firstChild, width = root.getAttribute('viewBox').split(' ')[2]
  root.setAttribute('viewBox', `0 -25 ${width} 72`)
  root.setAttribute('preserveAspectRatio', 'xMinYMid')
  return box
}
/** The row of a weak place in `list`, a list on another screen: it opens the lesson, and `back` shows that screen again. `about` — two keys of STR for the line below. */
function spotRow({ level: l, id }, list, back, about) {
  level = l // the names and the drawings are those of the lesson
  const b = el('button', '', 'level spot', 'spot'), name = el('span')
  name.append(spotOf(id), el('small', about.map((key) => S[key]).join(' · ')))
  b.append(name)
  b.onclick = () => introFrom(l, list, back)
  return b
}
/** Works the list out anew: what has been mended is gone. */
function showSpots() {
  const list = core.weakPlaces(progress)
  $('spotList').replaceChildren(...list.flatMap((x, i) => {
    const { mode, part, name } = x.level, b = spotRow(x, $('spotList'), showSpots, [part, name])
    b.append(el('small', S.why[x.why]))
    return mode === list[i - 1]?.level.mode ? [b] : [el('h2', S[mode]), b]
  }))
  if (!list.length) $('spotList').append(el('p', S.noSpots))
  drawStarts($('spotStarts'), spotLessons, S.spotsRound, S.spotsGo, S.spotsEarGo)
  show('spots')
}
function openSpots() {
  showSpots()
  $('spotList').scrollTop = 0
}
$('toSpots').onclick = openSpots
for (const [id, ear] of [['spotsGo', false], ['spotsEar', true]]) $(id).onclick = () => {
  from = openSpots
  startDay(ear, askable(ear))
}
$('spotsBack').onclick = $('toStats').onclick

// ---------- the file with the progress ----------
/** Says how it went and redraws the charts: the line takes some of their height. */
function fileSay(text) {
  $('fileSay').textContent = text
  $('export').disabled = $('toSpots').disabled = !Object.keys(progress.notes).length
  if (!$('stats').hidden) drawStats()
}
$('export').onclick = () => {
  fileSay('')
  const file = new File([core.fileOf(progress)], `music-tool-${new Date(today() * 86400000).toISOString().slice(0, 10)}.json`, { type: 'application/json' })
  if (navigator.canShare?.({ files: [file] })) { // only the file: with a title iOS saves a second one, with the text
    navigator.share({ files: [file] }).catch((e) => { if (!/Abort|InvalidState/.test(e.name)) fileSay(S.unsent) }) // the sheet was closed or is open already
    return
  }
  const url = URL.createObjectURL(file) // a computer: a download
  Object.assign(el('a'), { href: url, download: file.name }).click()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
$('import').onclick = () => {
  fileSay('')
  $('file').value = '' // the same file may be chosen again
  $('file').click()
}
/** The merged progress is written first and shown after: whatever fails, the old one stays. */
$('file').onchange = async () => {
  try {
    const { error, progress: other } = core.readFile(await $('file').files[0].text())
    if (error) return fileSay(S[error])
    const merged = core.merge(progress, other)
    localStorage.setItem('progress', JSON.stringify(merged))
    progress = merged
    fileSay(S.imported)
  } catch { fileSay(S.unread) } // not downloaded from iCloud or no room on the phone
}

function intro(l) {
  level = l
  session(l.ear ? 'playback' : 'ambient')
  $('introTitle').textContent = S[l.name]
  $('tip').textContent = S[l.tip]
  $('goal').textContent = goalOf(l)
  $('check').hidden = !l.tap || delay() === null
  if (delay() !== null) $('check').textContent = S.delay(delay())
  $('byVoice').hidden = l.mode !== 'read'
  $('byVoice').setAttribute('aria-pressed', voice)
  $('relearn').hidden = !voiced() || !wordsOf()
  draw($('introStave'), l.intro, true)
  show('intro')
}

// ---------- a round ----------
function start() {
  hush()
  if (level.tap && delay() === null) return calibrate()
  if (voiced() && !wordsOf()) return learn()
  round = { answers: [], id: null, offs: [] }
  prepare()
  ask()
  if (voiced()) listenIn()
}
/** Prepares the screen for the questions of `level`. */
function prepare() {
  round.sign = undefined // the sign armed in another lesson of the day
  const write = level.mode === 'write', chosen = choosing()
  $('signs').hidden = !level.signs
  $('signs').classList.toggle('words', !write)
  $('noSign').hidden = write
  for (const b of $('signs').children) b.textContent = write ? { '-1': '♭', 0: '', 1: '♯' }[b.value] : S.signNames[b.value] // in reading ♯ next to ♯ would be matching pictures
  $('keys').hidden = write || level.tap
  for (const id of ['beats', 'redo', 'pad']) $(id).hidden = !level.tap
  $('ask').hidden = !write && !level.keys && !chosen
  $('finish').hidden = !write || !level.keys
  $('sounds').hidden = !level.ear
  for (const id of ['firstHalf', 'secondHalf']) $(id).hidden = level.tune !== 4
  $('hear').hidden = !voiced()
  $('toKeys').hidden = true
  $('play').classList.toggle('write', write)
  $('play').classList.toggle('tap', level.tap)
  $('ask').classList.toggle('longName', level.chord)
  $('keys').classList.toggle('rhythm', level.mode === 'rhythm' && !level.ink)
  $('keys').classList.toggle('column', level.part === 'compare' || choices() === S.turns)
  $('keys').classList.toggle('kinds', choices() === S.kinds)
  $('keys').classList.toggle('twelve', level.part === 'intervals' || !!level.ink)
  $('keys').classList.toggle('steps', level.part === 'progressions' || level.part === 'melody')
  $('keys').classList.toggle('melody', !!level.melody)
  $('keys').classList.toggle('tune', !!level.tune)
  $('keys').classList.toggle('groups', level.name === 'groups')
  const [reading, writing] = level.mode === 'hearing' ? [{ melody: S.writeMelody, tunes: S.writeMelody, compare: S.whichHigher, degrees: S.whichDegree, intervals: S.whichInterval, progressions: S.whichChords, chords: choices() === S.turns ? S.whichTurn : S.whichChord }[level.part]] : level.ink ? [S.writeRhythm] : chosen ? [{ longer: S.whichLonger, missing: S.whichMissing, missingSmall: S.whichMissing, missingDots: S.whichMissing, barLine: S.whereLine, meter: S.whichMeter, pulse: S.whichMeter, groups: S.whichGroups }[level.name] ?? (level.tap ? S.tapIt : S.howMany)] : level.keys ? [S.whichKey[level.tone], S.putSigns] : [S.which, level.scale ? S.putScale : level.chord ? S.putUp : S.put]
  $('stave').setAttribute('aria-label', write ? writing : reading)
  $('bar').max = round.day ? core.DAY.ms : level.round
  $('askName').textContent = ''
  $('askOctave').textContent = (level.keys || chosen) && !write ? reading : ''
  $('keys').replaceChildren(...(chosen ? choices() : names()).map((name, step) => {
    const b = el('button', name, 'key', `key-${step}`)
    if (level.name.startsWith('missing')) { // the buttons are notes
      const icon = svg('svg', { viewBox: '-12 -13 34 45' })
      icon.append(valueOf(core.valueAt(`n${name}`, 0)))
      b.replaceChildren(icon)
      b.setAttribute('aria-label', fillName(name))
    }
    if (core.INK.includes(name)) {
      const d = core.layoutInk('4/4 n1', [{ id: name, at: 0 }], 3), icon = svg('svg', { viewBox: name === core.TRIPLET ? '27 -24 55 57' : name[0] === 'r' ? '20 -3 38 47' : '20 -13 38 47' })
      if (name === 'r2') icon.append(svg('path', { class: 'stem', d: 'M26 20h22' })) // a half rest lies on a line
      icon.append(...d.values.map(valueOf), ...beamsOf(d))
      b.replaceChildren(icon)
      b.setAttribute('aria-label', signName(name))
    }
    if (level.part === 'intervals') b.setAttribute('aria-label', intervalName(step))
    b.disabled = level.melody ? !level.melody.steps.includes(name) : /degrees|intervals|chords|progressions/.test(level.part) && !level.pool.some((id) => core.isProgression(id) ? core.stepsOf(id).includes(step) : core.choice(id) === step) // seen, so that the others keep their places
    b.onclick = () => level.ink ? writeSign(name) : level.tune ? jot(core.INK.includes(name) ? name : step - core.LENGTHS.length) : level.part === 'progressions' || level.melody ? sayChord(step) : paired() ? tapPart({ step }) : answer(step)
    return b
  }))
  if (level.ink || level.melody || level.part === 'progressions') { // after the last one
    const b = el('button', '⌫', '', 'unput')
    b.setAttribute('aria-label', level.ink || level.tune ? S.unwrite : level.melody ? S.unsing : S.unput)
    b.onclick = () => {
      if (round.tried) return
      if (level.ink) round.ink.pop()
      else if (level.tune) round.taps.pop()
      else if (round.said.length > given()) round.said.pop()
      draw($('stave'), [round.id], false)
    }
    $('keys').append(b)
  }
  show('play')
}
$('go').onclick = start
$('again').onclick = start

// ---------- the practice of the day: series from different lessons ----------
const openLessons = (ear) => core.dayLessons(progress, delay() !== null, ear)
/** [B-3] The weak places a round can take now, and their lessons. */
const askable = (ear) => core.askable(progress, delay() !== null, ear)
const lessonsOf = (places) => [...new Set(places.map((x) => x.level))]
const spotLessons = (ear) => lessonsOf(askable(ear))
/** [B-5] What the round of weak places still has to ask; [W-7] of the mistakes repeated — only what is not corrected. */
const stillWeak = ({ was, ear, repeat }) => (repeat ? core.uncorrected(was, round.answers) : core.stillWeak(progress, was, round.answers, delay() !== null, ear))
/** The lessons to choose from; of weak places — those that still have something to ask. */
const lessonsNow = (day) => (day.was ? lessonsOf(stillWeak(day)) : day.lessons)
/** `ear`: with the lessons by ear; `was`: the places a round of weak places begins with, null in the practice of the day; `repeat`: they are the mistakes of such a practice. The way of sounding is one for the whole practice: changing it needs a new context, and iOS starts one only on a tap. */
function startDay(ear, was, repeat = false) {
  session(ear ? 'playback' : 'ambient')
  round = { answers: [], id: null, offs: [], day: { ear, was, repeat, lessons: openLessons(ear), done: [], spent: 0, series: 0 } }
  if (sound || ear) audio() // on a tap: the metronome or a question by ear may start later, without one
  series()
}
/** Questions from the next lesson. */
function series() {
  const { day } = round
  if (day.ear) hush() // the question just answered may be still sounding
  level = core.dayNext(progress, lessonsNow(day), day.done, Date.now(), Math.random())
  day.done.push(level.id)
  day.series = 0
  prepare()
  ask()
}
/** The next question, the next lesson or the result. */
function onwardDay(ms) {
  const { day } = round, lessons = lessonsNow(day)
  day.spent += ms
  day.series += ms
  ;(day.spent >= core.DAY.ms || !lessons.length ? doneDay : day.series >= core.DAY.series || !lessons.includes(level) ? series : ask)()
}
function doneDay() {
  const r = core.daySummary(round.answers), { ear, was, repeat } = round.day, back = from, before = progress.notes, tapping = () => delay() !== null
  const left = !was ? core.mistakes(round.answers) : repeat ? core.uncorrected(was, round.answers) : core.unmended(progress, was, round.answers) // [U-58, U-59, U-60]
  const next = () => (was && !repeat ? core.again : core.remaining)(progress, left, before, tapping(), ear) // [B-7, W-7]
  const redo = el('button', S.repeat, '', 'repeat')
  redo.ariaLabel = S.repeatAll
  redo.onclick = () => startDay(ear, next(), true)
  const result = () => { // [U-57] shown again after a lesson, which may have mended the last weak place
    from = back
    const none = !next().length, over = !!was && none
    redo.hidden = none
    $('dayAgain').hidden = over
    $('dayHome').classList.toggle('main', over)
    show('dayDone')
  }
  if (ear) hush()
  $('dayTitle').textContent = repeat ? S.mistakes : was ? S.spots : S.day
  $('mended').hidden = !was
  if (was) $('mended').textContent = (repeat ? S.corrected : S.mended)(was.length - left.length, was.length)
  $('dayHome').textContent = was && !repeat ? S.toList : S.home
  $('dayAgain').onclick = () => startDay(ear, was && next(), repeat)
  $('dayScore').textContent = `${r.hits}/${r.of}`
  $('dayLessons').replaceChildren(...r.lessons.map(({ id, hits, of }) => {
    const l = core.levelOf(id), b = el('button', '', 'level', `day-${id}`), name = el('span', S[l.name])
    name.append(el('small', `${S[l.mode]} · ${S[l.part]}`))
    b.append(el('b', hits === of ? '✓' : ''), name, el('small', `${hits}/${of}`))
    b.onclick = () => introFrom(l, $('dayLessons'), result) // it is kept nowhere else, only on its screen
    return b
  }))
  const title = el('h2', was ? S.left : S.mistakes), head = el('div', '', 'head')
  head.append(title, redo)
  if (left.length) $('dayLessons').prepend(was ? title : head, ...left.map((x) => {
    const b = spotRow(x, $('dayLessons'), result, [x.level.mode, x.level.part])
    if (x.times > 1) b.append(el('small', `×${x.times}`))
    return b
  }), el('h2', S.lessons))
  round = null
  result()
  $('dayLessons').scrollTop = 0
}
$('day').onclick = () => startDay(false, null)
$('dayEar').onclick = () => startDay(true, null)
/** After a locked screen the context is gone: any tap makes a new one, or the next question by ear could come without a tap and stay silent. */
$('play').onclick = () => { if (round?.day?.ear && !ctx) audio() }

function ask() {
  const { day } = round, now = Date.now(), weightOf = day && (day.was ? core.aimed(progress, level, stillWeak(day)) : (id) => core.urgency(progress, level, id, now))
  round.id = level.melody ? core.compose(progress, level, round.id, Math.random, weightOf) : core.pick(progress, level, round.id, Math.random(), weightOf)
  Object.assign(round, { since: performance.now(), tried: false, wait: false, put: null, said: level.melody ? [] : [0], ink: [], taps: [], mine: null })
  offerMine()
  if (level.melody) $('askOctave').textContent = `${S.writeMelody} · ${keyName(round.id).replace(' ', '\u00a0')}`
  $('count').textContent = day ? S[level.part] : `${round.answers.length + 1}/${level.round}`
  $('bar').value = day ? day.spent : round.answers.length
  for (const b of document.querySelectorAll('.key, #signs button')) b.classList.remove('right', 'wrong')
  if (signing()) {
    Object.assign(round, { put: [], bad: [] })
    $('askName').textContent = nameOf(round.id)
    arm(round.sign ?? 1)
    drawSigns(false)
    return
  }
  arm(0)
  if (paired()) choose({})
  if (voiced() && !round.byKeys) {
    hideKeys(true)
    $('hear').textContent = hint()
  }
  if (level.mode === 'write') {
    Object.assign(round, level.given ? { notes: core.rowOf(level, round.id), at: 1 } : { notes: [round.id], at: 0 }, { missed: false })
    $('askName').textContent = nameOf(round.id)
    if (level.given) nameRow(1)
    else $('askOctave').textContent = S.octaves[core.note(round.id).octave]
    drawBoard(null, '')
  } else draw($('stave'), [round.id], false)
  if (level.ear) listen(round.id)
  if (level.tap) attempt()
}
$('listen').onclick = () => listen(round.id)
$('mine').onclick = () => listen(round.mine)
$('mineFirst').onclick = () => listen(round.mine, false, 0)
$('mineSecond').onclick = () => listen(round.mine, false, 1)
/** [U-52] After a mistake in a dictation the user's own version may be heard next to the right one: before the answer it would turn writing into matching. Four bars are
 *  heard by two, there is no room for more buttons. */
function offerMine() {
  const on = !!round.mine, four = level.tune === 4
  $('mine').hidden = !on || four
  for (const id of ['mineFirst', 'mineSecond']) $(id).hidden = !on || !four
  $('listen').hidden = on && four
}
$('firstHalf').onclick = () => listen(round.id, false, 0)
$('secondHalf').onclick = () => listen(round.id, false, 1)
/** Is a key signature being put? Then one sign, ♯ or ♭, is always armed and all the signs put are of this kind. */
const signing = () => level.keys && level.mode === 'write'
/** Marks the sign, ♭, ♯ or none. In writing it is for the next note, a second tap takes it off. */
function arm(sign) {
  round.sign = sign
  for (const b of $('signs').children) b.setAttribute('aria-pressed', +b.value === sign)
}
for (const b of $('signs').children) b.onclick = () => {
  if (paired()) return tapPart({ alter: +b.value })
  if (!signing()) return arm(round.sign === +b.value ? 0 : +b.value)
  if (round.wait) return
  arm(+b.value)
  drawSigns(false)
}
/** The names of the first `n` notes, put so far: the stave has room only for the last ones. A chord: 'вверх от ре: фа♯ ля'. */
function nameRow(n) {
  const [first, ...rest] = round.notes.slice(0, n).map((id) => core.nameOf(core.note(id), names()))
  $('askOctave').textContent = [level.chord ? S.up(first) + (rest.length ? ':' : '') : first, ...rest].join(' ')
}
const save = () => localStorage.setItem('progress', JSON.stringify(progress))
/** Only the first try is remembered. */
function record(ok, ms = performance.now() - round.since) {
  round.answers.push({ level: level.id, id: round.id, ok, ms, missed: core.missed(level, round.id, ok, round.said, round.ink) })
  progress = core.remember(progress, level, round.id, ok, ms, Date.now(), round.said, round.ink)
  save()
  round.tried = true
  if (ok || !level.ink && !level.melody) return
  round.mine = core.asWritten(round.id, level.tune ? core.jotted(round.taps) : level.ink ? round : { ink: core.signsOf(core.rhythmOf(round.id)), steps: round.said })
  offerMine()
}
/** The question is over, with its correction: it goes into the chart, then the next note or the result. */
function onward() {
  const spent = Math.min(performance.now() - round.since, level.ink || level.melody ? 2 * level.ms : core.DAY.longest) // a dictation takes longer than any other question
  progress = core.tally(progress, today(), round.answers.at(-1), spent)
  save()
  if (round.day) onwardDay(spent)
  else if (round.answers.length < level.round) ask()
  else done()
}
/** The answer is right: goes on in a moment. */
function advance(pause = 300) {
  round.wait = true
  const mine = round
  setTimeout(() => { if (round === mine) onward() }, pause)
}
/** Is the answer in reading a note and a sign, 'no sign' too? Then nothing is judged until both are chosen, in any order: a note alone would tell what is missing. */
const paired = () => level.mode === 'read' && level.signs
/** Marks what is chosen so far: { step, alter }. */
function choose(chosen) {
  round.chosen = chosen
  ;[...$('keys').children].forEach((b, step) => b.setAttribute('aria-pressed', step === chosen.step))
  arm(chosen.alter)
}
function tapPart(part) {
  if (round.wait) return
  choose({ ...round.chosen, ...part })
  const { step, alter } = round.chosen
  if (step === undefined || alter === undefined) return
  choose({})
  answer(step, alter)
}
/** Reading, rhythm and hearing: the first answer counts. After a mistake the right one is shown and has to be given to go on. */
function answer(step, alter = 0, ms = undefined) {
  if (round.wait) return
  const buttons = choosing() ? choices() : undefined, n = core.target(round.id, buttons), ok = core.check(round.id, step, alter, buttons)
  const keysOf = (s, a) => [$('keys').children[s], ...(paired() ? [$('signs').querySelector(`[value="${a}"]`)] : [])], right = keysOf(n.step, n.alter)
  if (!round.tried) {
    record(ok, ms)
    if (level.mode === 'read' && !mic) play(round.id) // a long note of rhythm would run into the next question
    if (bars()) drawBars($('stave'), [round.id], true)
    if (level.mode === 'hearing') drawHeard($('stave'), [round.id], true)
    for (const b of keysOf(step, alter)) if (!right.includes(b)) b.classList.add('wrong')
    if (!ok && mic) $('hear').textContent = S.saidWrong(core.nameOf({ step, alter }, names()), core.nameOf(n, names())) // the buttons are not seen
  } else if (!ok) return
  for (const b of right) b.classList.add('right')
  if (ok && mic) $('hear').textContent = `✓ ${core.nameOf(n, names())}`
  if (ok) advance(level.mode === 'hearing' ? 700 : 300) // a silence, or the next question would run into this one
}

/** A progression or a melody: nothing is told until every chord or note is chosen. After a mistake the right ones are chosen instead of the wrong ones, from the first. */
function sayChord(step) {
  if (round.wait) return
  const { id, said } = round, steps = core.stepsOf(id)
  if (round.tried) {
    const at = core.wrongAt(id, said)
    if (step !== steps[at]) return
    said[at] = step
  } else {
    said.push(step)
    if (said.length === steps.length) record(core.wrongAt(id, said) < 0)
  }
  const at = core.wrongAt(id, said)
  if (level.melody) draw($('stave'), [id], false)
  else drawHeard($('stave'), [id], round.tried)
  ;[...$('keys').children].forEach((b, i) => b.classList.toggle('right', round.tried && i === steps[at]))
  if (at < 0) advance(700)
}
/** A dictation: nothing is told until the bars are full. After a mistake the right signs are put instead of the wrong ones, from the first. */
function writeSign(sign) {
  if (round.wait) return
  const { id } = round
  if (round.tried) {
    if (sign !== core.nextSign(id, round.ink).id) return
    round.ink = core.mend(id, round.ink)
  } else {
    round.ink = core.writeOn(round.ink, sign)
    if (core.written(round.ink) === core.written(core.signsOf(id))) record(!core.nextSign(id, round.ink))
  }
  draw($('stave'), [id], false)
  if (round.tried && !core.nextSign(id, round.ink)) advance(700)
}

/** A melody with its rhythm: a sign adds a note, a degree goes to the first note without one, in any order. Nothing is told until the bars are full and every note has
 *  a degree. After a mistake first the right signs are put instead of the wrong ones, then the right degrees. */
function jot(tap) {
  if (round.wait) return
  const { id } = round
  if (round.tried) {
    if (tap !== core.nextTap(id, round)) return
    if (typeof tap === 'string') round.ink = core.mend(core.rhythmOf(id), round.ink)
    else round.said[core.wrongAt(id, round.said)] = tap
  } else {
    round.taps.push(tap)
    const mine = core.jotted(round.taps)
    if (core.isFull(id, mine)) {
      Object.assign(round, { ink: mine.ink, said: core.matched(id, mine) })
      record(core.nextTap(id, round) === undefined)
      const steps = core.stepsOf(id)
      $('askOctave').textContent = S.judged(!core.nextSign(core.rhythmOf(id), mine.ink), round.said.every((step, i) => step === undefined || step === steps[i]))
    }
  }
  draw($('stave'), [id], false)
  if (round.tried && core.nextTap(id, round) === undefined) advance(700)
}

// ---------- writing: the finger leads the note, letting go puts it ----------
let drag = null // { finger, place }
const dragged = () => core.idAt(drag.place, level.clef, round.sign)
function lead(e) {
  const at = new DOMPoint(e.clientX, e.clientY).matrixTransform($('stave').firstChild.getScreenCTM().inverse())
  drag.place = core.placeAt(at.y, drag.place)
  if (signing()) drawSigns(false)
  else drawBoard(dragged(), 'drag')
}
/** After a mistake the right note is shown, its sign is armed, and it has to be put to go on. A scale or a chord is
 *  answered by its first mistake or by its last note. */
function put(id) {
  const want = round.notes[round.at], ok = id === want, last = round.at === round.notes.length - 1
  if (!round.missed) play(want)
  if (!round.tried && (!ok || last)) record(ok)
  if (!ok) {
    Object.assign(round, { missed: true, put: id })
    drawBoard(id, 'wrong')
    arm(core.note(want).alter)
  } else if (last) {
    drawBoard(id, 'right')
    if (level.given) nameRow(round.notes.length)
    advance()
  } else {
    Object.assign(round, { at: round.at + 1, missed: false, put: null })
    nameRow(round.at)
    arm(0)
    drawBoard(null, '')
  }
}
/** The finger is gone: the note is put, or — away from the stave — everything is as before the touch. */
function release(putting) {
  const id = dragged(), { place } = drag
  drag = null
  if (signing()) {
    if (putting) round.put.push(place)
    drawSigns(false)
  } else if (putting) put(id)
  else drawBoard(round.put, 'wrong')
}
$('stave').onpointerdown = (e) => {
  if (level.mode !== 'write' || round.wait || drag || round.put?.length === core.SLOTS) return
  $('stave').setPointerCapture(e.pointerId)
  drag = { finger: e.pointerId }
  lead(e)
}
$('stave').onpointermove = (e) => { if (drag?.finger === e.pointerId) lead(e) }
$('stave').onpointercancel = (e) => { if (drag?.finger === e.pointerId) release(false) }
$('stave').onpointerup = (e) => {
  if (drag?.finger !== e.pointerId) return
  const r = $('stave').getBoundingClientRect()
  release(e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)
}

// ---------- a key signature: signs are put one by one, then «Done» — how many of them is a part of the answer ----------
$('undo').onclick = () => {
  if (round.wait || drag) return
  round.put.pop()
  drawSigns(false)
}
$('ready').onclick = () => {
  if (round.wait || drag) return
  const ids = signsPut(), { ok, kept } = core.checkSigns(round.id, level.clef, ids)
  if (!round.tried) {
    record(ok)
    play(round.id)
  }
  if (ok) advance()
  else {
    round.bad = ids
    round.put.length = kept
    arm(core.note(core.signature(round.id, level.clef)[0]).alter)
  }
  drawSigns(ok)
}

function done() {
  hush()
  if (mic) session('ambient')
  const r = core.summary(level, round.answers), lean = core.leanOf(round.offs)
  progress = core.finish(progress, level, r)
  save()
  round = null
  $('verdict').textContent = r.passed ? S.passed : S.almost
  $('score').textContent = scoreOf(level, r)
  $('doneGoal').textContent = goalOf(level)
  $('lean').textContent = lean ? S.lean(lean) : ''
  $('fix').hidden = Math.abs(lean) < core.STRAY
  $('weak').hidden = !r.weak.length
  if (r.weak.length) draw($('weakStave'), r.weak, true)
  const next = core.nextLevel(progress, level.mode, level.ear, level.ink || level.melody ? level.part : undefined)
  $('next').hidden = !r.passed || !next
  $('next').onclick = () => intro(next)
  $('again').classList.toggle('main', $('next').hidden)
  $('toHome').textContent = from === home ? S.home : S.toList
  show('done')
}

leave()
navigator.serviceWorker.register('sw.js').catch(() => {}) // the network broke off or the page is closing: the next start registers it again
