from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.responses import HTMLResponse
from routers.classify_image import router as classify_router
from routers.detect_objects import router as detect_router
from routers.detect_faces import router as face_router
from routers.detect_face_landmarks import router as landmark_router

app = FastAPI()

# 정적 파일과 템플릿 설정
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

# API 라우터 등록
app.include_router(classify_router, prefix="/api/v1")
app.include_router(detect_router, prefix="/api/v1")
app.include_router(face_router, prefix="/api/v1")
app.include_router(landmark_router, prefix="/api/v1")

# 웹사이트 메인 페이지
@app.get("/", response_class=HTMLResponse)
async def read_item(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})
