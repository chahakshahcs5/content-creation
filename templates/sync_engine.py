"""Sync the canonical engine (templates/engine) into apps/api/studio_engine.

The FastAPI app deploys from apps/api, so it needs the engine inside its own
root. templates/engine is the single source of truth: edit there, then run
`python templates/sync_engine.py` to regenerate the API copy.
"""

from __future__ import annotations

import shutil
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
SRC = REPO_ROOT / "templates" / "engine"
DST = REPO_ROOT / "apps" / "api" / "studio_engine"


def sync() -> None:
    if DST.exists():
        shutil.rmtree(DST)
    shutil.copytree(SRC, DST, ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
    print(f"Synced {SRC} -> {DST}")


if __name__ == "__main__":
    sync()
