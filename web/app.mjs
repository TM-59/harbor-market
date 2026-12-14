// Copyright 2026 TM-59
// The screen of the static browser version: pick a good and a quantity, buy or sell, then go on to the next day.
import { CAPACITY, createSession, DAYS, GOODS, MARKET, STARTING_COINS } from './rules.mjs'

const $ = (id) => document.getElementById(id)
let session = createSession()
let good = 'grain'
let qty = 1
let error = ''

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
const act = (fn) => {
  try {
    fn()
    error = ''
  } catch (e) {
    error = `Not done: ${e.message}.` // the quantity and good stay, so the player can correct them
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
$('buy').addEventListener('click', () => act(() => session.buy(good, qty)))
$('sell').addEventListener('click', () => act(() => session.sell(good, qty)))
$('next').addEventListener('click', () => act(() => session.advance()))
$('again').addEventListener('click', () => {
  session = createSession()
  error = ''
  render()
})

function render() {
  const s = session.state()
  $('coins').textContent = String(s.coins)
  $('grain').textContent = String(s.grain)
  $('salt').textContent = String(s.salt)
  $('market').innerHTML = MARKET.map(
    (m, i) => `<tr class="${!s.settled && i + 1 === s.day ? 'today' : ''}"><td>${i + 1}</td><td>${m.grain}</td><td>${m.salt}</td></tr>`,
  ).join('')
  for (const b of pick) {
    b.setAttribute('aria-pressed', String(b.dataset.good === good))
    b.textContent = `${b.dataset.good} (${s.quotes[b.dataset.good]} each)`
  }
  $('qty').textContent = String(qty)
  for (const id of ['less', 'more', 'buy', 'sell', 'next']) $(id).disabled = s.settled
  for (const b of pick) b.disabled = s.settled
  $('next').textContent = s.day < DAYS ? `Go to day ${s.day + 1}` : 'Sell everything and settle'
  $('error').textContent = error
  const gain = s.coins - STARTING_COINS
  $('status').textContent = s.settled
    ? `Settled with ${s.coins} coins (${gain >= 0 ? '+' : ''}${gain}).`
    : `Day ${s.day} of ${DAYS} · ${s.space} of ${CAPACITY} slots free`
}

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
