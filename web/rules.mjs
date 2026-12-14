// Copyright 2026 TM-59
// The rules of src/harbor_market/domain/model.py, for the static browser version (no server).
// web/rules.test.mjs replays the fixed scripts of web/vectors.json, which the Python domain writes
// (scripts/web_vectors.py) and tests/test_web_vectors.py keeps in step.
export const STARTING_COINS = 20
export const CAPACITY = 8
export const GOODS = ['grain', 'salt']

/** The six market days, the same for every session: price per unit of each good. */
export const MARKET = [
  { grain: 3, salt: 5 },
  { grain: 4, salt: 4 },
  { grain: 2, salt: 6 },
  { grain: 5, salt: 3 },
  { grain: 3, salt: 7 },
  { grain: 6, salt: 5 },
]
export const DAYS = MARKET.length

// The refusals of the Python domain, word for word
export const REFUSALS = {
  settled: 'the session is settled',
  good: 'grain or salt is required',
  quantity: 'a quantity is a positive whole number',
  coins: 'not enough coins',
  space: 'not enough cargo space',
  cargo: 'not enough cargo of that good',
}

/** A trading session: the day, coins, cargo and whether it is settled. Invalid trades change nothing. */
export function createSession() {
  const s = { day: 1, coins: STARTING_COINS, grain: 0, salt: 0, settled: false }
  const check = (good, quantity) => {
    if (s.settled) throw new Error(REFUSALS.settled)
    if (!GOODS.includes(good)) throw new Error(REFUSALS.good)
    if (!Number.isInteger(quantity) || quantity < 1) throw new Error(REFUSALS.quantity)
    return MARKET[s.day - 1][good]
  }
  return {
    state: () => ({ ...s, quotes: { ...MARKET[s.day - 1] }, space: CAPACITY - s.grain - s.salt }),
    buy(good, quantity) {
      const price = check(good, quantity)
      if (price * quantity > s.coins) throw new Error(REFUSALS.coins)
      if (s.grain + s.salt + quantity > CAPACITY) throw new Error(REFUSALS.space)
      s.coins -= price * quantity
      s[good] += quantity
    },
    sell(good, quantity) {
      const price = check(good, quantity)
      if (quantity > s[good]) throw new Error(REFUSALS.cargo)
      s.coins += price * quantity
      s[good] -= quantity
    },
    /** Go to the next day; from day six, sell what is left at day-six prices and settle. */
    advance() {
      if (s.settled) throw new Error(REFUSALS.settled)
      if (s.day < DAYS) {
        s.day++
        return
      }
      const q = MARKET[DAYS - 1]
      s.coins += s.grain * q.grain + s.salt * q.salt
      s.grain = 0
      s.salt = 0
      s.settled = true
    },
  }
}
