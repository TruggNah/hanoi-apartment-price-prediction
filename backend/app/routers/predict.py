from typing import List
from app.database import get_db
from app.dependencies import get_current_user
from app.ml_model import predict_room_price
from app.models import PredictionHistory, User
from app.schemas import (
    PredictRequest,
    PredictResponse,
    PredictionHistoryResponse,
)
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

router = APIRouter(prefix="/predict", tags=["Price Prediction"])


# API Dự đoán giá nhà/phòng (Yêu cầu đăng nhập & Tự động lưu vào CSDL)
@router.post("/", response_model=PredictResponse)
def predict(
    data: PredictRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
  # 1. Tính giá dự đoán từ mô hình Machine Learning (Random Forest)
  price = predict_room_price(
      district=data.district,
      ward=data.ward,
      housing_type=data.housing_type,
      legal_paper=data.legal_paper,
      num_floors=data.num_floors,
      num_bed_rooms=data.num_bed_rooms,
      squared_meter_area=data.squared_meter_area,
      length_meter=data.length_meter,
      width_meter=data.width_meter,
  )

  # 2. Lưu thông tin và giá dự đoán vào bảng prediction_history trong CSDL PostgreSQL
  history_entry = PredictionHistory(
      user_id=current_user.id,
      district=data.district,
      ward=data.ward,
      housing_type=data.housing_type,
      legal_paper=data.legal_paper,
      num_floors=data.num_floors,
      num_bed_rooms=data.num_bed_rooms,
      squared_meter_area=data.squared_meter_area,
      length_meter=data.length_meter,
      width_meter=data.width_meter,
      predicted_price=price,
  )
  db.add(history_entry)
  db.commit()
  db.refresh(history_entry)

  return {"gia_du_doan": price, "don_vi": "Tỷ VNĐ"}


# API Xem lịch sử dự đoán của người dùng đang đăng nhập
@router.get("/history", response_model=List[PredictionHistoryResponse])
def get_prediction_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
  history = (
      db.query(PredictionHistory)
      .filter(PredictionHistory.user_id == current_user.id)
      .all()
  )
  return history


# API lấy siêu dữ liệu danh sách Quận, Phường, Loại nhà, Pháp lý
@router.get("/metadata")
def get_prediction_metadata():
  import json
  from pathlib import Path
  base_dir = Path(__file__).resolve().parent.parent.parent
  categories_path = base_dir / "categories.json"
  dw_path = base_dir / "district_wards.json"
  
  categories = {}
  district_wards = {}
  if categories_path.exists():
    with open(categories_path, "r", encoding="utf-8") as f:
      categories = json.load(f)
  if dw_path.exists():
    with open(dw_path, "r", encoding="utf-8") as f:
      district_wards = json.load(f)

  return {
      "districts": categories.get("districts", []),
      "housing_types": categories.get("housing_types", []),
      "legal_papers": categories.get("legal_papers", []),
      "district_wards": district_wards,
  }