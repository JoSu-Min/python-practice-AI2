from fastapi import APIRouter, UploadFile, File
from fastapi.responses import JSONResponse
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import tempfile
import math
from typing import Tuple, Union

router = APIRouter()

# 모델 로드 (경로는 필요에 따라 수정)
MODEL_PATH = 'models/blaze_face_short_range.tflite'
base_options = python.BaseOptions(model_asset_path=MODEL_PATH)
options = vision.FaceDetectorOptions(base_options=base_options)
detector = vision.FaceDetector.create_from_options(options)

def _normalized_to_pixel_coordinates(
    normalized_x: float, normalized_y: float, image_width: int,
    image_height: int) -> Union[None, Tuple[int, int]]:
    """Converts normalized value pair to pixel coordinates."""
    def is_valid_normalized_value(value: float) -> bool:
        return (value > 0 or math.isclose(0, value)) and (value < 1 or math.isclose(1, value))

    if not (is_valid_normalized_value(normalized_x) and is_valid_normalized_value(normalized_y)):
        return None
    x_px = min(math.floor(normalized_x * image_width), image_width - 1)
    y_px = min(math.floor(normalized_y * image_height), image_height - 1)
    return x_px, y_px

@router.post("/detect-faces")
def detect_faces(file: UploadFile = File(...)):
    with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
        tmp.write(file.file.read())
        tmp_path = tmp.name
    
    image = mp.Image.create_from_file(tmp_path)
    detection_result = detector.detect(image)
    
    # 결과 정리
    faces = []
    height, width = image.height, image.width
    
    for detection in detection_result.detections:
        bbox = detection.bounding_box
        category = detection.categories[0]
        
        # 키포인트 정리
        keypoints = []
        for keypoint in detection.keypoints:
            keypoint_px = _normalized_to_pixel_coordinates(keypoint.x, keypoint.y, width, height)
            if keypoint_px:
                keypoints.append({
                    "x": keypoint_px[0],
                    "y": keypoint_px[1]
                })
        
        faces.append({
            "category_name": category.category_name or "",
            "score": category.score,
            "bounding_box": {
                "origin_x": bbox.origin_x,
                "origin_y": bbox.origin_y,
                "width": bbox.width,
                "height": bbox.height
            },
            "keypoints": keypoints
        })
    
    return JSONResponse(content={"faces": faces})
