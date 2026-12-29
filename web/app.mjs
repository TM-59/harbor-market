// Copyright 2026 TM-59
// The screen of the static browser version: pick a good and a quantity, buy or sell, then go on to the next day.
import { HELP, ICONS, WORDS } from './i18n.mjs'
import {
  buttonLabel,
  hasNew,
  loadStoredRecords,
  mountRecords,
  observeAction,
  percentOf,
  saveStoredRecords,
} from './records.mjs'
import { CAPACITY, createSession, DAYS, GOODS, MARKET, STARTING_COINS } from './rules.mjs'

const $ = (id) => document.getElementById(id)
let session = createSession()
let good = 'grain'
let qty = 1
let error = ''
const records = loadStoredRecords()

// The language: the last choice, else the browser's. Storage can be blocked, then the choice lasts for this visit.
const KEY = 'harbor-market-lang'
let lang = navigator.language.startsWith('ja') ? 'ja' : 'en'
try {
  lang = localStorage.getItem(KEY) ?? lang
} catch {
  // Blocked storage: keep the browser's language
}
if (!(lang in WORDS)) lang = 'en'
const setLang = (code) => {
  lang = code
  try {
    localStorage.setItem(KEY, code)
  } catch {
    // Blocked storage: the choice still holds until the page closes
  }
  render()
}
$('lang').addEventListener('click', () => setLang(lang === 'ja' ? 'en' : 'ja'))

const pick = GOODS.map((g) => {
  const b = document.createElement('button')
  b.type = 'button'
  b.dataset.good = g
  b.addEventListener('click', () => {
    good = g
    error = ''
    render()
  })
  $('pick').append(b)
  return b
})
const act = (fn, action = null, item = null) => {
  const before = session.state()
  try {
    fn()
    error = ''
    if (action && observeAction(records, action, item, before, session.state())) {
      saveStoredRecords(records)
    }
  } catch (e) {
    error = e.message // the quantity and good stay, so the player can correct them
  }
  render()
}
$('less').addEventListener('click', () => {
  qty = Math.max(1, qty - 1)
  render()
})
$('more').addEventListener('click', () => {
  qty = Math.min(CAPACITY, qty + 1)
  render()
})
$('buy').addEventListener('click', () => act(() => session.buy(good, qty), 'buy', good))
$('sell').addEventListener('click', () => act(() => session.sell(good, qty), 'sell', good))
$('next').addEventListener('click', () => act(() => session.advance(), 'advance', null))
$('again').addEventListener('click', () => {
  session = createSession()
  error = ''
  render()
})

function render() {
  const w = WORDS[lang]
  document.documentElement.lang = lang
  document.documentElement.dataset.recordsPct = String(percentOf(records))
  $('lang').textContent = w.other
  for (const [id, text] of Object.entries(w))
    if (typeof text === 'string' && $(id) && id !== 'less' && id !== 'more' && id !== 'records') $(id).textContent = text
  $('records').textContent = buttonLabel(records, lang)
  $('records').classList.toggle('has-new', hasNew(records))
  for (const id of ['less', 'more']) $(id).setAttribute('aria-label', w[id])
  const s = session.state()
  $('coins').textContent = String(s.coins)
  $('grain').textContent = String(s.grain)
  $('salt').textContent = String(s.salt)
  $('market').innerHTML = MARKET.map(
    (m, i) => `<tr class="${!s.settled && i + 1 === s.day ? 'today' : ''}"><td>${i + 1}</td><td>${m.grain}</td><td>${m.salt}</td></tr>`,
  ).join('')
  for (const b of pick) {
    b.setAttribute('aria-pressed', String(b.dataset.good === good))
    b.textContent = w.good(b.dataset.good, s.quotes[b.dataset.good])
  }
  $('qty').textContent = String(qty)
  for (const id of ['less', 'more', 'buy', 'sell', 'next']) $(id).disabled = s.settled
  for (const b of pick) b.disabled = s.settled
  $('next').textContent = s.day < DAYS ? w.next(s.day + 1) : w.settle
  $('error').textContent = error && w.refused(error)
  $('status').textContent = s.settled ? w.settled(s.coins, s.coins - STARTING_COINS) : w.day(s.day, DAYS, s.space, CAPACITY)
}

const recordsModal = mountRecords({
  getRecords: () => records,
  getLang: () => lang,
  onViewed: () => {
    saveStoredRecords(records)
    render()
  },
})
$('records').addEventListener('click', () => recordsModal.open())

// The how-to-play page (help.js, a shared file copied unchanged). Nothing moves by itself in this game, so
// there is no clock to stop: help.js keeps the keys away from the page while it is open.
const help = window.TmHelp.mount({
  text: HELP,
  icons: ICONS,
  lang: () => lang,
  setLang,
  button: () => $('help'),
  pause: () => {},
  place: () => [session.state(), good, qty],
  clock: () => session.state().day,
  play: () => {},
})
$('help').addEventListener('click', help.open)

// Hook for the automated touch check (a headless browser taps the screen): the goal is a settled
// session; hint() is the centre of the next-day button (or New session at the end), in CSS px.
const centre = (el) => {
  el.scrollIntoView({ block: 'center' })
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}
window.__tmGate = {
  goal: () => session.state().settled,
  hint: () => centre(session.state().settled ? $('again') : $('next')),
}
render()
