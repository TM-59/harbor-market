// Copyright 2026 TM-59
// The words of the browser version in English and Japanese. web/i18n.test.mjs compares the numbers with web/rules.mjs.

const GOODS = { grain: '小麦', salt: '塩' }
/** The refusals of web/rules.mjs (word for word those of the Python domain) and their Japanese. */
export const REFUSALS_JA = {
  'the session is settled': 'もう清算した',
  'grain or salt is required': '小麦か塩を選ぶ',
  'a quantity is a positive whole number': '数は 1 以上',
  'not enough coins': 'お金が足りない',
  'not enough cargo space': '船倉の空きが足りない',
  'not enough cargo of that good': 'その荷を、その数だけ持っていない',
}
const signed = (n) => `${n >= 0 ? '+' : ''}${n}`

export const WORDS = {
  en: {
    help: 'Help',
    records: 'Records',
    other: '日本語',
    lead: 'Trade grain and salt for six market days. You start with 20 coins and eight cargo slots. Buy low, sell high; after day six anything left is sold at day-six prices. The prices below are the same every session.',
    'coins-name': 'coins',
    'grain-name': 'grain',
    'salt-name': 'salt',
    'day-head': 'Day',
    'grain-head': 'Grain',
    'salt-head': 'Salt',
    buy: 'Buy',
    sell: 'Sell',
    again: 'Start a new session',
    less: 'One fewer',
    more: 'One more',
    good: (g, price) => `${g} (${price} each)`,
    next: (day) => `Go to day ${day}`,
    settle: 'Sell everything and settle',
    refused: (why) => `Not done: ${why}.`,
    settled: (coins, gain) => `Settled with ${coins} coins (${signed(gain)}).`,
    day: (d, days, space, cap) => `Day ${d} of ${days} · ${space} of ${cap} slots free`,
  },
  ja: {
    help: '遊び方',
    records: '記録',
    other: 'English',
    lead: '小麦と塩を 6 日間で売り買いする。持ち金は 20 枚、船倉は 8 個分。安い日に買い、高い日に売る。6 日目の後に残った荷は、6 日目の値で売れる。下の値段は毎回同じ。',
    'coins-name': '枚のお金',
    'grain-name': '小麦',
    'salt-name': '塩',
    'day-head': '日',
    'grain-head': '小麦',
    'salt-head': '塩',
    buy: '買う',
    sell: '売る',
    again: '最初からやり直す',
    less: '1 つ減らす',
    more: '1 つ増やす',
    good: (g, price) => `${GOODS[g]} (1 個 ${price} 枚)`,
    next: (day) => `${day} 日目へ進む`,
    settle: '全部売って清算する',
    refused: (why) => `できない: ${REFUSALS_JA[why] ?? why}。`,
    settled: (coins, gain) => `清算した。お金は ${coins} 枚 (${signed(gain)})。`,
    day: (d, days, space, cap) => `${d} 日目 / ${days} · 空き ${space} / ${cap}`,
  },
}

/** The text of the how-to-play page (web/help.js draws it). */
export const HELP = {
  en: {
    goal: ['Finish day 6 with as many coins as you can.', 'You start with 20 coins. The number in brackets at the end is your profit.'],
    first: [
      'Day 1: pick grain, press + until it says 6, and press "Buy". That costs 18 coins.',
      'Press "Go to day 2". Grain went up from 3 to 4 coins.',
      'Press "Sell". You now have 26 coins, 6 more than at the start.',
    ],
    loop: [
      'Compare today\'s row with the days below it',
      'Buy the good that will cost more later',
      'Go on to the day with the high price',
      'Sell, and buy again for the next rise',
    ],
    controls: [
      ['Choose a good', 'Click grain or salt', 'Tap grain or salt'],
      ['Change the quantity', 'Click − or +', 'Tap − or +'],
      ['Trade', 'Click "Buy" or "Sell"', 'Tap "Buy" or "Sell"'],
      ['Next day', 'Click "Go to day …"', 'Tap "Go to day …"'],
      ['Change the language', 'Button to the right of "Help"', 'Button to the right of "Help"'],
    ],
    lose: [
      'You cannot go broke: a trade you cannot pay for is refused and changes nothing.',
      'Days never go back. Sell on the high day before you move on.',
      'Prices are the same every session. Play again and use what you learned.',
      'After day 6 the rest is sold at that day\'s prices: 6 for grain, 5 for salt.',
    ],
    unique: [
      ['Cargo slots', 'The hold has 8 slots. Grain and salt take 1 each, so choose which one to carry.'],
      ['Today\'s row', 'The lit row of the table is today. You trade at its prices.'],
      ['"Sell everything and settle"', 'The last button on day 6. It sells your cargo and ends the session.'],
      ['Profit', 'Coins at the end minus the 20 you started with.'],
    ],
  },
  ja: {
    goal: ['6 日目が終わるまでに、お金をできるだけ増やす。', '最初の持ち金は 20 枚。最後にかっこの中に出る数が、もうけ。'],
    first: [
      '1 日目: 小麦を選び、+ で 6 個にして「買う」を押す。18 枚かかる。',
      '「2 日目へ進む」を押す。小麦が 3 枚から 4 枚に上がる。',
      '「売る」を押す。お金は 26 枚。最初より 6 枚増えた。',
    ],
    loop: ['今日の行と、その下の日の値段を比べる', '後で高くなる荷を買う', '高い日まで進む', '売って、次に上がる荷を買う'],
    controls: [
      ['荷を選ぶ', '小麦か塩をクリック', '小麦か塩を押す'],
      ['数を変える', '− と + をクリック', '− と + を押す'],
      ['売り買い', '「買う」「売る」をクリック', '「買う」「売る」を押す'],
      ['次の日へ', '「… 日目へ進む」をクリック', '「… 日目へ進む」を押す'],
      ['言語を替える', '上の「English」', '上の「English」'],
    ],
    lose: [
      '破産は無い。払えない取引は断られ、何も変わらない。',
      '日は戻せない。高い日のうちに売ってから進む。',
      '値段は毎回同じ。覚えた事を使って、もう一度遊べる。',
      '6 日目の後に残った荷は、その日の値で売れる。小麦は 6 枚、塩は 5 枚。',
    ],
    unique: [
      ['船倉の空き', '荷は全部で 8 個まで。小麦も塩も 1 個分なので、どちらを積むかを選ぶ。'],
      ['今日の行', '表の中で明るい行が今日。この値段で売り買いする。'],
      ['「全部売って清算する」', '6 日目の最後のボタン。残りの荷を売って終わる。'],
      ['もうけ', '最後のお金から、最初の 20 枚を引いた数。'],
    ],
  },
}

const INK = '#eaf4f4'
const LINE = '#6f8b91'
const GOOD = '#3fb6a8'
const COIN = '#f0c04a'
const rows = (today) =>
  [0, 1, 2, 3].map((i) => `<rect x="8" y="${4 + i * 8}" width="48" height="6" rx="1.5" fill="${i === today ? GOOD : '#21434a'}"/>`).join('')
const sack = (x, y) => `<path d="M${x - 5} ${y}h10l2 11h-14zM${x - 3} ${y}l3-4 3 4" fill="${GOOD}" stroke="${INK}" stroke-width="1"/>`
const coins = (x, y, n) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x}" cy="${y - i * 4}" rx="7" ry="3" fill="${COIN}" stroke="#7a5b10"/>`).join('')
const go = (x, y) => `<path d="M${x} ${y}h10m-4-4 4 4-4 4" fill="none" stroke="${INK}" stroke-width="2"/>`

/** One picture per step of the round. */
export const ICONS = [
  `${rows(0)}<path d="M60 8v22m-3-4 3 4 3-4" fill="none" stroke="${INK}" stroke-width="2"/>`,
  `${coins(14, 28, 2)}${go(26, 22)}${sack(50, 18)}`,
  `<path d="M6 34 20 28 34 30 54 8" fill="none" stroke="${LINE}" stroke-width="2.5"/><circle cx="54" cy="8" r="4" fill="${COIN}"/><circle cx="20" cy="28" r="3" fill="${GOOD}"/>`,
  `${sack(14, 18)}${go(26, 22)}${coins(50, 32, 5)}`,
]

/** Text for the Records page (web/records.mjs). Locked hints never contain item titles or descriptions. */
export const RECORDS_TEXT = {
  en: {
    title: 'Records',
    close: 'Close',
    newLabel: 'NEW',
    lockedAria: (hint) => `Locked: ${hint}`,
    shelves: {
      trades: 'Cargo and Trades',
      timing: 'Market Timing',
      profits: 'Settlements',
    },
    items: {
      'trade.grain': { name: 'Grain Trader', desc: 'Sold grain at the harbor.', hint: 'Sell at least 1 sack of grain' },
      'trade.salt': { name: 'Salt Trader', desc: 'Sold salt at the harbor.', hint: 'Sell at least 1 sack of salt' },
      'trade.full_hold': { name: 'Full Cargo Hold', desc: 'Filled all 8 cargo slots at once.', hint: 'Bring free cargo space down to 0' },
      'trade.mixed': { name: 'Mixed Manifest', desc: 'Carried grain and salt together.', hint: 'Hold both goods in the ship at once' },
      'time.grain_low': { name: 'Harvest Bargain', desc: 'Bought grain at 2 coins per unit.', hint: 'Buy grain on its cheapest day (2 coins)' },
      'time.salt_peak': { name: 'White Gold', desc: 'Sold salt at 7 coins per unit.', hint: 'Sell salt on its peak day (7 coins)' },
      'time.grain_peak': { name: 'Top Market Grain', desc: 'Sold grain at 6 coins per unit.', hint: 'Sell grain on its peak day (6 coins)' },
      'profit.first': { name: 'Voyage Settled', desc: 'Finished a week with positive profit.', hint: 'Settle after day 6 with over 20 coins' },
      'profit.fifty': { name: 'Prosperous Week', desc: 'Settled with 60 coins or more.', hint: 'Reach at least 60 coins at settlement' },
      'profit.century': { name: 'Master Merchant', desc: 'Settled with 100 coins or more.', hint: 'Reach at least 100 coins at settlement' },
    },
  },
  ja: {
    title: '記録',
    close: '閉じる',
    newLabel: '新',
    lockedAria: (hint) => `まだ: ${hint}`,
    shelves: {
      trades: '取引と積み荷',
      timing: '相場の読み',
      profits: '清算の節目',
    },
    items: {
      'trade.grain': { name: '小麦の取引', desc: '港で小麦を売却した。', hint: '小麦を 1 個以上売る' },
      'trade.salt': { name: '塩の取引', desc: '港で塩を売却した。', hint: '塩を 1 個以上売る' },
      'trade.full_hold': { name: '満船の積み荷', desc: '船倉の 8 枠をすべて埋めた。', hint: '船倉の空きを 0 にする' },
      'trade.mixed': { name: '混載の航海', desc: '小麦と塩を同時に積んだ。', hint: '2 種類の荷を同時に持つ' },
      'time.grain_low': { name: '底値の小麦', desc: '最安の 2 枚で小麦を仕入れた。', hint: '1 個 2 枚の日に小麦を買う' },
      'time.salt_peak': { name: '高値の塩', desc: '最高の 7 枚で塩を売り抜けた。', hint: '1 個 7 枚の日に塩を売る' },
      'time.grain_peak': { name: '高値の小麦', desc: '最高の 6 枚で小麦を売り抜けた。', hint: '1 個 6 枚の日に小麦を売る' },
      'profit.first': { name: '初清算', desc: '利益を出して 6 日間を終えた。', hint: '20 枚より多く残して清算を終える' },
      'profit.fifty': { name: '繁盛の 1 週間', desc: '60 枚以上で清算を終えた。', hint: '清算時に 60 枚以上にする' },
      'profit.century': { name: '港の大商人', desc: '100 枚以上で清算を終えた。', hint: '清算時に 100 枚以上にする' },
    },
  },
}
