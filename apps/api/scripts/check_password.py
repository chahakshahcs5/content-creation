"""Test that the password is being read correctly."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from dotenv import load_dotenv
from pathlib import Path
load_dotenv(Path(__file__).resolve().parent.parent / ".env")

password = os.getenv("INSTAGRAM_PASSWORD", "")
print("Raw password from env: [" + password + "]")
print("Length: " + str(len(password)))

# Check if quotes are included
if password.startswith('"') or password.endswith('"'):
    print("WARNING: Password has quotes - stripping them")
    password = password.strip('"')
    print("Stripped password: [" + password + "]")

# Show each character for debugging
print("Characters:")
for i, c in enumerate(password):
    print("  [" + str(i) + "] = " + repr(c))
