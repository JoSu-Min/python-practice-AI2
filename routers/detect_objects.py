from fastapi import APIRouter, UploadFile, File
from fastapi.responses import JSONResponse
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import tempfile
import cv2
import numpy as np

router = APIRouter()

# 모델 로드 (경로는 필요에 따라 수정)
MODEL_PATH = 'models/efficientdet_lite0.tflite'
base_options = python.BaseOptions(model_asset_path=MODEL_PATH)
options = vision.ObjectDetectorOptions(base_options=base_options, score_threshold=0.5)
detector = vision.ObjectDetector.create_from_options(options)

@router.post("/detect")
def detect_objects(file: UploadFile = File(...)):
    with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
        tmp.write(file.file.read())
        tmp_path = tmp.name
    
    image = mp.Image.create_from_file(tmp_path)
    detection_result = detector.detect(image)
    
    # 결과 정리
    detections = []
    for detection in detection_result.detections:
        bbox = detection.bounding_box
        category = detection.categories[0]
        detections.append({
            "category_name": category.category_name,
            "score": category.score,
            "bounding_box": {
                "origin_x": bbox.origin_x,
                "origin_y": bbox.origin_y,
                "width": bbox.width,
                "height": bbox.height
            }
        })
    
    return JSONResponse(content={"detections": detections})
