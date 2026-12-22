"""
Generate Instagram Session Locally
===================================
Run this script on your local machine to:
1. Login to Instagram with username/password (generates proper mobile device signatures)
2. Save the session JSON to Supabase Storage (so Vercel can load it)

Usage:
    cd apps/api
    set PYTHONIOENCODING=utf-8
    python scripts/generate_session.py

The session file contains device fingerprints, auth tokens, and HMAC signatures
that allow configure_sidecar (carousel publishing) to work from any server.
"""

import os
import sys
import json
import tempfile

# Add parent dir to path so we can import project modules
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from dotenv import load_dotenv
from pathlib import Path

# Load .env from apps/api/.env
env_path = Path(__file__).resolve().parent.parent / ".env"
if env_path.exists():
    load_dotenv(dotenv_path=env_path)
    print(f"[OK] Loaded .env from {env_path}")
else:
    print(f"[WARN] No .env found at {env_path}, using system env vars")

from instagrapi import Client

SUPABASE_SESSION_PATH = "config/instagram_session.json"
SUPABASE_SESSION_BUCKET = "private-config"
LOCAL_SESSION_PATH = Path(__file__).resolve().parent.parent / "instagram_session.json"


def save_and_upload_session(cl: Client):
    """Dump settings from client and save to both local file and Supabase Storage."""
    tmp = tempfile.NamedTemporaryFile(mode="w", suffix=".json", delete=False)
    cl.dump_settings(tmp.name)
    tmp.close()

    with open(tmp.name, "r", encoding="utf-8") as f:
        session_data = json.load(f)
    os.unlink(tmp.name)

    # 1. Save locally
    with open(LOCAL_SESSION_PATH, "w", encoding="utf-8") as f:
        json.dump(session_data, f, indent=2)
    print(f"[SAVED] Saved session locally to: {LOCAL_SESSION_PATH}")

    # 2. Upload to Supabase Storage
    from core.supabase_client import supabase_service
    if supabase_service.is_configured():
        print(f"[UPLOAD] Uploading session to Supabase Storage: {SUPABASE_SESSION_BUCKET}/{SUPABASE_SESSION_PATH}")
        try:
            session_json_bytes = json.dumps(session_data, indent=2).encode("utf-8")
            supabase_service.upload_file(
                path=SUPABASE_SESSION_PATH,
                file_bytes=session_json_bytes,
                mime_type="application/json",
                bucket=SUPABASE_SESSION_BUCKET,
            )
            print(f"[OK] Session uploaded to private bucket: {SUPABASE_SESSION_BUCKET}/{SUPABASE_SESSION_PATH}")
        except Exception as e:
            print(f"[WARN] Supabase Storage upload failed: {e}")
    else:
        print("[WARN] Supabase is not configured; skipped remote upload.")


def main():
    username = os.getenv("INSTAGRAM_USERNAME", "").strip()
    password = os.getenv("INSTAGRAM_PASSWORD", "").strip()
    session_id = os.getenv("INSTAGRAM_SESSION_ID", "").strip("\"' \t\r\n")

    cl = Client()
    proxy = os.getenv("INSTAGRAM_PROXY", "").strip()
    if proxy:
        cl.set_proxy(proxy)
        print(f"[INFO] Using proxy: {proxy}")

    # Check if a session already exists locally or in Supabase
    saved_session = None
    if LOCAL_SESSION_PATH.exists():
        try:
            with open(LOCAL_SESSION_PATH, "r", encoding="utf-8") as f:
                saved_session = json.load(f)
            print(f"[INFO] Found existing session in local file: {LOCAL_SESSION_PATH}")
        except Exception as e:
            print(f"[WARN] Could not read local session: {e}")

    if not saved_session:
        from core.supabase_client import supabase_service
        if supabase_service.is_configured():
            try:
                raw_bytes = supabase_service.download_file(
                    SUPABASE_SESSION_PATH,
                    bucket=SUPABASE_SESSION_BUCKET,
                )
                saved_session = json.loads(raw_bytes)
                print(
                    f"[INFO] Downloaded existing session from Supabase Storage: {SUPABASE_SESSION_BUCKET}/{SUPABASE_SESSION_PATH}"
                )
            except Exception:
                pass

    if saved_session:
        print("[FLOW] Using Session Persistence flow:")
        print("   1. cl.set_settings(saved_session)")
        print("   2. cl.login(username, password) [validates saved session]")
        print("   3. cl.dump_settings('session.json')")
        cl.set_settings(saved_session)

        try:
            if username and password:
                cl.login(username, password)
            else:
                cl.account_info()
            print(f"[OK] Session valid! Logged in as @{cl.username} (ID: {cl.user_id})")
            save_and_upload_session(cl)
            print("\n[DONE] Session persistence complete and synced!")
            return
        except Exception as e:
            print(f"[WARN] Existing session rejected or expired: {e}")
            print("[INFO] Attempting fresh login...")

    # Fresh login flow
    if username and password:
        print(f"\n[LOGIN] Attempting fresh login as @{username}...")
        try:
            cl.login(username, password)
            print(f"[OK] Login successful! Logged in as @{cl.username}")
            save_and_upload_session(cl)
            print("\n[DONE] Fresh session generated and synced!")
            return
        except Exception as e:
            print(f"[ERROR] Username/password login failed: {e}")

    # Fallback to session_id if available
    if session_id:
        print("\n[FALLBACK] Attempting login_by_sessionid with provided session ID...")
        import urllib.parse
        clean_session_id = urllib.parse.unquote(session_id)
        try:
            cl.login_by_sessionid(clean_session_id)
            print(f"[OK] Session ID login successful! Logged in as @{cl.username} (ID: {cl.user_id})")
            save_and_upload_session(cl)
            print("\n[DONE] Session generated via session ID and synced!")
            return
        except Exception as e:
            print(f"[ERROR] Session ID login failed: {e}")

    print("\n[FAIL] Could not establish a valid Instagram session.")
    sys.exit(1)


if __name__ == "__main__":
    main()

