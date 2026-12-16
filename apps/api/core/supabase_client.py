import logging
import threading
import time
from typing import Optional, Dict, Any, List
import httpx
from supabase import create_client, Client, ClientOptions
from core.config import settings

logger = logging.getLogger(__name__)

class SupabaseService:
    def __init__(self):
        self._local = threading.local()

    def _build_client(self) -> Client:
        key = settings.SUPABASE_SECRET_KEY or settings.SUPABASE_PUBLISHABLE_KEY
        if not settings.SUPABASE_URL or not key:
            raise ValueError("SUPABASE_URL and SUPABASE_SECRET_KEY must be configured")
        # Give each worker thread an isolated HTTP/1.1 client to avoid HTTP/2 ConnectionTerminated races
        hc = httpx.Client(http2=False, timeout=httpx.Timeout(60.0))
        opts = ClientOptions(
            httpx_client=hc,
            storage_client_timeout=60,
            postgrest_client_timeout=60,
        )
        self._local.http_client = hc
        return create_client(settings.SUPABASE_URL, key, options=opts)

    @property
    def client(self) -> Client:
        cli = getattr(self._local, "client", None)
        if cli is None:
            cli = self._build_client()
            self._local.client = cli
        return cli

    def is_configured(self) -> bool:
        return bool(settings.SUPABASE_URL and (settings.SUPABASE_SECRET_KEY or settings.SUPABASE_PUBLISHABLE_KEY))

    def _reset_client(self) -> None:
        hc = getattr(self._local, "http_client", None)
        if hc is not None and not hc.is_closed:
            try:
                hc.close()
            except Exception:
                pass
        self._local.http_client = None
        self._local.client = None

    def _with_storage_retry(self, fn):
        last_err = None
        for attempt in range(3):
            try:
                return fn()
            except (httpx.RemoteProtocolError, httpx.TransportError) as err:
                last_err = err
                logger.warning(f"Transient Supabase transport error (attempt {attempt + 1}/3): {err}")
                self._reset_client()
                time.sleep(0.4 * (attempt + 1))
        raise last_err

    def download_file(self, path: str, bucket: Optional[str] = None) -> bytes:
        """Download file bytes from Supabase Storage bucket."""
        b = bucket or settings.SUPABASE_STORAGE_BUCKET
        logger.info(f"Downloading file from bucket '{b}' path: {path}")
        return self._with_storage_retry(lambda: self.client.storage.from_(b).download(path))

    def upload_file(self, path: str, file_bytes: bytes, mime_type: str = "image/jpeg", bucket: Optional[str] = None) -> str:
        """Upload file bytes to Supabase Storage and return the public URL."""
        b = bucket or settings.SUPABASE_STORAGE_BUCKET
        logger.info(f"Uploading file to bucket '{b}' path: {path} ({len(file_bytes)} bytes)")
        
        def _do_upload():
            self.client.storage.from_(b).upload(
                path=path,
                file=file_bytes,
                file_options={"content-type": mime_type, "upsert": "true"}
            )
        self._with_storage_retry(_do_upload)
        return self.get_public_url(path, bucket=b)

    def get_public_url(self, path: str, bucket: Optional[str] = None) -> str:
        """Get publicly accessible URL for a storage object."""
        b = bucket or settings.SUPABASE_STORAGE_BUCKET
        return self.client.storage.from_(b).get_public_url(path)

    def get_post(self, post_id: str) -> Optional[Dict[str, Any]]:
        """Get a post with its associated media items."""
        post_res = self.client.table("posts").select("*").eq("id", post_id).single().execute()
        if not post_res.data:
            return None
        
        post = post_res.data
        media_res = self.client.table("media").select("*").eq("post_id", post_id).order("order", desc=False).execute()
        post["media"] = media_res.data or []
        return post

    def update_post_status(self, post_id: str, status: str, **kwargs) -> Dict[str, Any]:
        """Update post status and any optional metadata fields."""
        data = {"status": status, **kwargs}
        res = self._with_storage_retry(
            lambda: self.client.table("posts").update(data).eq("id", post_id).execute()
        )
        return res.data[0] if res.data else {}

    def delete_extra_post_media(self, post_id: str, keep_media_id: Optional[str]):
        """Remove previously generated derived slide rows before re-processing a post."""
        if not post_id:
            return
        def _do_delete():
            query = self.client.table("media").delete().eq("post_id", post_id)
            if keep_media_id:
                query = query.neq("id", keep_media_id)
            return query.execute()
        self._with_storage_retry(_do_delete)

    def save_processed_media(self, post_id: str, media_id: Optional[str], original_path: str, processed_path: str, processed_url: str, order: int, mime_type: str, width: Optional[int], height: Optional[int]):
        """Update existing media or create new media item for multi-slide carousel."""
        if media_id:
            # Update existing media
            self._with_storage_retry(
                lambda: self.client.table("media").update({
                    "processed_path": processed_path,
                    "processed_url": processed_url,
                    "width": width,
                    "height": height,
                    "mime_type": mime_type
                }).eq("id", media_id).execute()
            )
        else:
            # Create new slide media item
            self._with_storage_retry(
                lambda: self.client.table("media").insert({
                    "post_id": post_id,
                    "original_path": original_path,
                    "processed_path": processed_path,
                    "processed_url": processed_url,
                    "order": order,
                    "mime_type": mime_type,
                    "width": width,
                    "height": height
                }).execute()
            )

    def create_processing_job(self, post_id: str) -> str:
        """Create a processing job entry in processing_jobs table."""
        res = self.client.table("processing_jobs").insert({
            "post_id": post_id,
            "status": "PROCESSING",
            "started_at": "now()"
        }).execute()
        return res.data[0]["id"] if res.data else ""

    def complete_processing_job(self, job_id: str, status: str = "COMPLETED", error: Optional[str] = None):
        """Mark processing job completed or failed."""
        if not job_id:
            return
        data = {
            "status": status,
            "completed_at": "now()",
            "error": error
        }
        self.client.table("processing_jobs").update(data).eq("id", job_id).execute()

supabase_service = SupabaseService()
