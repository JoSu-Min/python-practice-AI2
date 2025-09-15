from fastapi import APIRouter, UploadFile, File
from fastapi.responses import JSONResponse
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import tempfile

router = APIRouter()

# 모델 로드 (경로는 필요에 따라 수정)
MODEL_PATH = 'models/efficientnet_lite0.tflite'
base_options = python.BaseOptions(model_asset_path=MODEL_PATH)
options = vision.ImageClassifierOptions(base_options=base_options, max_results=4)
classifier = vision.ImageClassifier.create_from_options(options)

@router.post("/predict")
def predict(file: UploadFile = File(...)):
    with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
        tmp.write(file.file.read())
        tmp_path = tmp.name
    image = mp.Image.create_from_file(tmp_path)
    classification_result = classifier.classify(image)
    categories = classification_result.classifications[0].categories
    results = [
        {"label": c.category_name, "score": c.score} for c in categories
    ]
    return JSONResponse(content={"result": results})
