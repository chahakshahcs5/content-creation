"""Debug login to see the exact request/response that triggers the error."""
import sys, os, json, logging
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from dotenv import load_dotenv
from pathlib import Path
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

# Enable verbose logging
logging.basicConfig(level=logging.DEBUG, format="%(name)s %(message)s")

from instagrapi import Client

username = os.getenv("INSTAGRAM_USERNAME", "").strip()
password = os.getenv("INSTAGRAM_PASSWORD", "").strip()

cl = Client()
# Attach a request logger to capture all HTTP traffic
cl.private_request_logger = logging.getLogger("instagrapi.private")
cl.public_request_logger = logging.getLogger("instagrapi.public")

print("=== Attempting login as @" + username + " ===")
print("App version: " + str(cl.device_settings.get("app_version")))
print("User agent: " + cl.user_agent)
print()

try:
    cl.login(username, password)
    print("SUCCESS!")
except Exception as e:
    print("\nFAILED: " + str(e))
    # Check if the exception has a response attribute
    resp = getattr(e, "response", None)
    if resp is not None:
        print("\nResponse status: " + str(resp.status_code))
        print("Response URL: " + str(resp.url))
        try:
            print("Response JSON: " + json.dumps(resp.json(), indent=2))
        except Exception:
            print("Response text: " + resp.text[:2000])
