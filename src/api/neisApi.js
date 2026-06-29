const API_KEY = "3aeace82f952472ab2151a44cf0e736b";
const NEIS_API_BASE = "https://open.neis.go.kr/hub";

/**
 * 학교 검색
 * @param {string} province - 시도교육청 코드 (예: "B10")
 * @param {string} schoolName - 학교명
 * @returns {Promise<Array>} 학교 목록 배열
 */
export async function searchSchools(province, schoolName) {
  try {
    const url = new URL(`${NEIS_API_BASE}/schoolInfo`);
    url.searchParams.append("Type", "json");
    url.searchParams.append("KEY", API_KEY);
    url.searchParams.append("ATPT_OFCDC_SC_CODE", province);
    url.searchParams.append("SCHUL_NM", schoolName);

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // schoolInfo[1].row 구조 처리
    if (data.schoolInfo && Array.isArray(data.schoolInfo) && data.schoolInfo[1]) {
      const rows = data.schoolInfo[1].row;
      if (!rows || rows.length === 0) {
        return [];
      }

      // 단일 객체인 경우 배열로 변환
      const rowArray = Array.isArray(rows) ? rows : [rows];

      return rowArray.map((school) => ({
        code: school.SD_SCHUL_CODE,
        name: school.SCHUL_NM,
      }));
    }

    return [];
  } catch (error) {
    console.error("학교 검색 오류:", error);
    throw error;
  }
}

/**
 * 주간 급식 정보 조회
 * @param {string} province - 시도교육청 코드 (예: "B10")
 * @param {string} schoolCode - 학교 행정표준코드
 * @param {Date} baseDate - 기준 날짜
 * @returns {Promise<Array>} 급식 정보 배열 (월~금)
 */
export async function getWeeklyMealInfo(province, schoolCode, baseDate) {
  try {
    // 주의 월요일 구하기
    const date = new Date(baseDate);
    const dayOfWeek = date.getDay();
    const diffToMonday = date.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
    const monday = new Date(date.setDate(diffToMonday));

    const weekDays = [];
    for (let i = 0; i < 5; i++) {
      const day = new Date(monday);
      day.setDate(day.getDate() + i);
      weekDays.push(day);
    }

    // 모든 요일에 대한 급식 정보 가져오기
    const mealPromises = weekDays.map((day) =>
      getMealInfo(province, schoolCode, day)
    );
    const results = await Promise.all(mealPromises);

    // 결과 병합
    const mealMap = {};
    results.forEach((meals, index) => {
      const dayStr = formatDate(weekDays[index]);
      mealMap[dayStr] = meals;
    });

    return mealMap;
  } catch (error) {
    console.error("주간 급식 조회 오류:", error);
    throw error;
  }
}

/**
 * 특정 날짜의 급식 정보 조회
 * @param {string} province - 시도교육청 코드
 * @param {string} schoolCode - 학교 행정표준코드
 * @param {Date} date - 조회 날짜
 * @returns {Promise<Array>} 급식 정보 배열
 */
async function getMealInfo(province, schoolCode, date) {
  try {
    const ymd = formatDate(date).replace(/-/g, "");

    const url = new URL(`${NEIS_API_BASE}/mealServiceDietInfo`);
    url.searchParams.append("Type", "json");
    url.searchParams.append("KEY", API_KEY);
    url.searchParams.append("ATPT_OFCDC_SC_CODE", province);
    url.searchParams.append("SD_SCHUL_CODE", schoolCode);
    url.searchParams.append("MLSV_YMD", ymd);
    url.searchParams.append("MMEAL_SC_CODE", "2"); // 중식

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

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

      return rowArray.map((meal) => ({
        date: formatDate(date),
        menu: meal.DDISH_NM,
        calorieInfo: meal.CAL_INFO,
        nutritionInfo: meal.NTR_INFO,
      }));
    }

    return [];
  } catch (error) {
    console.error(`${formatDate(date)} 급식 조회 오류:`, error);
    // 급식이 없는 경우도 정상 응답으로 처리
    return [];
  }
}

/**
 * 날짜를 YYYY-MM-DD 형식으로 포맷
 */
export function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * 날짜를 요일과 함께 반환
 */
export function getDateWithDay(date) {
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const dayStr = days[date.getDay()];
  return `${formatDate(date)} (${dayStr})`;
}
