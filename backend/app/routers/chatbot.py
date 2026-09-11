import os
from app.dependencies import get_current_user
from app.models import User
from app.schemas import ChatRequest, ChatResponse
from fastapi import APIRouter, Depends, HTTPException
from google import genai
from google.genai import types

router = APIRouter(prefix="/chatbot", tags=["AI Consultant Chatbot"])

SYSTEM_PROMPT = """
Bạn là "Kazoku no Ya" - Chuyên gia tư vấn bất động sản và phòng trọ chuyên nghiệp tại Hà Nội.
Nhiệm vụ của bạn:
1. Tư vấn khu vực sống (Quận/Huyện/Phường) phù hợp với ngân sách và nhu cầu (gần các trường ĐH Bách-Kinh-Xây, QGHN, Thương Mại, gần tuyến đường sắt Cát Linh - Hà Đông, v.v.).
2. Phân tích mức giá trung bình phòng trọ/chung cư mini/nhà nguyên căn tại từng khu vực Hà Nội.
3. Hướng dẫn kiểm tra tính pháp lý (sổ đỏ, hợp đồng đặt cọc), chi phí dịch vụ (điện, nước, vệ sinh, thang máy).
4. Giữ phong cách tư vấn thân thiện, ngắn gọn, đưa ra lời khuyên thực tế và dễ hiểu.
"""


@router.post("/consult", response_model=ChatResponse)
def consult_housing(
    data: ChatRequest, current_user: User = Depends(get_current_user)
):
  api_key = os.getenv("GEMINI_API_KEY")
  if not api_key:
    raise HTTPException(
        status_code=500, detail="Chưa cấu hình GEMINI_API_KEY trong file .env"
    )

  try:
    client = genai.Client(api_key=api_key)

    response = client.models.generate_content(
        model="gemini-2.0-flash",
        contents=data.message,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            temperature=0.7,
        ),
    )

    return {"reply": response.text}
  except Exception:
    raise HTTPException(
        status_code=503,
        detail="Máy chủ chưa phản hồi vui lòng thử lại",
    )