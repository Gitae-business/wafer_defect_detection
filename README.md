# Wafer Map Defect Detection Web App

## 1. 프로젝트 목적 (Project Purpose)

이 프로젝트는 반도체 웨이퍼 맵 데이터를 시각화하고, 기계 학습 모델을 통해 실시간으로 결함을 예측하는 웹 애플리케이션입니다. 사용자는 웹 인터페이스를 통해 방대한 양의 웨이퍼 맵을 효율적으로 탐색하고, 개별 웨이퍼에 대한 AI 모델의 예측 결과를 즉시 확인할 수 있습니다.

---

## 2. 주요 기능 및 화면 (Features and UI)

- **Wafer Map 시각화**: 데이터베이스에 저장된 웨이퍼 맵을 웹 화면에 이미지 형태로 시각화하여 보여줍니다.
- **페이지네이션 (Pagination)**: 대량의 데이터를 한 번에 불러오지 않고, 페이지 단위로 나누어 요청함으로써 빠르고 효율적인 데이터 탐색 환경을 제공합니다.
- **실시간 결함 예측**: 각 웨이퍼 맵마다 있는 `Predict` 버튼을 클릭하면, 별도로 배포된 AI 모델 API에 데이터를 전송하여 결함 유형을 예측하고 결과를 즉시 화면에 표시합니다.
- **예측 결과 비교**: 모델이 예측한 결함 유형과 실제 결함 유형을 비교하여, 예측의 성공 여부를 색상으로 직관적으로 보여줍니다.

<!-- ![image](https://github.com/user-attachments/assets/f933e553-3a7c-40a1-880b-9a313041809e) -->

---

## 3. 시스템 아키텍처 및 데이터 처리 방식 (System Architecture & Data Flow)

본 프로젝트는 프론트엔드, 데이터베이스, AI 모델 서버가 각각 분리된 MSA(Microservices Architecture) 구조를 따릅니다.

- **Frontend (Next.js)**: 사용자가 직접 상호작용하는 웹 애플리케이션입니다. 사용자의 요청에 따라 백엔드 서비스에 데이터를 요청하고, 받은 결과를 화면에 렌더링합니다.

- **Database (Firebase Firestore)**: 원본 웨이퍼 맵 데이터와 관련 정보가 저장되는 NoSQL 데이터베이스입니다. 프론트엔드의 요청에 따라 페이지네이션에 필요한 만큼의 데이터만 응답하여 전송 부하를 최소화합니다.

- **AI Model API (Amazon ECS)**: 학습된 딥러닝 모델(CNN)이 Python Flask API 형태로 배포된 서버입니다. 프론트엔드로부터 예측 요청을 받으면, 해당 웨이퍼 맵 데이터에 대한 추론을 수행하고 예측된 결함 유형을 반환합니다.


#### 데이터 흐름
1. **(데이터 로딩)** 사용자가 웹 페이지에 접속하면, Next.js 프론트엔드는 Firebase Firestore에 데이터의 첫 페이지를 요청합니다.
2. Firestore는 요청받은 10개의 웨이퍼 맵 데이터만 프론트엔드에 전달합니다.
3. **(예측)** 사용자가 `Predict` 버튼을 클릭하면, 프론트엔드는 해당 웨이퍼 맵 정보를 Amazon ECS에 배포된 모델 API로 전송합니다.
4. ECS의 모델 API는 추론 결과를 프론트엔드에 반환하고, 사용자는 화면에서 예측 결과를 확인합니다.

---

## 4. 시작하는 방법 (Getting Started)

1.  **저장소 복제 (Clone Repository)**
    ```bash
    git clone https://github.com/Gitae-business/wafer_defect_detection.git
    cd wafer_defect_detection
    ```

2.  **라이브러리 설치 (Install Dependencies)**
    ```bash
    npm install
    ```

3.  **환경 변수 설정 (Environment Variables)**
    프로젝트 루트 디렉터리에 `.env.local` 파일을 생성하고, 아래 내용을 자신의 환경에 맞게 채워 넣습니다.

    ```
    # Firebase Admin SDK 연결을 위한 서비스 계정 키 (JSON 전체 내용)
    FIREBASE_SERVICE_ACCOUNT_KEY='{"type": "service_account", ...}'

    # Amazon ECS에 배포된 모델 API의 엔드포인트 주소
    NEXT_PUBLIC_API_URL=http://<your-ecs-api-endpoint>
    ```

4.  **개발 서버 실행 (Run Development Server)**
    ```bash
    npm run dev
    ```
    브라우저에서 `http://localhost:3000` 주소로 접속하여 애플리케이션을 확인할 수 있습니다.