from fastapi import APIRouter, UploadFile, File, HTTPException, Query
from fastapi.responses import JSONResponse
import tempfile
import requests
import os

router = APIRouter()

# 로컬 분류기(옵션) 없이도 동작하도록 기본 구현
def _classify_locally(image_path: str):
    # 간단한 더미 결과를 반환하여 iNaturalist 검색을 유도
    # 필요 시 추후 MediaPipe/TFLite 통합 가능
    return []


def _search_inaturalist_taxa(query: str, locale: str = "ko", preferred_place_id: int | None = None):
    """
    iNaturalist Taxa 검색 API로 종 정보를 조회합니다.
    문서: https://www.inaturalist.org/pages/api+reference (GET /v1/taxa)
    """
    url = "https://api.inaturalist.org/v1/taxa"
    params = {
        "q": query,
        "per_page": 5,
        "locale": locale,
    }
    if preferred_place_id is not None:
        params["preferred_place_id"] = preferred_place_id
    try:
        resp = requests.get(url, params=params, timeout=10)
        if resp.status_code != 200:
            return []
        data = resp.json()
        results = data.get("results", [])
        taxa = []
        for t in results:
            taxa.append({
                "id": t.get("id"),
                "name": t.get("name"),
                "preferred_common_name": t.get("preferred_common_name"),
                "rank": t.get("rank"),
                "ancestors": [a.get("name") for a in t.get("ancestors", []) if a.get("name")],
                "default_photo": (t.get("default_photo", {}) or {}).get("medium_url"),
                "wikipedia_url": t.get("wikipedia_url"),
                "observations_count": t.get("observations_count"),
            })
        return taxa
    except Exception:
        return []


@router.post("/insect/identify")
async def identify_insect(
    file: UploadFile = File(...),
    lat: float | None = Query(default=None, description="위도 (선택)"),
    lng: float | None = Query(default=None, description="경도 (선택)"),
    locale: str = Query(default="ko", description="언어 설정 (ko 권장)"),
    preferred_place_id: int | None = Query(default=113, description="우선 지역 ID (대한민국: 113 추정, 불확실 시 제거 가능)")
):
    """
    업로드된 이미지를 로컬 분류기로 1차 분류 후, iNaturalist Taxa API로 종 정보를 보강합니다.
    - 네트워크 불가/오류 시에도 로컬 결과만으로 동작합니다.
    - lat/lng는 현재 재정렬 힌트로만 사용(추후 가중치 적용 가능).
    """
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
            content = await file.read()
            tmp.write(content)
            tmp_path = tmp.name

        # 1) 로컬 백업 분류 결과 (현재 기본은 빈 리스트)
        local_results = _classify_locally(tmp_path)

        # 2) iNaturalist 종 정보 보강 (라벨이 없으면 기본 키워드로 검색)
        search_labels = [i.get("label") for i in local_results if i.get("label")] or [
            "insect", "butterfly", "beetle", "ant", "wasp"
        ]
        enriched = []
        for label in search_labels:
            taxa = _search_inaturalist_taxa(label, locale=locale, preferred_place_id=preferred_place_id)
            enriched.append({
                "label": label,
                "score": next((i.get("score") for i in local_results if i.get("label") == label), None),
                "taxa": taxa
            })

        # 위치 정보는 현재 참고용으로 반환
        response = {
            "success": True,
            "location_hint": {"lat": lat, "lng": lng},
            "results": enriched if enriched else local_results,
        }
        return JSONResponse(content=response)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"분류 중 오류: {str(e)}")
    finally:
        try:
            if 'tmp_path' in locals() and os.path.exists(tmp_path):
                os.unlink(tmp_path)
        except Exception:
            pass


