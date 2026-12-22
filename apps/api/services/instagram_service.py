import os
import json
import tempfile
import logging
from pathlib import Path
from typing import List, Dict, Any, Optional
from core.config import settings

logger = logging.getLogger(__name__)

# Path and private bucket in Supabase Storage where the session JSON is stored
SUPABASE_SESSION_PATH = "config/instagram_session.json"
SUPABASE_SESSION_BUCKET = "private-config"


class InstagramService:
    def __init__(self):
        self._client = None

    def is_configured(self) -> bool:
        return bool(
            settings.INSTAGRAM_SESSION_ID or 
            (settings.INSTAGRAM_USERNAME and settings.INSTAGRAM_PASSWORD)
        )

    def reset_client(self):
        self._client = None

    def _create_client(self):
        """Create a new instagrapi Client."""
        from instagrapi import Client
        cl = Client()
        if settings.INSTAGRAM_PROXY:
            cl.set_proxy(settings.INSTAGRAM_PROXY)
        return cl

    def _save_session(self, cl):
        """Dump settings from client and persist to Supabase Storage and local cache."""
        try:
            tmp = tempfile.NamedTemporaryFile(mode="w", suffix=".json", delete=False)
            cl.dump_settings(tmp.name)
            tmp.close()

            with open(tmp.name, "r", encoding="utf-8") as f:
                data = json.load(f)
            os.unlink(tmp.name)

            session_json_bytes = json.dumps(data, indent=2).encode("utf-8")

            # Upload to Supabase Storage so Vercel & serverless instances share it
            from core.supabase_client import supabase_service
            if supabase_service.is_configured():
                try:
                    supabase_service.upload_file(
                        path=SUPABASE_SESSION_PATH,
                        file_bytes=session_json_bytes,
                        mime_type="application/json",
                        bucket=SUPABASE_SESSION_BUCKET,
                    )
                    logger.info(
                        f"Persisted refreshed Instagram session to Supabase private bucket: {SUPABASE_SESSION_BUCKET}/{SUPABASE_SESSION_PATH}"
                    )
                except Exception as upload_err:
                    logger.warning(f"Could not upload refreshed session to Supabase: {upload_err}")

            # Also cache locally
            local_path = Path(__file__).resolve().parent.parent / "instagram_session.json"
            try:
                with open(local_path, "w", encoding="utf-8") as f:
                    json.dump(data, f, indent=2)
            except Exception:
                pass
        except Exception as e:
            logger.warning(f"Could not persist session dump: {e}")

    def _format_login_error(self, exc: Exception) -> str:
        """Surface underlying Bloks CAA failure reasons (e.g. incorrect password) if masked by fallback."""
        caa_outcome = getattr(exc, "caa_initial_outcome", None)
        if isinstance(caa_outcome, dict):
            raw = json.dumps(caa_outcome)
            if "Incorrect password" in raw:
                return "Incorrect Instagram password (rejected by Instagram CAA login). Update INSTAGRAM_PASSWORD in .env."
            reason = caa_outcome.get("reason")
            if reason and "needs_upgrade" in str(exc).lower():
                return f"{exc} (CAA detail: {reason})"
        return str(exc)

    def _auth_with_stored_session(self):
        """Session Persistence Flow:
        1. Load saved settings from local cache or Supabase Storage
        2. cl.set_settings(settings)
        3. Validate existing session via account_info() without triggering a stale-app-version relogin
        4. cl.dump_settings() - persists refreshed session back to storage
        """
        session_data = None

        # Check local file first
        local_path = Path(__file__).resolve().parent.parent / "instagram_session.json"
        if local_path.exists():
            try:
                with open(local_path, "r", encoding="utf-8") as f:
                    session_data = json.load(f)
                logger.info(f"Loaded Instagram session from local file: {local_path}")
            except Exception as e:
                logger.warning(f"Could not read local session: {e}")

        # Check Supabase Storage
        if not session_data:
            from core.supabase_client import supabase_service
            if supabase_service.is_configured():
                try:
                    logger.info(
                        f"Loading Instagram session from Supabase private bucket: {SUPABASE_SESSION_BUCKET}/{SUPABASE_SESSION_PATH}"
                    )
                    session_bytes = supabase_service.download_file(
                        SUPABASE_SESSION_PATH,
                        bucket=SUPABASE_SESSION_BUCKET,
                    )
                    session_data = json.loads(session_bytes)
                except Exception as e:
                    logger.warning(f"Could not load stored session from Supabase: {e}")

        if not session_data:
            return None

        cl = self._create_client()
        cl.set_settings(session_data)

        if not cl.user_id:
            logger.info("Stored session has no user_id; skipping session reuse.")
            return None

        user_info = cl.account_info()
        if not cl.username and getattr(user_info, "username", None):
            cl.username = user_info.username

        # Dump the settings after validation so any refreshed cookies/headers are persisted
        self._save_session(cl)

        logger.info(f"Authenticated via stored session as @{cl.username}")
        self._client = cl
        return cl

    def _auth_with_password(self):
        """Authenticate using mobile login, then dump and persist settings."""
        if not (settings.INSTAGRAM_USERNAME and settings.INSTAGRAM_PASSWORD):
            return None
        username = settings.INSTAGRAM_USERNAME.strip()
        password = settings.INSTAGRAM_PASSWORD.strip()
        cl = self._create_client()
        logger.info(f"Authenticating Instagram client as @{username} via mobile login")
        cl.login(username, password)
        self._save_session(cl)
        self._client = cl
        return cl

    def _auth_with_sessionid(self):
        """Authenticate using session ID cookie fallback, then dump and persist settings."""
        import urllib.parse
        raw = (settings.INSTAGRAM_SESSION_ID or "").strip("\"' \t\r\n")
        if not raw:
            return None
        clean_session_id = urllib.parse.unquote(raw)
        cl = self._create_client()
        logger.info("Authenticating Instagram client using INSTAGRAM_SESSION_ID")
        cl.login_by_sessionid(clean_session_id)
        self._save_session(cl)
        self._client = cl
        return cl

    def get_client(self):
        """Create and authenticate instagrapi Client with automatic fallback.

        Priority order:
        1. Stored mobile session from Supabase (best for Vercel — has device signatures)
        2. Username/password mobile login (works locally, may be challenged on datacenter IPs)
        3. Session ID cookie fallback (works for reads/uploads but NOT configure_sidecar)
        """
        if self._client is not None:
            return self._client

        if not self.is_configured():
            raise ValueError("Instagram credentials are not configured. Set INSTAGRAM_USERNAME and INSTAGRAM_PASSWORD or INSTAGRAM_SESSION_ID.")

        errors = []

        # Strategy 1: Pre-generated mobile session from Supabase
        try:
            result = self._auth_with_stored_session()
            if result:
                return result
        except Exception as e:
            logger.warning(f"Stored session auth failed: {e}")
            errors.append(f"Stored session: {e}")

        # Strategy 2: Mobile login with username/password
        if settings.INSTAGRAM_USERNAME and settings.INSTAGRAM_PASSWORD:
            try:
                return self._auth_with_password()
            except Exception as e:
                msg = self._format_login_error(e)
                logger.warning(f"Username/password login attempt failed: {msg}")
                errors.append(f"Username/password: {msg}")

        # Strategy 3: Session ID cookie fallback
        if settings.INSTAGRAM_SESSION_ID:
            try:
                return self._auth_with_sessionid()
            except Exception as e:
                logger.warning(f"Session ID login attempt failed: {e}")
                errors.append(f"Session ID: {e}")

        raise ValueError(f"Could not authenticate Instagram client. Errors: {'; '.join(errors)}")

    def check_status(self) -> Dict[str, Any]:
        """Check Instagram connection and return account info."""
        if not self.is_configured():
            return {
                "success": True,
                "configured": False,
                "logged_in": False,
                "username": "",
                "message": "Instagram credentials not configured"
            }

        try:
            cl = self.get_client()
            user_info = cl.account_info()
            return {
                "success": True,
                "configured": True,
                "logged_in": True,
                "username": user_info.username,
                "full_name": getattr(user_info, "full_name", ""),
                "profile_pic_url": str(getattr(user_info, "profile_pic_url", ""))
            }
        except Exception as e:
            self.reset_client()
            logger.error(f"Instagram check status error: {e}")
            return {
                "success": False,
                "configured": True,
                "logged_in": False,
                "username": settings.INSTAGRAM_USERNAME,
                "error": str(e)
            }

    def publish_single_photo(self, image_bytes: bytes, caption: str) -> Dict[str, Any]:
        """Publish a single photo from in-memory bytes."""
        cl = self.get_client()

        with tempfile.NamedTemporaryFile(suffix=".jpg", delete=False) as tmp:
            tmp.write(image_bytes)
            tmp_path = tmp.name

        try:
            logger.info("Uploading single photo to Instagram")
            try:
                media = cl.photo_upload(path=Path(tmp_path), caption=caption)
            except Exception as upload_err:
                err_text = str(upload_err).lower()
                if "login_required" in err_text or "403" in err_text:
                    logger.warning("Session rejected during photo upload. Re-authenticating and retrying...")
                    self.reset_client()
                    cl_retry = self._reauthenticate_for_retry()
                    if cl_retry:
                        media = cl_retry.photo_upload(path=Path(tmp_path), caption=caption)
                    else:
                        raise upload_err
                else:
                    raise upload_err

            return {
                "success": True,
                "media_id": str(media.pk),
                "media_code": media.code,
                "media_url": f"https://www.instagram.com/p/{media.code}/"
            }
        except Exception:
            self.reset_client()
            raise
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)

    def _reauthenticate_for_retry(self):
        """Force fresh authentication after a 403/login_required error during upload."""
        for auth_fn in (self._auth_with_password, self._auth_with_sessionid):
            try:
                cl_retry = auth_fn()
                if cl_retry:
                    return cl_retry
            except Exception as retry_err:
                logger.warning(f"Retry authentication failed ({auth_fn.__name__}): {retry_err}")
        return None

    def publish_carousel(self, images_bytes_list: List[bytes], caption: str) -> Dict[str, Any]:
        """Publish an album/carousel with multiple photos from in-memory bytes."""
        if not images_bytes_list:
            raise ValueError("Cannot publish carousel: no slide images provided")
        if len(images_bytes_list) == 1:
            return self.publish_single_photo(images_bytes_list[0], caption)

        cl = self.get_client()

        # Instagram carousel API limit: maximum 20 slides
        if len(images_bytes_list) > 20:
            logger.warning(
                f"Instagram carousels support a maximum of 20 slides via API. "
                f"Publishing the first 20 of {len(images_bytes_list)} slides to avoid configure_sidecar rejection."
            )
            images_bytes_list = images_bytes_list[:20]

        tmp_paths = []
        try:
            for img_bytes in images_bytes_list:
                tmp = tempfile.NamedTemporaryFile(suffix=".jpg", delete=False)
                tmp.write(img_bytes)
                tmp.close()
                tmp_paths.append(Path(tmp.name))

            logger.info(f"Uploading carousel ({len(tmp_paths)} slides) to Instagram")
            try:
                media = cl.album_upload(paths=tmp_paths, caption=caption)
            except Exception as upload_err:
                err_text = str(upload_err).lower()
                # If session was rejected, re-authenticate via stored session or mobile login and retry once
                if "login_required" in err_text or "403" in err_text:
                    logger.warning("Session rejected during carousel configuration. Re-authenticating and retrying...")
                    self.reset_client()
                    cl_retry = self._reauthenticate_for_retry()
                    if cl_retry:
                        media = cl_retry.album_upload(paths=tmp_paths, caption=caption)
                    else:
                        raise upload_err
                else:
                    raise upload_err

            return {
                "success": True,
                "media_id": str(media.pk),
                "media_code": media.code,
                "media_url": f"https://www.instagram.com/p/{media.code}/"
            }
        except Exception:
            self.reset_client()
            raise
        finally:
            for p in tmp_paths:
                if os.path.exists(str(p)):
                    try:
                        os.remove(str(p))
                    except Exception:
                        pass

    def edit_caption(self, media_id: str, caption: str) -> Dict[str, Any]:
        """Update the caption of an already-published Instagram post in place."""
        if not media_id:
            raise ValueError("media_id is required to edit an Instagram caption")

        cl = self.get_client()
        logger.info(f"Updating Instagram caption for media_id={media_id}")
        try:
            try:
                cl.media_edit(media_id, caption=caption)
            except Exception as edit_err:
                err_text = str(edit_err).lower()
                if "login_required" in err_text or "403" in err_text:
                    logger.warning("Session rejected during media_edit. Re-authenticating and retrying...")
                    self.reset_client()
                    cl_retry = self._reauthenticate_for_retry()
                    if cl_retry:
                        cl_retry.media_edit(media_id, caption=caption)
                    else:
                        raise edit_err
                else:
                    raise edit_err

            return {
                "success": True,
                "media_id": str(media_id),
            }
        except Exception:
            self.reset_client()
            raise

instagram_service = InstagramService()
