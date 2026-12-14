# Copyright 2026 TM-59
"""Write web/vectors.json: the market table and Python results of fixed trading scripts.

The static browser version (web/rules.mjs) re-implements the session in JavaScript.
`node --test web/rules.test.mjs` replays the same scripts and compares every step, and
tests/test_web_vectors.py checks that the file still matches the Python domain.
"""

import json
import sys
from pathlib import Path

from harbor_market.domain import MARKET, Good, InvalidTradeError, SessionClosedError, TradingSession

OUT = Path(__file__).resolve().parent.parent / "web" / "vectors.json"
SCRIPTS = 60
STEPS = 14
ACTIONS = ("buy", "sell", "advance")
BUY_BELOW = 3  # of 11: buy, then sell, then advance (so most scripts reach settlement)
SELL_BELOW = 6


def script(n: int) -> list[list[object]]:
    """Return the n-th fixed script: a deterministic mix of buys, sells and day advances."""
    steps: list[list[object]] = []
    for i in range(STEPS):
        mix = (n * 7 + i * 13 + n * i) % 11
        action = ACTIONS[0] if mix < BUY_BELOW else ACTIONS[1] if mix < SELL_BELOW else ACTIONS[2]
        good = Good.GRAIN.value if (n + i) % 2 == 0 else Good.SALT.value
        quantity = (n * 3 + i * 5) % 10  # 0 and 9 exercise the refusals
        steps.append([action] if action == "advance" else [action, good, quantity])
    return steps


def replay(steps: list[list[object]]) -> list[dict[str, object]]:
    """Run one script on a fresh session; after each step record the state or the refusal."""
    session = TradingSession("vectors")
    results: list[dict[str, object]] = []
    for step in steps:
        try:
            if step[0] == "advance":
                session.advance()
            else:
                trade = session.buy if step[0] == "buy" else session.sell
                trade(Good(step[1]), int(str(step[2])))
        except (InvalidTradeError, SessionClosedError) as error:
            results.append({"error": str(error)})
            continue
        results.append(
            {
                "day": session.day,
                "coins": session.coins.amount,
                "grain": session.cargo.grain,
                "salt": session.cargo.salt,
                "settled": session.settled,
            }
        )
    return results


def render() -> str:
    """Return the file content: the market table and every script with its results."""
    market = [{good.value: day[good].price for good in Good} for day in MARKET]
    runs = [{"steps": script(n), "results": replay(script(n))} for n in range(SCRIPTS)]
    return (
        json.dumps({"market": market, "runs": runs}, separators=(",", ":"), sort_keys=True) + "\n"
    )


if __name__ == "__main__":
    OUT.write_text(render(), encoding="utf-8")
    sys.stdout.write(f"wrote {OUT.name}: {SCRIPTS} scripts x {STEPS} steps\n")
