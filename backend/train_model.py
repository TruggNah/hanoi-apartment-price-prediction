from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler

BASE_DIR = Path(__file__).resolve().parent
csv_path = BASE_DIR / "data" / "VN_housing_dataset.csv"

# 1. Đọc dữ liệu
df = pd.read_csv(csv_path)

# 2. Đổi tên cột & Làm sạch dữ liệu
df_renamed = df.rename(
    columns={
        "Ngày": "date",
        "Địa chỉ": "address",
        "Quận": "district",
        "Huyện": "ward",
        "Loại hình nhà ở": "type_of_housing",
        "Giấy tờ pháp lý": "legal_paper",
        "Số tầng": "num_floors",
        "Số phòng ngủ": "num_bed_rooms",
        "Diện tích": "squared_meter_area",
        "Dài": "length_meter",
        "Rộng": "width_meter",
        "Giá/m2": "price_in_million_per_square_meter",
    }
)

df_renamed = df_renamed.drop(
    columns=["Unnamed: 0"], errors="ignore"
).dropna()
df_renamed = df_renamed[df_renamed["num_floors"] != "Nhiều hơn 10"]
df_renamed = df_renamed[df_renamed["num_bed_rooms"] != "nhiều hơn 10 phòng"]

df_renamed["district"] = (
    df_renamed["district"].str.replace("Quận ", "").str.strip()
)
df_renamed["ward"] = df_renamed["ward"].str.replace("Phường ", "").str.strip()
df_renamed["num_floors"] = df_renamed["num_floors"].str.strip().astype(float)
df_renamed["num_bed_rooms"] = (
    df_renamed["num_bed_rooms"]
    .str.replace(" phòng", "")
    .str.strip()
    .astype(float)
)
df_renamed["squared_meter_area"] = (
    df_renamed["squared_meter_area"].str.replace(" m²", "").str.strip().astype(float)
)
df_renamed["length_meter"] = (
    df_renamed["length_meter"].str.replace(" m", "").str.strip().astype(float)
)
df_renamed["width_meter"] = (
    df_renamed["width_meter"].str.replace(" m", "").str.strip().astype(float)
)


# HÀM XỬ LÝ CHUỖI GIÁ THÀNH SỐ (KHẮC PHỤC TRIỆT ĐỂ LỖI TYPEERROR)
def convert_price_to_million(val):
  if not isinstance(val, str):
    return val
  val = val.strip()
  if "tỷ/m²" in val:
    clean_val = val.replace(" tỷ/m²", "").replace(".", "").replace(",", ".")
    return float(clean_val) * 1000
  elif "triệu/m²" in val:
    clean_val = val.replace(" triệu/m²", "").replace(",", ".")
    return float(clean_val)
  elif "đ/m²" in val:
    clean_val = val.replace(" đ/m²", "").replace(".", "")
    return float(clean_val) * 0.000001
  return np.nan


# Ép kiểu dữ liệu sang object trước khi apply hàm biến đổi
df_renamed["price_in_million_per_square_meter"] = df_renamed[
    "price_in_million_per_square_meter"
].astype(object)
df_renamed["price_in_million_per_square_meter"] = df_renamed[
    "price_in_million_per_square_meter"
].apply(convert_price_to_million)
df_renamed = df_renamed.dropna(subset=["price_in_million_per_square_meter"])

# 3. Tạo Dummies One-Hot Encoding
dummy_type = pd.get_dummies(
    df_renamed.type_of_housing, prefix="housing_type", dtype=float
)
dummy_legal = pd.get_dummies(
    df_renamed.legal_paper, prefix="legal_paper", dtype=float
)
dummy_district = pd.get_dummies(
    df_renamed.district, prefix="district", dtype=float
)
dummy_ward = pd.get_dummies(df_renamed.ward, prefix="ward", dtype=float)

df_cleaned = pd.concat(
    [df_renamed, dummy_type, dummy_legal, dummy_district, dummy_ward], axis=1
)
df_cleaned = df_cleaned.drop(
    [
        "index",
        "date",
        "address",
        "district",
        "ward",
        "type_of_housing",
        "legal_paper",
    ],
    axis=1,
    errors="ignore",
)


# 4. Loại bỏ Outliers bằng IQR
def remove_outlier_IQR(data, series):
  Q1 = data[series].quantile(0.25)
  Q3 = data[series].quantile(0.75)
  IQR = Q3 - Q1
  return data[~((data[series] < (Q1 - 1.5 * IQR)) | (data[series] > (Q3 + 1.5 * IQR)))]


for col in [
    "num_floors",
    "num_bed_rooms",
    "squared_meter_area",
    "length_meter",
    "width_meter",
    "price_in_million_per_square_meter",
]:
  df_cleaned = remove_outlier_IQR(df_cleaned, col)

# 5. Tách X và y
X = df_cleaned.drop(columns=["price_in_million_per_square_meter"])
y = df_cleaned["price_in_million_per_square_meter"]

to_be_scaled = [
    "num_floors",
    "num_bed_rooms",
    "squared_meter_area",
    "length_meter",
    "width_meter",
]

scaler_X = StandardScaler()
X_scaled = X.copy()
X_scaled[to_be_scaled] = scaler_X.fit_transform(X_scaled[to_be_scaled])

# 6. Huấn luyện Random Forest Regressor
rf_model = RandomForestRegressor(
    n_estimators=300, max_depth=80, random_state=42, n_jobs=-1
)
rf_model.fit(X_scaled.values, y.values)

# 7. Lưu Model, Scaler và Danh sách cột
model_dir = BASE_DIR / "app" / "saved_models"
model_dir.mkdir(exist_ok=True)

model_data = {
    "model": rf_model,
    "scaler_X": scaler_X,
    "columns": list(X.columns),
    "to_be_scaled": to_be_scaled,
}

joblib.dump(model_data, model_dir / "hanoi_rf_model.joblib")
print("-> Successfully trainning ML models using Regression!")