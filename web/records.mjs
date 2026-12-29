// Copyright 2026 TM-59
// Records catalog, independent storage, and DOM overlay for the static browser version.
// Locked entries expose only "???" and a hint; real titles and descriptions are never placed in locked view models.
import { RECORDS_TEXT, WORDS } from './i18n.mjs'
import { STARTING_COINS } from './rules.mjs'

export const RECORDS_KEY = 'harbor-market.collection.v1'
export const RECORDS_VERSION = 1

export const SHELVES = [
  { id: 'trades', items: ['trade.grain', 'trade.salt', 'trade.full_hold', 'trade.mixed'] },
  { id: 'timing', items: ['time.grain_low', 'time.salt_peak', 'time.grain_peak'] },
  { id: 'profits', items: ['profit.first', 'profit.fifty', 'profit.century'] },
]

export const ALL_IDS = SHELVES.flatMap((s) => s.items)

export function calcPercent(got, total) {
  if (total <= 0 || got <= 0) return 0
  if (got >= total) return 100
  return Math.min(99, Math.floor((got * 100) / total))
}

export function emptyRecords() {
  return { v: RECORDS_VERSION, unlocked: [], seen: [] }
}

export function parseRecords(raw) {
  if (typeof raw !== 'string' || !raw) return emptyRecords()
  try {
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return emptyRecords()
    const clean = (arr) => {
      if (!Array.isArray(arr)) return []
      const out = []
      for (const x of arr) {
        if (typeof x === 'string' && x && !out.includes(x)) out.push(x)
      }
      return out
    }
    return { v: RECORDS_VERSION, unlocked: clean(parsed.unlocked), seen: clean(parsed.seen) }
  } catch {
    return emptyRecords()
  }
}

export function encodeRecords(rec) {
  return JSON.stringify({ v: RECORDS_VERSION, unlocked: rec.unlocked, seen: rec.seen })
}

export function unlockId(rec, id) {
  if (!id || rec.unlocked.includes(id)) return false
  rec.unlocked.push(id)
  return true
}

export function countsOf(rec) {
  let got = 0
  for (const id of ALL_IDS) {
    if (rec.unlocked.includes(id)) got += 1
  }
  return { got, total: ALL_IDS.length }
}

export function percentOf(rec) {
  const { got, total } = countsOf(rec)
  return calcPercent(got, total)
}

export function hasNew(rec) {
  return ALL_IDS.some((id) => rec.unlocked.includes(id) && !rec.seen.includes(id))
}

export function markViewed(rec) {
  let changed = false
  for (const id of rec.unlocked) {
    if (!rec.seen.includes(id)) {
      rec.seen.push(id)
      changed = true
    }
  }
  return changed
}

/** Observes one completed market action (buy, sell, or advance/settle). */
export function observeAction(rec, action, good, before, after) {
  if (!before || !after) return false
  let changed = false
  if (action === 'buy') {
    if (good === 'grain' && before.quotes.grain === 2) changed = unlockId(rec, 'time.grain_low') || changed
    if (after.space === 0) changed = unlockId(rec, 'trade.full_hold') || changed
    if (after.grain >= 1 && after.salt >= 1) changed = unlockId(rec, 'trade.mixed') || changed
  } else if (action === 'sell') {
    if (good === 'grain') {
      changed = unlockId(rec, 'trade.grain') || changed
      if (before.quotes.grain === 6) changed = unlockId(rec, 'time.grain_peak') || changed
    } else if (good === 'salt') {
      changed = unlockId(rec, 'trade.salt') || changed
      if (before.quotes.salt === 7) changed = unlockId(rec, 'time.salt_peak') || changed
    }
  } else if (action === 'advance' && after.settled) {
    if (before.grain > 0) {
      changed = unlockId(rec, 'trade.grain') || changed
      if (before.quotes.grain === 6) changed = unlockId(rec, 'time.grain_peak') || changed
    }
    if (before.salt > 0) changed = unlockId(rec, 'trade.salt') || changed
    if (after.coins > STARTING_COINS) changed = unlockId(rec, 'profit.first') || changed
    if (after.coins >= 60) changed = unlockId(rec, 'profit.fifty') || changed
    if (after.coins >= 100) changed = unlockId(rec, 'profit.century') || changed
  }
  return changed
}

export function buttonLabel(rec, lang) {
  const w = WORDS[lang] ?? WORDS.en
  return `${w.records} ${percentOf(rec)}%`
}

/** Builds a redacted view model for the overlay. Locked entries never include real names or descriptions. */
export function buildRecordsView(rec, lang) {
  const code = lang in RECORDS_TEXT ? lang : 'en'
  const text = RECORDS_TEXT[code]
  const { got, total } = countsOf(rec)
  const pct = calcPercent(got, total)
  const shelves = SHELVES.map((sh) => {
    let shGot = 0
    const items = sh.items.map((id) => {
      const unlocked = rec.unlocked.includes(id)
      const isNew = unlocked && !rec.seen.includes(id)
      const meta = text.items[id]
      if (unlocked) {
        shGot += 1
        return {
          id,
          shelf: sh.id,
          unlocked: true,
          isNew,
          title: meta.name,
          text: meta.desc,
          aria: `${meta.name}: ${meta.desc}`,
        }
      }
      return {
        id,
        shelf: sh.id,
        unlocked: false,
        isNew: false,
        title: '???',
        text: meta.hint,
        aria: text.lockedAria(meta.hint),
      }
    })
    return {
      id: sh.id,
      title: text.shelves[sh.id],
      got: shGot,
      total: sh.items.length,
      pct: calcPercent(shGot, sh.items.length),
      items,
    }
  })
  return {
    lang: code,
    title: text.title,
    close: text.close,
    newLabel: text.newLabel,
    got,
    total,
    pct,
    shelves,
  }
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function iconSvg(shelf, unlocked) {
  const fg = unlocked ? '#eaf4f4' : '#0d1517'
  const acc = unlocked ? '#3fb6a8' : '#0d1517'
  const coin = unlocked ? '#f0c04a' : '#0d1517'
  let body = ''
  if (shelf === 'trades') {
    body =
      `<path d="M12 16h16l3 14H9z" fill="${acc}" stroke="${fg}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M15 16l5-6 5 6" fill="none" stroke="${coin}" stroke-width="2.2" stroke-linejoin="round"/>`
  } else if (shelf === 'timing') {
    body =
      `<path d="M8 29l8-7 6 3 10-14" fill="none" stroke="${acc}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<circle cx="32" cy="11" r="3.5" fill="${coin}"/>`
  } else {
    body =
      `<ellipse cx="20" cy="27" rx="9" ry="4" fill="${coin}" stroke="${fg}" stroke-width="1.6"/>` +
      `<ellipse cx="20" cy="21" rx="9" ry="4" fill="${coin}" stroke="${fg}" stroke-width="1.6"/>` +
      `<ellipse cx="20" cy="15" rx="9" ry="4" fill="${coin}" stroke="${fg}" stroke-width="1.6"/>`
  }
  const lock = unlocked
    ? ''
    : '<rect x="26" y="25" width="10" height="9" rx="2" fill="#0d1517" stroke="#d8ecec" stroke-width="1.5"/>' +
      '<path d="M28.5 25v-2.5a2.5 2.5 0 0 1 5 0V25" fill="none" stroke="#d8ecec" stroke-width="1.5"/>'
  return `<svg class="hmrec-svg" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">${body}${lock}</svg>`
}

export function loadStoredRecords() {
  try {
    return parseRecords(localStorage.getItem(RECORDS_KEY))
  } catch {
    return emptyRecords()
  }
}

export function saveStoredRecords(rec) {
  try {
    localStorage.setItem(RECORDS_KEY, encodeRecords(rec))
  } catch {
    // Storage may be unavailable; keep playing.
  }
}

/** Mounts the modal overlay and returns open / close / isOpen controls. */
export function mountRecords({ getRecords, getLang, onViewed }) {
  let overlay = null
  let openFlag = false

  function ensureOverlay() {
    if (overlay) return overlay
    const st = document.createElement('style')
    st.id = 'hmrec-style'
    st.textContent =
      '#hm-records{position:fixed;inset:0;z-index:9000;background:rgba(13,21,23,.97);color:#eaf4f4;overflow:auto;' +
      'font:16px/1.5 system-ui,-apple-system,sans-serif;padding:16px;box-sizing:border-box;touch-action:pan-y}' +
      '#hm-records[hidden]{display:none}' +
      '.hmrec-inner{max-width:860px;margin:0 auto;padding-bottom:28px}' +
      '.hmrec-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px}' +
      '.hmrec-h{margin:0;font-size:22px;color:#3fb6a8}' +
      '.hmrec-close{font:inherit;font-size:16px;font-weight:700;min-height:48px;min-width:96px;padding:8px 18px;' +
      'border-radius:10px;border:2px solid #3fb6a8;background:#3fb6a8;color:#06201c;cursor:pointer}' +
      '.hmrec-summary{border:1px solid #2c4248;border-radius:12px;padding:12px 14px;background:#16252a;margin-bottom:16px}' +
      '.hmrec-summary-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}' +
      '.hmrec-pct{font-size:26px;font-weight:700;color:#3fb6a8}' +
      '.hmrec-count{font-size:16px;color:#a3b9bc}' +
      '.hmrec-meter{height:10px;border-radius:999px;background:#21434a;overflow:hidden}' +
      '.hmrec-fill{display:block;height:100%;background:#3fb6a8}' +
      '.hmrec-shelf{margin-top:20px}' +
      '.hmrec-shelf-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px}' +
      '.hmrec-shelf-head h3{margin:0;font-size:18px;color:#eaf4f4}' +
      '.hmrec-shelf-stat{font-size:15px;color:#a3b9bc}' +
      '.hmrec-grid{list-style:none;margin:12px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}' +
      '.hmrec-card{display:flex;align-items:flex-start;gap:12px;border:1px solid #2c4248;border-radius:12px;padding:12px;background:#16252a}' +
      '.hmrec-card.locked{border-style:dashed;border-color:#426068;background:#111d21}' +
      '.hmrec-icon{flex:0 0 48px;width:48px;height:48px;border-radius:12px;display:grid;place-items:center;' +
      'background:#21434a;border:1px solid #3fb6a8}' +
      '.hmrec-icon.locked{background:#789094;border:2px solid #b4c8cb}' +
      '.hmrec-svg{display:block;width:40px;height:40px}' +
      '.hmrec-body{min-width:0;flex:1}' +
      '.hmrec-title-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px}' +
      '.hmrec-title{font-size:16px;font-weight:700;color:#eaf4f4}' +
      '.hmrec-new{font-size:14px;font-weight:700;background:#f0c04a;color:#0d1517;border-radius:6px;padding:0 6px}' +
      '.hmrec-text{margin:4px 0 0;font-size:14px;color:#c2d6d8}'
    document.head.appendChild(st)

    overlay = document.createElement('div')
    overlay.id = 'hm-records'
    overlay.setAttribute('role', 'dialog')
    overlay.setAttribute('aria-modal', 'true')
    overlay.hidden = true
    overlay.addEventListener('click', (e) => {
      if (e.target && e.target.closest && e.target.closest('.hmrec-close')) close()
    })
    document.body.appendChild(overlay)
    window.addEventListener('keydown', (e) => {
      if (openFlag && e.key === 'Escape') {
        e.preventDefault()
        close()
      }
    })
    return overlay
  }

  function renderView(view) {
    let html =
      `<div class="hmrec-inner">` +
      `<div class="hmrec-bar"><h2 class="hmrec-h">${esc(view.title)}</h2>` +
      `<button type="button" class="hmrec-close">${esc(view.close)}</button></div>` +
      `<div class="hmrec-summary"><div class="hmrec-summary-row">` +
      `<span class="hmrec-pct">${view.pct}%</span>` +
      `<span class="hmrec-count">${view.got} / ${view.total}</span></div>` +
      `<div class="hmrec-meter" role="progressbar" aria-valuenow="${view.pct}" aria-valuemin="0" aria-valuemax="100">` +
      `<span class="hmrec-fill" style="width:${view.pct}%"></span></div></div>`
    for (const sh of view.shelves) {
      html +=
        `<section class="hmrec-shelf" data-shelf="${esc(sh.id)}">` +
        `<div class="hmrec-shelf-head"><h3>${esc(sh.title)}</h3>` +
        `<span class="hmrec-shelf-stat">${sh.got} / ${sh.total} · ${sh.pct}%</span></div>` +
        `<div class="hmrec-meter" aria-hidden="true"><span class="hmrec-fill" style="width:${sh.pct}%"></span></div>` +
        `<ul class="hmrec-grid">`
      for (const card of sh.items) {
        const lk = card.unlocked ? '' : ' locked'
        html +=
          `<li class="hmrec-card${lk}" data-record-id="${esc(card.id)}" aria-label="${esc(card.aria)}">` +
          `<div class="hmrec-icon${lk}">${iconSvg(card.shelf, card.unlocked)}</div>` +
          `<div class="hmrec-body"><div class="hmrec-title-row"><span class="hmrec-title">${esc(card.title)}</span>` +
          (card.isNew ? `<span class="hmrec-new">${esc(view.newLabel)}</span>` : '') +
          `</div><p class="hmrec-text">${esc(card.text)}</p></div></li>`
      }
      html += `</ul></section>`
    }
    html += `</div>`
    return html
  }

  function open() {
    const rec = getRecords()
    const view = buildRecordsView(rec, getLang())
    const el = ensureOverlay()
    el.lang = view.lang
    el.setAttribute('aria-label', view.title)
    el.innerHTML = renderView(view)
    el.hidden = false
    openFlag = true
    if (markViewed(rec) && onViewed) onViewed()
  }

  function close() {
    if (!openFlag) return
    if (overlay) overlay.hidden = true
    openFlag = false
  }

  return { open, close, isOpen: () => openFlag }
}
