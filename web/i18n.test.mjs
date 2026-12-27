// Copyright 2026 TM-59
// node --test web/i18n.test.mjs : the numbers and button names on the how-to-play page are the ones of the game.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { HELP, ICONS, REFUSALS_JA, WORDS } from './i18n.mjs'
import { CAPACITY, createSession, DAYS, MARKET, REFUSALS, STARTING_COINS } from './rules.mjs'

const all = (lang) => JSON.stringify(HELP[lang])
const says = (what, en, ja) => {
  assert.ok(all('en').includes(en), `en: ${what}: ${en}`)
  assert.ok(all('ja').includes(ja), `ja: ${what}: ${ja}`)
}

test('both languages have the same words and the same rows, and one picture per step', () => {
  assert.deepEqual(Object.keys(WORDS.ja), Object.keys(WORDS.en))
  assert.deepEqual(Object.keys(REFUSALS_JA).sort(), Object.values(REFUSALS).sort())
  for (const id of Object.keys(HELP.en)) assert.equal(HELP.ja[id].length, HELP.en[id].length, id)
  assert.equal(ICONS.length, HELP.en.loop.length)
  assert.doesNotMatch(all('en'), /[぀-ヿ一-鿿]/)
})

test('the first two days go as the page says', () => {
  const s = createSession()
  s.buy('grain', 6)
  const paid = STARTING_COINS - s.state().coins
  says('buy', `until it says 6, and press \\"Buy\\". That costs ${paid} coins`, `6 個にして「買う」を押す。${paid} 枚かかる`)
  s.advance()
  says('price', `from ${MARKET[0].grain} to ${MARKET[1].grain} coins`, `${MARKET[0].grain} 枚から ${MARKET[1].grain} 枚に`)
  s.sell('grain', 6)
  const { coins } = s.state()
  says('sell', `You now have ${coins} coins, ${coins - STARTING_COINS} more`, `お金は ${coins} 枚。最初より ${coins - STARTING_COINS} 枚`)
})

test('days, coins, slots and the last prices', () => {
  const last = MARKET[DAYS - 1]
  says('days', `Finish day ${DAYS}`, `${DAYS} 日目が終わるまで`)
  says('coins', `You start with ${STARTING_COINS} coins`, `最初の持ち金は ${STARTING_COINS} 枚`)
  says('slots', `The hold has ${CAPACITY} slots`, `全部で ${CAPACITY} 個まで`)
  says('the end', `${last.grain} for grain, ${last.salt} for salt`, `小麦は ${last.grain} 枚、塩は ${last.salt} 枚`)
})

test('a trade that cannot be paid changes nothing', () => {
  const s = createSession()
  const before = s.state()
  assert.throws(() => s.buy('salt', 5))
  assert.throws(() => s.sell('salt', 1))
  assert.deepEqual(s.state(), before)
})

test('the buttons have the names on the screen', () => {
  for (const id of ['buy', 'sell', 'settle']) says(id, `\\"${WORDS.en[id]}\\"`, `「${WORDS.ja[id]}」`)
  says('day 2', `\\"${WORDS.en.next(2)}\\"`, `「${WORDS.ja.next(2)}」`)
  says('language', `\\"${WORDS.en.help}\\"`, `「${WORDS.ja.other}」`)
})
