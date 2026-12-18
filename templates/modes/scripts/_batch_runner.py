"""Run one or more mode generator scripts in parallel: export schemas and build PPTXs."""

from __future__ import annotations

import argparse
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent
SCHEMAS_DIR = SCRIPTS_DIR.parent / "schemas"


def run_one(script_path: Path) -> tuple[str, int, str]:
    stem = script_path.stem.replace("mode_", "")
    schema_out = SCHEMAS_DIR / f"{stem}.schema.json"
    p1 = subprocess.run(
        [sys.executable, str(script_path), "--dump-schema", str(schema_out)],
        capture_output=True,
        text=True,
    )
    if p1.returncode != 0:
        return script_path.name, p1.returncode, p1.stderr + p1.stdout
    p2 = subprocess.run(
        [sys.executable, str(script_path)],
        capture_output=True,
        text=True,
    )
    return script_path.name, p2.returncode, (p2.stdout + p2.stderr).strip()


def main() -> None:
    parser = argparse.ArgumentParser(description="Build mode templates in parallel.")
    parser.add_argument("patterns", nargs="+", help="Glob patterns or mode prefixes, e.g. mode_02* mode_03*")
    parser.add_argument("--workers", type=int, default=3)
    args = parser.parse_args()

    targets: list[Path] = []
    for pat in args.patterns:
        for p in sorted(SCRIPTS_DIR.glob(pat)):
            if p.is_file() and p.name.startswith("mode_") and p not in targets:
                targets.append(p)

    if not targets:
        raise FileNotFoundError(f"No matching mode scripts found for {args.patterns}")

    failed = []
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = {pool.submit(run_one, p): p for p in targets}
        for fut in as_completed(futs):
            name, code, out = fut.result()
            print(f"=== {name} (exit={code}) ===")
            print(out)
            if code != 0:
                failed.append(name)

    if failed:
        raise SystemExit(f"Failed modes: {failed}")


if __name__ == "__main__":
    main()
