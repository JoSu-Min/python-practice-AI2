# 곤충 학습 프로젝트 - 빠른 시작 가이드

이 저장소는 FastAPI 기반의 이미지 업로드/분류 데모입니다. 깃에서 풀 받은 직후 아래 순서만 따르면 바로 실행할 수 있습니다. (Windows CMD 기준 안내)

## 1) 준비물
- Miniforge3 또는 Anaconda/Miniconda 설치
- Windows(권장) / macOS / Linux 지원

## 2) 가상환경 생성 및 활성화
Windows CMD(또는 Anaconda Prompt/Miniforge Prompt)에서 프로젝트 루트로 이동 후 실행하세요.

```
cd C:\myWs\pythonWs\python-practice-AI2
conda create -n insect_project python=3.9 -y
conda activate insect_project
```

## 3) 패키지 설치

```
pip install -r requirements.txt
```

참고:
- 본 프로젝트는 최소 의존성으로 구성되어 있습니다. MediaPipe/TFLite는 포함하지 않았습니다.

## 4) 서버 실행

```
uvicorn main:app --reload
```

브라우저 접속:
```
http://localhost:8000
```

## 5) 주요 기능
- 이미지 업로드 후 iNaturalist 기반 종 정보 조회: `/api/insect/identify`
- 온라인 시: iNaturalist 종 정보 반환, 오프라인 시: 기본 검색 키워드로 대체 결과 제공

## 6) 문제 해결(FAQ)
- 포트 8000 사용 중: `uvicorn main:app --reload --port 8001`
- 모듈 누락 오류: `pip install <패키지명>` 후 재실행
- 네트워크가 없을 때: 결과의 `taxa`가 빈 배열일 수 있습니다(정상). 인터넷 연결 후 재시도하세요.

## 7) 팀 협업 팁
- 새 패키지 추가 시: `pip freeze > requirements.txt`로 동기화
- 브랜치/PR 사용하여 변경사항 관리

## 8) API 상세(프런트/툴에서 직접 호출 시)
요청:
```
POST /api/insect/identify?locale=ko&preferred_place_id=113
Content-Type: multipart/form-data (file)
```
응답 예:
```
{
  "success": true,
  "location_hint": {"lat": null, "lng": null},
  "results": [
    {
      "label": "butterfly",
      "score": null,
      "taxa": [ { "id": 123, "name": "Danaus plexippus", ... } ]
    }
  ]
}
```

즐거운 개발 되세요! 🐛✨
