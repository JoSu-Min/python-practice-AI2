from fastapi import APIRouter, UploadFile, File
from fastapi.responses import JSONResponse
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import tempfile
import numpy as np

router = APIRouter()

# 모델 로드 (경로는 필요에 따라 수정)
MODEL_PATH = 'models/face_landmarker.task'
base_options = python.BaseOptions(model_asset_path=MODEL_PATH)
options = vision.FaceLandmarkerOptions(
    base_options=base_options,
    output_face_blendshapes=True,
    output_facial_transformation_matrixes=True,
    num_faces=1
)
detector = vision.FaceLandmarker.create_from_options(options)

@router.post("/detect-face-landmarks")
def detect_face_landmarks(file: UploadFile = File(...)):
    with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
        tmp.write(file.file.read())
        tmp_path = tmp.name
    
    image = mp.Image.create_from_file(tmp_path)
    detection_result = detector.detect(image)
    
    # 결과 정리
    faces = []
    
    if detection_result.face_landmarks:
        for idx, face_landmarks in enumerate(detection_result.face_landmarks):
            # 랜드마크 좌표 정리
            landmarks = []
            for landmark in face_landmarks:
                landmarks.append({
                    "x": landmark.x,
                    "y": landmark.y,
                    "z": landmark.z
                })
            
            # 블렌드셰이프 정리
            blendshapes = []
            if detection_result.face_blendshapes and idx < len(detection_result.face_blendshapes):
                for blendshape in detection_result.face_blendshapes[idx]:
                    blendshapes.append({
                        "category_name": blendshape.category_name,
                        "score": blendshape.score
                    })
            
            # 얼굴 변환 행렬 정리
            transformation_matrix = None
            if detection_result.facial_transformation_matrixes and idx < len(detection_result.facial_transformation_matrixes):
                matrix = detection_result.facial_transformation_matrixes[idx]
                transformation_matrix = matrix.tolist() if hasattr(matrix, 'tolist') else matrix
            
            faces.append({
                "landmarks": landmarks,
                "blendshapes": blendshapes,
                "transformation_matrix": transformation_matrix
            })
    
    return JSONResponse(content={"faces": faces})
