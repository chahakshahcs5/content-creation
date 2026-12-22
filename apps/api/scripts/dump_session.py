"""Test session ID login and dump the session for analysis."""
import sys, os, json, tempfile, urllib.parse
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from dotenv import load_dotenv
from pathlib import Path
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

from instagrapi import Client

session_id = os.getenv("INSTAGRAM_SESSION_ID", "").strip("\"' \t\r\n")
session_id = urllib.parse.unquote(session_id)

if not session_id:
    print("[ERROR] INSTAGRAM_SESSION_ID not set")
    sys.exit(1)

cl = Client()
print("[INFO] Trying login_by_sessionid...")
try:
    cl.login_by_sessionid(session_id)
    print("[OK] Session login as @" + str(cl.username))
    print("[INFO] User ID: " + str(cl.user_id))
except Exception as e:
    print("[ERROR] Session login failed: " + str(e))
    sys.exit(1)

print("[INFO] App version: " + str(cl.device_settings.get("app_version", "N/A")))
print("[INFO] User agent: " + str(cl.user_agent))

# Dump full session
tmp = tempfile.NamedTemporaryFile(mode="w", suffix=".json", delete=False)
cl.dump_settings(tmp.name)
tmp.close()
with open(tmp.name) as f:
    data = json.load(f)
os.unlink(tmp.name)

print("\n[INFO] Session keys: " + str(list(data.keys())))
auth_data = data.get("authorization_data", {})
print("[INFO] Has authorization_data: " + str(bool(auth_data)))
if auth_data:
    print("[INFO] Authorization keys: " + str(list(auth_data.keys())))

device = data.get("device_settings", {})
print("[INFO] Device settings: " + json.dumps(device, indent=2))

# Now save this session to Supabase
print("\n[UPLOAD] Saving session to Supabase Storage...")
from core.supabase_client import supabase_service

session_json_bytes = json.dumps(data, indent=2).encode("utf-8")
try:
    supabase_service.upload_file(
        path="config/instagram_session.json",
        file_bytes=session_json_bytes,
        mime_type="application/json",
        bucket="private-config",
    )
    print("[OK] Session uploaded to private-config/config/instagram_session.json")
except Exception as e:
    print("[ERROR] Upload failed: " + str(e))
    local_path = Path(__file__).resolve().parent.parent / "instagram_session.json"
    with open(local_path, "w") as f:
        json.dump(data, f, indent=2)
    print("[SAVED] Saved locally: " + str(local_path))

print("\n[DONE] Session saved. The Vercel API will load it automatically.")
