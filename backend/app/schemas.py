from pydantic import BaseModel, EmailStr


# Schema Đăng ký
class UserCreate(BaseModel):
  username: str
  email: EmailStr
  password: str


# Schema Trả về thông tin User (Ẩn password)
class UserResponse(BaseModel):
  id: int
  username: str
  email: str

  class Config:
    from_attributes = True


# Schema Token trả về khi Đăng nhập
class Token(BaseModel):
  access_token: str
  token_type: str

class PredictRequest(BaseModel):
  district: str
  ward: str
  housing_type: str
  legal_paper: str
  num_floors: float
  num_bed_rooms: float
  squared_meter_area: float
  length_meter: float
  width_meter: float


class PredictResponse(BaseModel):
  gia_du_doan: float
  don_vi: str = "Tỷ VNĐ"


class PredictionHistoryResponse(BaseModel):
  id: int
  district: str
  ward: str
  housing_type: str
  legal_paper: str
  num_floors: float
  num_bed_rooms: float
  squared_meter_area: float
  length_meter: float
  width_meter: float
  predicted_price: float

  class Config:
    from_attributes = True

# Schema cho Chatbot Tư vấn
class ChatRequest(BaseModel):
  message: str


class ChatResponse(BaseModel):
  reply: str