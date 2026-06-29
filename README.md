# 학교 급식 조회 웹 앱

NEIS Open API를 이용하여 학교의 주간 중식 메뉴를 조회하는 React + Vite 기반 웹 애플리케이션입니다.

## 주요 기능

- 🏫 17개 시도교육청 선택
- 🔍 학교명 검색 및 선택 (schoolInfo API)
- 📅 기준일 선택
- 🍽️ 선택한 주의 월~금 중식 메뉴 조회 (mealServiceDietInfo API)
- 📱 반응형 디자인

## 기술 스택

- React 19.2.7
- Vite 8.1.0
- CSS3 (Flexbox, Grid)
- NEIS Open API

## 설치 및 실행

### 개발 서버 실행
```bash
npm install
npm run dev
```

개발 서버는 `http://localhost:5173`에서 실행됩니다.

### 프로덕션 빌드
```bash
npm run build
```

빌드 결과는 `dist` 폴더에 생성됩니다.

### 빌드 결과 미리보기
```bash
npm run preview
```

## Netlify 배포

이 프로젝트는 Netlify에 즉시 배포할 수 있도록 구성되어 있습니다.

### 배포 방법

1. **GitHub에 푸시**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Netlify 연결**
   - [Netlify](https://netlify.com)에 로그인
   - "Add new site" → "Import an existing project" 선택
   - GitHub 저장소 연결
   - 빌드 설정 확인 (자동으로 `netlify.toml` 적용됨)
   - "Deploy site" 클릭

3. **배포 확인**
   - Netlify 대시보드에서 배포 진행 상황 모니터링
   - 배포 완료 후 제공된 URL로 접속

## API 검증

프로젝트는 다음 검증 케이스를 통과했습니다:

✅ 서울특별시교육청 코드: `B10`
✅ 오금중학교 학교 행정표준코드: `7130197`
✅ `schoolInfo[1].row` 파싱 구조 정확함
✅ `mealServiceDietInfo[1].row` 파싱 구조 정확함

## API 명세

### 학교 검색
```javascript
searchSchools("B10", "오금중학교")
// 반환: Array<{code: string, name: string}>
```

### 주간 급식 조회
```javascript
getWeeklyMealInfo("B10", "7130197", baseDate)
// 반환: Object<date: Array<{date, menu, calorieInfo}>>
```

## 에러 처리

- API 호출 실패 시 사용자에게 명확한 오류 메시지 표시
- 검색 결과 없음 상태 표시
- 급식 없음 상태 표시
- 학교 미선택 상태 표시

## 프로젝트 구조

```
src/
├── components/
│   ├── MealDisplay.jsx      # 급식 표시 컴포넌트
│   └── MealDisplay.css      # 급식 스타일
├── api/
│   └── neisApi.js           # NEIS API 호출 함수
├── data/
│   └── provinceData.js      # 시도교육청 데이터
├── App.jsx                  # 메인 애플리케이션
├── App.css                  # 애플리케이션 스타일
├── index.css                # 글로벌 스타일
└── main.jsx                 # 진입점
```

## 라이선스

MIT
