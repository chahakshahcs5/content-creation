"""Upload a PNG or PPTX to Supabase Storage and publish/draft via the live Vercel web app."""

import argparse
import json
import mimetypes
import os
import sys
import time
from pathlib import Path

import requests
from dotenv import dotenv_values
from supabase import create_client


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Upload PNG or PPTX via the live Vercel content-creation app.")
    parser.add_argument("--file", required=True, help="Path to local .png, .jpg, or .pptx file")
    parser.add_argument("--caption", required=True, help="Post caption body (hashtags will be appended automatically)")
    parser.add_argument("--hashtags", required=True, help="Comma-separated hashtags (max 5 recommended, without #)")
    parser.add_argument(
        "--sources",
        action="append",
        default=[],
        help="Data sources/references (repeat flag or separate with ; or |)",
    )
    parser.add_argument("--alt-text", default="", help="Accessibility & search alt text")
    parser.add_argument("--action", choices=["publish", "process", "draft"], default="publish")
    parser.add_argument(
        "--web-base",
        default=os.getenv("WEB_BASE_URL", ""),
        help="Deployed Next.js web URL (or set WEB_BASE_URL / NEXT_PUBLIC_APP_URL in apps/next/.env)",
    )
    parser.add_argument(
        "--share-url",
        default=os.getenv("VERCEL_SHARE_URL", ""),
        help="Optional Vercel share link (?_vercel_share=...) if Deployment Protection is enabled",
    )
    parser.add_argument(
        "--repo-root",
        default=str(Path(__file__).resolve().parents[4]),
        help="Path to content-creation repository root",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    file_path = Path(args.file).resolve()
    if not file_path.is_file():
        raise FileNotFoundError(f"File not found: {file_path}")

    tags = [t.strip().lstrip("#") for t in args.hashtags.split(",") if t.strip()]
    if len(tags) > 5:
        print(f"[WARN] {len(tags)} hashtags provided; <= 5 hashtags is recommended for Instagram reliability.", file=sys.stderr)

    sources = []
    for raw_src in args.sources:
        for part in raw_src.replace("|", "\n").replace(";", "\n").splitlines():
            clean = " ".join(part.split()).strip()
            if clean and clean not in sources:
                sources.append(clean)

    repo_root = Path(args.repo_root).resolve()
    env_next = dotenv_values(repo_root / "apps" / "next" / ".env")
    sb_url = os.getenv("NEXT_PUBLIC_SUPABASE_URL") or env_next.get("NEXT_PUBLIC_SUPABASE_URL")
    sb_key = os.getenv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") or env_next.get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")
    bucket = os.getenv("NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET") or env_next.get("NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET", "content-creation")
    web_base = (args.web_base or env_next.get("NEXT_PUBLIC_APP_URL") or "").rstrip("/")

    if not sb_url or not sb_key:
        raise RuntimeError("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")
    if not web_base:
        raise RuntimeError("Pass --web-base or set WEB_BASE_URL / NEXT_PUBLIC_APP_URL")

    ext = file_path.suffix.lower()
    if ext == ".pptx":
        mime_type = "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    else:
        mime_type = mimetypes.guess_type(str(file_path))[0] or "image/png"

    ts = int(time.time() * 1000)
    storage_path = f"originals/{ts}_{file_path.name}"
    sb = create_client(sb_url, sb_key)
    sb.storage.from_(bucket).upload(storage_path, file_path.read_bytes(), {"content-type": mime_type})
    print(f"Uploaded to Supabase Storage: {bucket}/{storage_path}")

    session = requests.Session()
    if args.share_url:
        r0 = session.get(args.share_url, timeout=20)
        r0.raise_for_status()

    payload = {
        "storagePath": storage_path,
        "fileName": file_path.name,
        "mimeType": mime_type,
        "caption": args.caption,
        "hashtags": tags,
        "sources": sources,
        "altText": args.alt_text or None,
        "action": args.action,
    }
    print(f"POST {web_base}/api/posts (action={args.action}) ...")
    resp = session.post(f"{web_base}/api/posts", json=payload, timeout=180)
    print(f"Response {resp.status_code}: {resp.text}")
    resp.raise_for_status()

    dash = session.get(f"{web_base}/api/dashboard", timeout=20).json()
    print("Dashboard stats:", json.dumps(dash.get("stats")))


if __name__ == "__main__":
    main()
