# Copyright 2026 TM-59
"""web/vectors.json, which the browser rules are checked against, still matches the domain."""

import importlib.util
import json
from pathlib import Path
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from types import ModuleType

ROOT = Path(__file__).resolve().parent.parent
SCRIPT = ROOT / "scripts" / "web_vectors.py"
DAYS = 6


def load_script() -> ModuleType:
    """Load scripts/web_vectors.py as a module (scripts/ is not a package)."""
    spec = importlib.util.spec_from_file_location("web_vectors", SCRIPT)
    assert spec is not None
    assert spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_saved_vectors_match_the_python_domain() -> None:
    """Regenerating the vectors gives the saved file byte for byte."""
    assert (ROOT / "web" / "vectors.json").read_text(encoding="utf-8") == load_script().render()


def test_scripts_reach_settlement_and_refusals() -> None:
    """The six-day table is there; most scripts settle and refusals are exercised too."""
    data = json.loads((ROOT / "web" / "vectors.json").read_text(encoding="utf-8"))
    assert len(data["market"]) == DAYS
    results = [r for run in data["runs"] for r in run["results"]]
    assert any(r.get("settled") for r in results)
    assert any("error" in r for r in results)
