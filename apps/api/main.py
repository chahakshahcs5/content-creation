import logging
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.config import settings
from routes.health import router as health_router
from routes.instagram import router as instagram_router
from routes.process import router as process_router
from routes.studio import router as studio_router

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)

app = FastAPI(
    title="Content Creation Python Web API",
    description="Serverless-ready media processing and Instagram publishing API",
    version="1.0.0"
)

# CORS configuration
origins = [o.strip() for o in settings.CORS_ORIGIN.split(",") if o.strip()]
if not origins or "*" in origins:
    origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request

class VercelPathRewriteMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        path = request.url.path
        if path in ("/api/index.py", "/api/index", "/index.py"):
            real_path = (
                request.headers.get("x-matched-path")
                or request.headers.get("x-forwarded-uri")
                or request.headers.get("x-invoke-path")
            )
            if real_path and real_path not in ("/api/index.py", "/api/index", "/index.py"):
                clean_path = real_path.split("?")[0]
                request.scope["path"] = clean_path
        return await call_next(request)

app.add_middleware(VercelPathRewriteMiddleware)

# Include API routes
app.include_router(health_router)
app.include_router(instagram_router)
app.include_router(process_router)
app.include_router(studio_router)

@app.get("/")
@app.get("/api")
def root():
    return {
        "service": "content-creation-python-api",
        "status": "online",
        "docs": "/docs"
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=settings.PORT, reload=True)
