from app.database import Base, engine
from app.models import PredictionHistory, User  # Import các Model
from app.routers import auth, chatbot, predict  # Import router
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Tạo tất cả các bảng vào CSDL (nếu chưa tồn tại)
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Hanoi Room Price Predictor API")

# Cấu hình CORS để Frontend (Vite) kết nối mượt mà không bị chặn
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Tích hợp Routers
app.include_router(auth.router)
app.include_router(predict.router)
app.include_router(chatbot.router)

@app.get("/")
def home():
  return {"message": "Database & API connected successfully!"}