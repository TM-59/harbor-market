// Copyright 2026 TM-59
// node --test web/records.test.mjs : verifies records catalog, percentage rules, non-leakage, reachability, and storage.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { RECORDS_TEXT } from './i18n.mjs'
import {
  ALL_IDS,
  buildRecordsView,
  buttonLabel,
  emptyRecords,
  encodeRecords,
  observeAction,
  parseRecords,
  percentOf,
  unlockId,
} from './records.mjs'
import { createSession } from './rules.mjs'

test('catalog IDs are unique and every item has EN and JA text', () => {
  assert.equal(new Set(ALL_IDS).size, ALL_IDS.length)
  assert.equal(ALL_IDS.length, 10)
  for (const lang of ['en', 'ja']) {
    for (const id of ALL_IDS) {
      const item = RECORDS_TEXT[lang].items[id]
      assert.ok(item && item.name && item.desc && item.hint, `${lang}: ${id}`)
    }
  }
})

test('percent is 0% fresh, at most 99% with one left, and 100% when complete', () => {
  const rec = emptyRecords()
  assert.equal(percentOf(rec), 0)
  assert.equal(buttonLabel(rec, 'en'), 'Records 0%')
  assert.equal(buttonLabel(rec, 'ja'), `${RECORDS_TEXT.ja.title} 0%`)
  for (const id of ALL_IDS.slice(0, -1)) unlockId(rec, id)
  assert.ok(percentOf(rec) > 0 && percentOf(rec) <= 99)
  unlockId(rec, ALL_IDS[ALL_IDS.length - 1])
  assert.equal(percentOf(rec), 100)
})

test('locked view never leaks real titles or descriptions in EN or JA', () => {
  const rec = emptyRecords()
  for (const lang of ['en', 'ja']) {
    const view = buildRecordsView(rec, lang)
    assert.equal(view.pct, 0)
    const serialized = JSON.stringify(view)
    for (const id of ALL_IDS) {
      const { name, desc } = RECORDS_TEXT[lang].items[id]
      assert.ok(!serialized.includes(name), `${lang}: leaked name for ${id}: ${name}`)
      assert.ok(!serialized.includes(desc), `${lang}: leaked desc for ${id}: ${desc}`)
    }
  }
})

test('real trading sessions reach 100% of the records catalog', () => {
  const rec = emptyRecords()
  const run = (s, action, good, qty) => {
    const before = s.state()
    if (action === 'buy') s.buy(good, qty)
    else if (action === 'sell') s.sell(good, qty)
    else s.advance()
    observeAction(rec, action, good, before, s.state())
  }

  // Optimal 106-coin run hits grain_low, salt_peak, grain_peak, full_hold, all profit tiers
  const s1 = createSession()
  run(s1, 'buy', 'grain', 6) // day 1: 2 coins, 6 grain
  run(s1, 'advance') // day 2
  run(s1, 'sell', 'grain', 6) // 26 coins
  run(s1, 'advance') // day 3: grain=2
  run(s1, 'buy', 'grain', 8) // 10 coins, 8 grain (full_hold, grain_low)
  run(s1, 'advance') // day 4: grain=5, salt=3
  run(s1, 'sell', 'grain', 8) // 50 coins
  run(s1, 'buy', 'salt', 8) // 26 coins, 8 salt
  run(s1, 'advance') // day 5: salt=7, grain=3
  run(s1, 'sell', 'salt', 8) // 82 coins (salt_peak)
  run(s1, 'buy', 'grain', 8) // 58 coins, 8 grain
  run(s1, 'advance') // day 6: grain=6
  run(s1, 'advance') // settles at 106 coins (grain_peak, profit tiers)

  // Mixed cargo session
  const s2 = createSession()
  run(s2, 'buy', 'grain', 1)
  run(s2, 'buy', 'salt', 1)

  assert.equal(percentOf(rec), 100, `missing: ${ALL_IDS.filter((id) => !rec.unlocked.includes(id))}`)
})

test('unknown IDs are preserved and malformed JSON is handled safely', () => {
  const rec = parseRecords('{"v":1,"unlocked":["future.cargo"],"seen":[]}')
  assert.equal(percentOf(rec), 0)
  unlockId(rec, 'trade.grain')
  const round = parseRecords(encodeRecords(rec))
  assert.ok(round.unlocked.includes('future.cargo'))
  assert.ok(round.unlocked.includes('trade.grain'))

  const broken = parseRecords('{bad json')
  assert.equal(percentOf(broken), 0)
})
