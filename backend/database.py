import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.engine import URL, make_url
from sqlalchemy.orm import declarative_base, sessionmaker

# Load backend/.env
BACKEND_DIR = Path(__file__).resolve().parent
load_dotenv(BACKEND_DIR / ".env")
env_database_url = os.getenv("DATABASE_URL")

# Read database configuration
if env_database_url:
    database_url = make_url(env_database_url)
else: 
    database_url = URL.create(
        drivername="mysql+pymysql",
        username=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", "3306")),
        database=os.getenv("DB_NAME"),
    )
# Create database engine
engine = create_engine(database_url, pool_pre_ping=True,)
# Create database sessions
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine,)
# Base class for database models
Base = declarative_base()
# Provide a database session to API endpoints


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
