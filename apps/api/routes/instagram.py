from fastapi import APIRouter
from services.instagram_service import instagram_service

router = APIRouter(tags=["instagram"])

@router.get("/api/instagram/status")
@router.get("/instagram/status")
def get_instagram_status():
    """Check Instagram connection and account status."""
    return instagram_service.check_status()
