"""
Instagram Publisher Script (instagrapi)

Called by the NestJS backend via child process.
Handles login, session persistence, and publishing to Instagram.

Usage:
  python instagram_publish.py photo --image <path> --caption <text>
  python instagram_publish.py album --images <path1> <path2> ... --caption <text>
  python instagram_publish.py status

Outputs JSON to stdout:
  {"success": true, "media_id": "...", "media_code": "...", "media_url": "..."}
  {"success": false, "error": "..."}
"""

import argparse
import json
import os
import sys
from pathlib import Path

SESSION_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ig_session.json')


def load_env_file():
    """Load variables from .env file into os.environ if not already present."""
    possible_env_paths = [
        os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '.env'),
        os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '.env'),
        os.path.join(os.getcwd(), '.env'),
    ]
    for env_path in possible_env_paths:
        if os.path.exists(env_path):
            try:
                with open(env_path, 'r', encoding='utf-8') as f:
                    for line in f:
                        line = line.strip()
                        if not line or line.startswith('#') or '=' not in line:
                            continue
                        key, val = line.split('=', 1)
                        key = key.strip()
                        val = val.strip().strip('"\'')
                        if key and (key not in os.environ or not os.environ[key]):
                            os.environ[key] = val
                break
            except Exception:
                pass


load_env_file()


def get_client():
    """Create and authenticate an instagrapi Client."""
    from instagrapi import Client

    session_id = os.environ.get('INSTAGRAM_SESSION_ID', '')
    username = os.environ.get('INSTAGRAM_USERNAME', '')
    password = os.environ.get('INSTAGRAM_PASSWORD', '')
    proxy = os.environ.get('INSTAGRAM_PROXY', '')

    cl = Client()

    # Set proxy if configured
    if proxy:
        cl.set_proxy(proxy)

    def challenge_code_handler(username_arg, choice):
        from instagrapi.mixins.challenge import ChallengeChoice

        # Always prompt the user for the verification code
        choice_str = "SMS" if choice == ChallengeChoice.SMS else "EMAIL"
        print(f"\n[!] Instagram Security Challenge for @{username_arg}", file=sys.stderr)
        print(f"[!] A verification code has been sent via {choice_str}.", file=sys.stderr)
        try:
            return input(f"Enter the verification code sent to your {choice_str}: ").strip()
        except Exception:
            return False

    def change_password_handler(username_arg):
        env_new_pass = os.environ.get('INSTAGRAM_NEW_PASSWORD', '').strip()
        if env_new_pass:
            return env_new_pass
        print(f"\n[!] Instagram required a password change for @{username_arg}", file=sys.stderr)
        try:
            return input("Enter new password: ").strip()
        except Exception:
            return False

    def custom_exception_handler(client_obj, exc):
        from instagrapi.exceptions import (
            ChallengeRequired,
            SelectContactPointRecoveryForm,
            RecaptchaChallengeForm,
        )

        last_json = getattr(client_obj, 'last_json', {})
        if isinstance(last_json, dict) and 'challenge' in last_json:
            try:
                client_obj.challenge_resolve(last_json)
                return True
            except (ChallengeRequired, SelectContactPointRecoveryForm, RecaptchaChallengeForm) as c_err:
                sys.stderr.write(f"\n[!] Challenge resolution requested: {c_err}\n")
            except Exception as gen_err:
                sys.stderr.write(f"\n[!] Exception handler notice: {gen_err}\n")
        return False

    def on_exception(self, cl, e):
        api_path = json_value(cl.last_json, "challenge", "api_path")
        if api_path == "/challenge/":
            logger.warning("Generic challenge flow requires manual handling or a custom resolver")
        else:
            try:
                cl.challenge_resolve(cl.last_json)
            except (ChallengeRequired, SelectContactPointRecoveryForm, RecaptchaChallengeForm) as e:
                raise e
        return True
    
    cl.challenge_code_handler = challenge_code_handler
    cl.change_password_handler = change_password_handler
    cl.handle_exception = custom_exception_handler

    # Strategy 1: Load existing saved session file if available
    # session_path = Path(SESSION_FILE)
    # session_file_error = None
    # if session_path.exists():
    #     try:
    #         cl.load_settings(str(session_path))
    #         print(cl.user_id)
    #         # cl.get_timeline_feed()
    #         # cl.dump_settings(str(session_path))
    #         return cl
    #     except Exception as e:
    #         session_file_error = e
    #         # Re-create clean Client instance so expired cookies don't contaminate fresh login
    #         cl = Client()
    #         if proxy:
    #             cl.set_proxy(proxy)
    #         cl.challenge_code_handler = challenge_code_handler
    #         cl.change_password_handler = change_password_handler
    #         cl.handle_exception = custom_exception_handler

    # Strategy 2: Direct sessionid login from browser cookie
    if session_id:
        try:
            cl.login_by_sessionid(session_id)
            # cl.dump_settings(str(session_path))
            return cl
        except Exception as e:
            if not username or not password:
                raise ValueError(f'Failed to authenticate using INSTAGRAM_SESSION_ID ({e}).')

    # Strategy 3: Standard Username & Password login
    if not username:
        env_u = os.environ.get('INSTAGRAM_USERNAME', '').strip()
        if env_u:
            username = env_u
        elif sys.stdin:
            try:
                print(f"\n[!] Instagram username not configured.", file=sys.stderr)
                username = input("Enter Instagram Username/Email: ").strip()
            except Exception:
                pass

    if not password:
        env_p = os.environ.get('INSTAGRAM_PASSWORD', '').strip()
        if env_p:
            password = env_p
        elif sys.stdin:
            try:
                import getpass
                print(f"[!] Instagram password not configured.", file=sys.stderr)
                password = getpass.getpass("Enter Instagram Password: ").strip()
            except Exception:
                pass

    if not username or not password:
        if session_file_error:
            raise ValueError(f'Saved session file ({SESSION_FILE}) is invalid or expired ({session_file_error}). Please provide INSTAGRAM_SESSION_ID or INSTAGRAM_USERNAME and INSTAGRAM_PASSWORD.')
        raise ValueError('No valid session file found. INSTAGRAM_USERNAME and INSTAGRAM_PASSWORD (or INSTAGRAM_SESSION_ID) must be set.')

    from instagrapi.exceptions import TwoFactorRequired, ChallengeRequired

    try:
        cl.login(username, password)
    except TwoFactorRequired as tfa_err:
        # Prompt user or read INSTAGRAM_CHALLENGE_CODE for 2FA / Login code
        code = challenge_code_handler(username, "Email/SMS")
        if code:
            cl.login(username, password, verification_code=code)
        else:
            raise tfa_err
    except Exception as login_err:
        # Attempt auto challenge resolution if last_json contains a challenge payload
        try:
            if hasattr(cl, 'last_json') and isinstance(cl.last_json, dict) and 'challenge' in cl.last_json:
                cl.challenge_resolve(cl.last_json)
                cl.dump_settings(str(session_path))
                return cl
        except Exception:
            pass

        # Check if user provided an INSTAGRAM_CHALLENGE_CODE to retry
        code = os.environ.get('INSTAGRAM_CHALLENGE_CODE', '').strip()
        if not code and sys.stdin and sys.stdin.isatty():
            print(f"\n[!] Instagram requested verification for @{username}", file=sys.stderr)
            try:
                code = input("Enter verification code (or press Enter to skip): ").strip()
            except Exception:
                code = ""

        if code:
            try:
                cl.login(username, password, verification_code=code)
                cl.dump_settings(str(session_path))
                return cl
            except Exception:
                pass

        raise login_err

    cl.dump_settings(str(session_path))
    return cl


def publish_photo(image_path: str, caption: str) -> dict:
    """Publish a single photo to Instagram."""
    cl = get_client()

    media = cl.photo_upload(
        path=Path(image_path),
        caption=caption,
    )

    return {
        'success': True,
        'media_id': str(media.pk),
        'media_code': media.code,
        'media_url': f'https://www.instagram.com/p/{media.code}/',
    }


def publish_album(image_paths: list[str], caption: str) -> dict:
    """Publish an album (carousel) to Instagram."""
    cl = get_client()

    paths = [Path(p) for p in image_paths]

    media = cl.album_upload(
        paths=paths,
        caption=caption,
    )

    return {
        'success': True,
        'media_id': str(media.pk),
        'media_code': media.code,
        'media_url': f'https://www.instagram.com/p/{media.code}/',
    }


def check_status() -> dict:
    """Check if Instagram credentials, session ID, or session JSON file are configured and login works."""
    session_id = os.environ.get('INSTAGRAM_SESSION_ID', '')
    username = os.environ.get('INSTAGRAM_USERNAME', '')
    password = os.environ.get('INSTAGRAM_PASSWORD', '')
    session_exists = Path(SESSION_FILE).exists()

    if not session_exists and not session_id and (not username or not password):
        return {
            'success': True,
            'configured': False,
            'logged_in': False,
            'username': '',
        }

    try:
        cl = get_client()
        print(cl.user_id, cl.account_info())
        user_info = cl.account_info()
        return {
            'success': True,
            'configured': True,
            'logged_in': True,
            'username': user_info.username,
        }
    except Exception as e:
        return {
            'success': True,
            'configured': True,
            'logged_in': False,
            'username': username,
            'error': str(e),
        }


def main():
    parser = argparse.ArgumentParser(description='Instagram Publisher')
    subparsers = parser.add_subparsers(dest='command', required=True)

    # photo command
    photo_parser = subparsers.add_parser('photo', help='Upload a single photo')
    photo_parser.add_argument('--image', required=True, help='Path to image file')
    photo_parser.add_argument('--caption', default='', help='Post caption')

    # album command
    album_parser = subparsers.add_parser('album', help='Upload an album/carousel')
    album_parser.add_argument('--images', nargs='+', required=True, help='Paths to image files')
    album_parser.add_argument('--caption', default='', help='Post caption')

    # status command
    subparsers.add_parser('status', help='Check connection status')

    args = parser.parse_args()

    try:
        if args.command == 'photo':
            result = publish_photo(args.image, args.caption)
        elif args.command == 'album':
            result = publish_album(args.images, args.caption)
        elif args.command == 'status':
            result = check_status()
        else:
            result = {'success': False, 'error': f'Unknown command: {args.command}'}

        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({'success': False, 'error': str(e)}))
        sys.exit(1)


if __name__ == '__main__':
    main()
