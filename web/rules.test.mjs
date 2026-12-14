// Copyright 2026 TM-59
// node --test web/rules.test.mjs : the browser rules agree with the Python domain (web/vectors.json).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createSession, MARKET } from './rules.mjs'

const vectors = JSON.parse(readFileSync(new URL('./vectors.json', import.meta.url), 'utf8'))

test('the market table is the one the Python domain uses', () => {
  assert.deepEqual(vectors.market, MARKET)
})

test('every step of 60 fixed scripts gives the Python state or the Python refusal', () => {
  let steps = 0
  for (const [n, run] of vectors.runs.entries()) {
    const session = createSession()
    run.steps.forEach((step, i) => {
      let got
      try {
        if (step[0] === 'advance') session.advance()
        else session[step[0]](step[1], step[2])
        const { day, coins, grain, salt, settled } = session.state()
        got = { coins, day, grain, salt, settled }
      } catch (e) {
        got = { error: e.message }
      }
      assert.deepEqual(got, run.results[i], `script ${n} step ${i} ${step.join(' ')}`)
      steps++
    })
  }
  assert.equal(steps, 60 * 14)
})

test('buying salt on day 3 and selling it on day 5 profits; day six settles the cargo', () => {
  const s = createSession()
  s.advance()
  s.advance()
  s.buy('salt', 3) // 3 x 6 = 18 coins
  assert.equal(s.state().coins, 2)
  s.advance()
  s.advance()
  s.sell('salt', 3) // 3 x 7 = 21
  assert.equal(s.state().coins, 23)
  s.buy('grain', 7) // 7 x 3 = 21
  s.advance()
  s.advance() // day six: 7 grain x 6 = 42
  assert.deepEqual(
    { coins: s.state().coins, settled: s.state().settled, grain: s.state().grain },
    { coins: 44, settled: true, grain: 0 },
  )
  assert.throws(() => s.advance(), /settled/)
})
