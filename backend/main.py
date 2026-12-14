from fastapi import Depends, FastAPI
from sqlalchemy import text
from sqlalchemy.orm import Session

from database import get_db
import models  # noqa: F401  (registers every table before any query runs)
from routers.auth import router as auth_router
from routers.deliveries import router as deliveries_router
from routers.waste import router as waste_router
from routers.inventory import router as inventory_router
from routers.inventory_update_requests import router as inventory_update_requests_router
from routers.products import router as products_router

app = FastAPI(
    title="Restaurant Inventory API",
    description="Backend API for restaurant and bar inventory and waste tracking.",
    version="0.1.0",
)

app.include_router(auth_router)
app.include_router(inventory_router)
app.include_router(inventory_update_requests_router)
app.include_router(deliveries_router)
app.include_router(products_router)
app.include_router(waste_router)


@app.get("/")
def root():
    return {
        "message": "Restaurant Inventory API is running!",
        "status": "ok",
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.get("/health/db")
def health_db(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"database": "connected"}
