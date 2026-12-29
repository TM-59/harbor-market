# Records Page (`web/records.mjs`)

## Shelves and Catalog (10 items)

| Shelf | Count | Entries |
|---|---:|---|
| Cargo and Trades (`trades`) | 4 | Grain Trader, Salt Trader, Full Cargo Hold (8/8 slots), Mixed Manifest (grain + salt together) |
| Market Timing (`timing`) | 3 | Harvest Bargain (buy grain at 2), White Gold (sell salt at 7), Top Market Grain (sell grain at 6) |
| Settlements (`profits`) | 3 | Voyage Settled (> 20 coins), Prosperous Week (>= 60 coins), Master Merchant (>= 100 coins) |

## Storage and Completion Rules

- Storage key: `localStorage['harbor-market.collection.v1']` (independent from `harbor-market-lang`).
- Percentage: `0%` when empty, `100%` when all 10 items are unlocked, and `Math.min(99, Math.floor(got * 100 / total))` while any item remains locked.
- Resilience: Unknown IDs are preserved across saves; malformed JSON falls back cleanly to an empty record.

## Locked Redaction and Rendering

- `buildRecordsView` places only `"???"` and a non-spoiler hint on locked cards; real titles and descriptions are omitted from locked view models.
- All icons and lock symbols are drawn with geometric inline SVG (no emoji).
- The overlay opens from the header Records button and closes with the Close button or `Escape`.

## Verification

```bash
make web
node --test web/rules.test.mjs web/i18n.test.mjs web/records.test.mjs
```
