from app.database import Base
from sqlalchemy import Column, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship


class User(Base):
  __tablename__ = "users"

  id = Column(Integer, primary_key=True, index=True)
  username = Column(String, unique=True, index=True)
  email = Column(String, unique=True, index=True)
  hashed_password = Column(String)

  predictions = relationship("PredictionHistory", back_populates="user")


class PredictionHistory(Base):
  __tablename__ = "prediction_history"

  id = Column(Integer, primary_key=True, index=True)
  user_id = Column(Integer, ForeignKey("users.id"))

  district = Column(String)
  ward = Column(String)
  housing_type = Column(String)
  legal_paper = Column(String)
  num_floors = Column(Float)
  num_bed_rooms = Column(Float)
  squared_meter_area = Column(Float)
  length_meter = Column(Float)
  width_meter = Column(Float)
  predicted_price = Column(Float)

  user = relationship("User", back_populates="predictions")