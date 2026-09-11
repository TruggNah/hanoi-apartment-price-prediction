from app.database import Base, engine
from app.models import PredictionHistory, User  # Import các models để SQLAlchemy ghi nhận cấu trúc bảng

print("Now connecting to the database...")
Base.metadata.create_all(bind=engine)
print("-> Successfully creating the tables!")