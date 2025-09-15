// 전역 변수
let selectedFile = null;
let currentTab = 'classify';

// DOM 요소들
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const imagePreview = document.getElementById('imagePreview');
const analyzeBtn = document.getElementById('analyzeBtn');
const loading = document.getElementById('loading');
const results = document.getElementById('results');
const processingTime = document.getElementById('processingTime');
const accuracy = document.getElementById('accuracy');

// 이벤트 리스너 등록
document.addEventListener('DOMContentLoaded', function() {
    // 드래그 앤 드롭 이벤트
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    uploadArea.addEventListener('click', () => fileInput.click());
    
    // 파일 선택 이벤트
    fileInput.addEventListener('change', handleFileSelect);
});

// 드래그 오버 처리
function handleDragOver(e) {
    e.preventDefault();
    uploadArea.classList.add('dragover');
}

// 드래그 리브 처리
function handleDragLeave(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
}

// 드롭 처리
function handleDrop(e) {
    e.preventDefault();
    uploadArea.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
}

// 파일 선택 처리
function handleFileSelect(e) {
    const files = e.target.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
}

// 파일 처리
function handleFile(file) {
    // 파일 타입 검증
    if (!file.type.startsWith('image/')) {
        alert('이미지 파일만 업로드 가능합니다.');
        return;
    }
    
    // 파일 크기 검증 (10MB)
    if (file.size > 10 * 1024 * 1024) {
        alert('파일 크기는 10MB를 초과할 수 없습니다.');
        return;
    }
    
    selectedFile = file;
    
    // 이미지 미리보기 표시
    const reader = new FileReader();
    reader.onload = function(e) {
        imagePreview.innerHTML = `<img src="${e.target.result}" alt="미리보기">`;
    };
    reader.readAsDataURL(file);
    
    // 분석 버튼 활성화
    analyzeBtn.disabled = false;
    analyzeBtn.textContent = '🔍 이미지 분석하기';
}

// 이미지 분석 함수
async function analyzeImage() {
    if (!selectedFile) {
        alert('먼저 이미지를 선택해주세요.');
        return;
    }
    
    // 로딩 상태 표시
    showLoading();
    
    try {
        // FormData 생성
        const formData = new FormData();
        formData.append('file', selectedFile);
        
        // API 호출
        const response = await fetch('/api/v1/predict', {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // 결과 표시
        displayResults(data.result);
        
        // 분석 정보 업데이트
        updateAnalysisInfo();
        
    } catch (error) {
        console.error('분석 중 오류가 발생했습니다:', error);
        alert('이미지 분석 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
        // 로딩 상태 숨기기
        hideLoading();
    }
}

// 로딩 상태 표시
function showLoading() {
    loading.style.display = 'block';
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = '분석 중...';
}

// 로딩 상태 숨기기
function hideLoading() {
    loading.style.display = 'none';
    analyzeBtn.disabled = false;
    analyzeBtn.textContent = '🔍 이미지 분석하기';
}

// 결과 표시
function displayResults(results) {
    const resultsContainer = document.getElementById('results');
    
    if (!results || results.length === 0) {
        resultsContainer.innerHTML = '<p>분석 결과가 없습니다.</p>';
        return;
    }
    
    // 결과를 확률 순으로 정렬
    const sortedResults = results.sort((a, b) => b.score - a.score);
    
    // 결과 HTML 생성
    let html = '';
    sortedResults.forEach((result, index) => {
        const percentage = (result.score * 100).toFixed(1);
        const colorClass = getColorClass(index);
        
        html += `
            <div class="result-item">
                <div class="result-number ${colorClass}">${index + 1}</div>
                <div class="result-content">
                    <div class="result-label">${result.label}</div>
                    <div class="result-score">확률: ${percentage}%</div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${percentage}%"></div>
                    </div>
                </div>
            </div>
        `;
    });
    
    resultsContainer.innerHTML = html;
}

// 색상 클래스 반환
function getColorClass(index) {
    const colors = ['', 'blue', 'yellow', 'purple'];
    return colors[index] || '';
}

// 분석 정보 업데이트
function updateAnalysisInfo() {
    const startTime = Date.now();
    
    // 처리 시간 계산 (시뮬레이션)
    setTimeout(() => {
        const endTime = Date.now();
        const processingTimeMs = endTime - startTime;
        processingTime.textContent = `${(processingTimeMs / 1000).toFixed(2)}초`;
        
        // 정확도 시뮬레이션 (실제로는 API에서 받아와야 함)
        accuracy.textContent = '95.2%';
    }, 100);
}

// 초기화 함수
function initializeApp() {
    // 초기 상태 설정
    analyzeBtn.disabled = true;
    results.innerHTML = `
        <div class="result-item">
            <div class="result-number">1</div>
            <div class="result-content">
                <div class="result-label">개</div>
                <div class="result-score">확률: 85.3%</div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: 85.3%"></div>
                </div>
            </div>
        </div>
        
        <div class="result-item">
            <div class="result-number blue">2</div>
            <div class="result-content">
                <div class="result-label">고양이</div>
                <div class="result-score">확률: 72.1%</div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: 72.1%"></div>
                </div>
            </div>
        </div>
        
        <div class="result-item">
            <div class="result-number yellow">3</div>
            <div class="result-content">
                <div class="result-label">강아지</div>
                <div class="result-score">확률: 58.7%</div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: 58.7%"></div>
                </div>
            </div>
        </div>
        
        <div class="result-item">
            <div class="result-number purple">4</div>
            <div class="result-content">
                <div class="result-label">새</div>
                <div class="result-score">확률: 42.3%</div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: 42.3%"></div>
                </div>
            </div>
        </div>
    `;
}

// 탭 전환 함수
function switchTab(tabName) {
    // 모든 탭 버튼 비활성화
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // 선택된 탭 버튼 활성화
    event.target.classList.add('active');
    
    // 모든 결과 영역 숨기기
    document.getElementById('results').style.display = 'none';
    document.getElementById('objectsResults').style.display = 'none';
    document.getElementById('facesResults').style.display = 'none';
    document.getElementById('landmarksResults').style.display = 'none';
    
    // 모든 분석 버튼 숨기기
    document.getElementById('analyzeBtn').style.display = 'none';
    document.getElementById('analyzeObjectsBtn').style.display = 'none';
    document.getElementById('analyzeFacesBtn').style.display = 'none';
    document.getElementById('analyzeLandmarksBtn').style.display = 'none';
    
    // 현재 탭 설정
    currentTab = tabName;
    
    // 해당 탭의 결과 영역과 버튼 표시
    switch(tabName) {
        case 'classify':
            document.getElementById('results').style.display = 'block';
            document.getElementById('analyzeBtn').style.display = 'block';
            break;
        case 'objects':
            document.getElementById('objectsResults').style.display = 'block';
            document.getElementById('analyzeObjectsBtn').style.display = 'block';
            break;
        case 'faces':
            document.getElementById('facesResults').style.display = 'block';
            document.getElementById('analyzeFacesBtn').style.display = 'block';
            break;
        case 'landmarks':
            document.getElementById('landmarksResults').style.display = 'block';
            document.getElementById('analyzeLandmarksBtn').style.display = 'block';
            break;
    }
}

// 객체 감지 함수
async function analyzeObjects() {
    if (!selectedFile) {
        alert('먼저 이미지를 선택해주세요.');
        return;
    }
    
    showLoading();
    
    try {
        const formData = new FormData();
        formData.append('file', selectedFile);
        
        const response = await fetch('/api/v1/detect', {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        displayObjectsResults(data.detections);
        
    } catch (error) {
        console.error('객체 감지 중 오류가 발생했습니다:', error);
        alert('객체 감지 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
        hideLoading();
    }
}

// 얼굴 감지 함수
async function analyzeFaces() {
    if (!selectedFile) {
        alert('먼저 이미지를 선택해주세요.');
        return;
    }
    
    showLoading();
    
    try {
        const formData = new FormData();
        formData.append('file', selectedFile);
        
        const response = await fetch('/api/v1/detect-faces', {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        displayFacesResults(data.faces);
        
    } catch (error) {
        console.error('얼굴 감지 중 오류가 발생했습니다:', error);
        alert('얼굴 감지 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
        hideLoading();
    }
}

// 얼굴 랜드마크 분석 함수
async function analyzeLandmarks() {
    if (!selectedFile) {
        alert('먼저 이미지를 선택해주세요.');
        return;
    }
    
    showLoading();
    
    try {
        const formData = new FormData();
        formData.append('file', selectedFile);
        
        const response = await fetch('/api/v1/detect-face-landmarks', {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        displayLandmarksResults(data.faces);
        
    } catch (error) {
        console.error('얼굴 랜드마크 분석 중 오류가 발생했습니다:', error);
        alert('얼굴 랜드마크 분석 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
        hideLoading();
    }
}

// 객체 감지 결과 표시
function displayObjectsResults(detections) {
    const resultsContainer = document.getElementById('objectsResults');
    
    if (!detections || detections.length === 0) {
        resultsContainer.innerHTML = '<p>감지된 객체가 없습니다.</p>';
        return;
    }
    
    let html = '';
    detections.forEach((detection, index) => {
        const percentage = (detection.score * 100).toFixed(1);
        const bbox = detection.bounding_box;
        
        html += `
            <div class="result-item">
                <div class="result-number">${index + 1}</div>
                <div class="result-content">
                    <div class="result-label">${detection.category_name}</div>
                    <div class="result-score">신뢰도: ${percentage}%</div>
                    <div class="result-info">
                        <small>위치: (${bbox.origin_x}, ${bbox.origin_y}) 크기: ${bbox.width}×${bbox.height}</small>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${percentage}%"></div>
                    </div>
                </div>
            </div>
        `;
    });
    
    resultsContainer.innerHTML = html;
}

// 얼굴 감지 결과 표시
function displayFacesResults(faces) {
    const resultsContainer = document.getElementById('facesResults');
    
    if (!faces || faces.length === 0) {
        resultsContainer.innerHTML = '<p>감지된 얼굴이 없습니다.</p>';
        return;
    }
    
    let html = '';
    faces.forEach((face, index) => {
        const percentage = (face.score * 100).toFixed(1);
        const bbox = face.bounding_box;
        
        html += `
            <div class="result-item">
                <div class="result-number">${index + 1}</div>
                <div class="result-content">
                    <div class="result-label">얼굴 ${index + 1}</div>
                    <div class="result-score">신뢰도: ${percentage}%</div>
                    <div class="result-info">
                        <small>위치: (${bbox.origin_x}, ${bbox.origin_y}) 크기: ${bbox.width}×${bbox.height}</small>
                        <br><small>키포인트: ${face.keypoints.length}개</small>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${percentage}%"></div>
                    </div>
                </div>
            </div>
        `;
    });
    
    resultsContainer.innerHTML = html;
}

// 얼굴 랜드마크 결과 표시
function displayLandmarksResults(faces) {
    const resultsContainer = document.getElementById('landmarksResults');
    
    if (!faces || faces.length === 0) {
        resultsContainer.innerHTML = '<p>감지된 얼굴이 없습니다.</p>';
        return;
    }
    
    let html = '';
    faces.forEach((face, index) => {
        const landmarksCount = face.landmarks ? face.landmarks.length : 0;
        const blendshapesCount = face.blendshapes ? face.blendshapes.length : 0;
        
        html += `
            <div class="result-item">
                <div class="result-number">${index + 1}</div>
                <div class="result-content">
                    <div class="result-label">얼굴 ${index + 1}</div>
                    <div class="result-score">랜드마크: ${landmarksCount}개</div>
                    <div class="result-info">
                        <small>블렌드셰이프: ${blendshapesCount}개</small>
                        <br><small>변환 행렬: ${face.transformation_matrix ? '있음' : '없음'}</small>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: 100%"></div>
                    </div>
                </div>
            </div>
        `;
    });
    
    resultsContainer.innerHTML = html;
}

// 앱 초기화
initializeApp();
