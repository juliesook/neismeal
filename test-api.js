// NEIS API 검증 스크립트
const API_KEY = "3aeace82f952472ab2151a44cf0e736b";
const NEIS_API_BASE = "https://open.neis.go.kr/hub";

// 학교 검색
async function searchSchools(province, schoolName) {
  try {
    const url = new URL(`${NEIS_API_BASE}/schoolInfo`);
    url.searchParams.append("Type", "json");
    url.searchParams.append("KEY", API_KEY);
    url.searchParams.append("ATPT_OFCDC_SC_CODE", province);
    url.searchParams.append("SCHUL_NM", schoolName);

    console.log(`\n검색 URL: ${url.toString()}\n`);

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("Response:", JSON.stringify(data, null, 2));

    // schoolInfo[1].row 구조 처리
    if (data.schoolInfo && Array.isArray(data.schoolInfo) && data.schoolInfo[1]) {
      const rows = data.schoolInfo[1].row;
      if (!rows || rows.length === 0) {
        return [];
      }

      // 단일 객체인 경우 배열로 변환
      const rowArray = Array.isArray(rows) ? rows : [rows];

      const result = rowArray.map((school) => ({
        code: school.SD_SCHUL_CODE,
        name: school.SCHUL_NM,
      }));

      console.log("\n파싱된 결과:");
      console.log(result);
      return result;
    }

    return [];
  } catch (error) {
    console.error("학교 검색 오류:", error);
    throw error;
  }
}

// 급식 정보 조회
async function getMealInfo(province, schoolCode, date) {
  try {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const ymd = `${year}${month}${day}`;

    const url = new URL(`${NEIS_API_BASE}/mealServiceDietInfo`);
    url.searchParams.append("Type", "json");
    url.searchParams.append("KEY", API_KEY);
    url.searchParams.append("ATPT_OFCDC_SC_CODE", province);
    url.searchParams.append("SD_SCHUL_CODE", schoolCode);
    url.searchParams.append("MLSV_YMD", ymd);
    url.searchParams.append("MMEAL_SC_CODE", "2"); // 중식

    console.log(`\n급식 조회 URL: ${url.toString()}\n`);

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("Response:", JSON.stringify(data, null, 2));

    // mealServiceDietInfo[1].row 구조 처리
    if (
      data.mealServiceDietInfo &&
      Array.isArray(data.mealServiceDietInfo) &&
      data.mealServiceDietInfo[1]
    ) {
      const rows = data.mealServiceDietInfo[1].row;
      if (!rows) {
        return [];
      }

      // 단일 객체인 경우 배열로 변환
      const rowArray = Array.isArray(rows) ? rows : [rows];

      console.log("\n파싱된 결과:");
      console.log(rowArray);
      return rowArray;
    }

    return [];
  } catch (error) {
    console.error(`급식 조회 오류:`, error);
    throw error;
  }
}

// 테스트 실행
async function runTests() {
  console.log("========== NEIS API 검증 ==========\n");

  console.log("테스트 1: 서울특별시교육청(B10) + 오금중학교 검색");
  console.log("-------------------------------------------");
  try {
    const schools = await searchSchools("B10", "오금중학교");
    const found = schools.find((s) => s.code === "7130197");
    if (found) {
      console.log("\n✓ 테스트 통과: 오금중학교가 발견되었습니다!");
      console.log(`  코드: ${found.code}, 이름: ${found.name}`);
    } else {
      console.log("\n✗ 테스트 실패: 오금중학교를 찾을 수 없습니다.");
      console.log("검색 결과:", schools);
    }
  } catch (error) {
    console.error("✗ 테스트 실패:", error.message);
  }

  console.log("\n\n테스트 2: 오금중학교(B10, 7130197) 급식 조회");
  console.log("-------------------------------------------");
  try {
    const today = new Date();
    const mealData = await getMealInfo("B10", "7130197", today);
    if (mealData && mealData.length > 0) {
      console.log("\n✓ 테스트 통과: 급식 정보가 조회되었습니다!");
      console.log(`  급식 메뉴 개수: ${mealData.length}`);
      console.log(`  첫번째 메뉴: ${mealData[0].DDISH_NM}`);
    } else {
      console.log("\n⊘ 정보: 이 날짜에 급식 정보가 없습니다.");
    }
  } catch (error) {
    console.error("✗ 테스트 실패:", error.message);
  }

  console.log("\n\n========== 검증 완료 ==========\n");
}

runTests();
