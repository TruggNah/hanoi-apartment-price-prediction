import os
from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# 1. Đường dẫn tới file .env
BASE_DIR = Path(__file__).resolve().parent.parent
env_path = BASE_DIR / ".env"
load_dotenv(dotenv_path=env_path)

# 2. Chuỗi kết nối Database với mật khẩu của bạn
DEFAULT_DB_URL = (
    "postgresql://postgres:123Qwe-r@127.0.0.1:5432/hanoi_housing_db"
)
DATABASE_URL = os.getenv("DATABASE_URL", DEFAULT_DB_URL)

# 3. Khởi tạo Engine kết nối PostgreSQL
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
  db = SessionLocal()
  try:
    yield db
  finally:
    db.close()
