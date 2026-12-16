from fastapi import APIRouter
from core.supabase_client import supabase_service
from services.instagram_service import instagram_service

router = APIRouter(tags=["health"])

@router.get("/health")
@router.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "content-creation-python-api",
        "supabase_configured": supabase_service.is_configured(),
        "instagram_configured": instagram_service.is_configured()
    }
