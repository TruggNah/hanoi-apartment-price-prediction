from datetime import datetime, timedelta
from app.database import get_db
from app.models import User
from app.schemas import Token, UserCreate, UserResponse
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

# KHAI BÁO CẤU HÌNH BẢO MẬT
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = "hanoi_housing_secret_key_super_secure"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

# ĐÂY LÀ BIẾN ROUTER BỊ THIẾU
router = APIRouter(prefix="/auth", tags=["Authentication"])


def hash_password(password: str) -> str:
  return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
  return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict):
  to_encode = data.copy()
  expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
  to_encode.update({"exp": expire})
  return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


# API ĐĂNG KÝ
@router.post("/register", response_model=UserResponse)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
  existing_user = (
      db.query(User)
      .filter(
          (User.email == user_data.email)
          | (User.username == user_data.username)
      )
      .first()
  )
  if existing_user:
    raise HTTPException(
        status_code=400, detail="Username hoặc Email đã được đăng ký!"
    )

  new_user = User(
      username=user_data.username,
      email=user_data.email,
      hashed_password=hash_password(user_data.password),
  )
  db.add(new_user)
  db.commit()
  db.refresh(new_user)
  return new_user


# API ĐĂNG NHẬP
@router.post("/login", response_model=Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
  user = db.query(User).filter(User.username == form_data.username).first()
  if not user or not verify_password(form_data.password, user.hashed_password):
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Tài khoản hoặc mật khẩu không chính xác",
    )

  access_token = create_access_token(data={"sub": user.username})
  return {"access_token": access_token, "token_type": "bearer"}


# API LẤY THÔNG TIN NGƯỜI DÙNG HIỆN TẠI
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

@router.get("/me", response_model=UserResponse)
def get_me(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
  from app.dependencies import get_current_user
  return get_current_user(token=token, db=db)