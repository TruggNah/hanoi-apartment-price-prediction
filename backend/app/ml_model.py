from pathlib import Path
import joblib
import numpy as np
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "app" / "saved_models" / "hanoi_rf_model.joblib"

model_data = joblib.load(MODEL_PATH) if MODEL_PATH.exists() else None


def predict_room_price(
    district: str,
    ward: str,
    housing_type: str,
    legal_paper: str,
    num_floors: float,
    num_bed_rooms: float,
    squared_meter_area: float,
    length_meter: float,
    width_meter: float,
) -> float:
  if not model_data:
    raise RuntimeError(
        "Model chưa được khởi tạo. Vui lòng chạy python train_model.py"
    )

  feature_cols = model_data["columns"]
  input_df = pd.DataFrame(0.0, index=[0], columns=feature_cols)

  # Điền giá trị số
  input_df["num_floors"] = num_floors
  input_df["num_bed_rooms"] = num_bed_rooms
  input_df["squared_meter_area"] = squared_meter_area
  input_df["length_meter"] = length_meter
  input_df["width_meter"] = width_meter

  # Điền các cột Categorical One-Hot
  for col_name in [
      f"district_{district}",
      f"ward_{ward}",
      f"housing_type_{housing_type}",
      f"legal_paper_{legal_paper}",
  ]:
    if col_name in input_df.columns:
      input_df[col_name] = 1.0

  # Standard Scale các biến số
  to_be_scaled = model_data["to_be_scaled"]
  scaler = model_data["scaler_X"]
  input_df[to_be_scaled] = scaler.transform(input_df[to_be_scaled])

  # Dự đoán giá / m2 (triệu VNĐ / m2)
  price_per_m2 = model_data["model"].predict(input_df.values)[0]

  # Tính tổng giá phòng/nhà (Tỷ VNĐ)
  total_price_billion = (price_per_m2 * squared_meter_area) / 1000
  return round(float(total_price_billion), 2)