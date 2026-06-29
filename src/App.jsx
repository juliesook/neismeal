import { useState } from "react";
import { provinceData } from "./data/provinceData";
import { searchSchools, getWeeklyMealInfo } from "./api/neisApi";
import MealDisplay from "./components/MealDisplay";
import "./App.css";

function App() {
  const [selectedProvince, setSelectedProvince] = useState("");
  const [schoolNameInput, setSchoolNameInput] = useState("");
  const [schools, setSchools] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [meals, setMeals] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchError, setSearchError] = useState("");

  const handleSearchSchools = async () => {
    if (!selectedProvince) {
      setSearchError("시도교육청을 선택해주세요");
      return;
    }
    if (!schoolNameInput.trim()) {
      setSearchError("학교명을 입력해주세요");
      return;
    }

    setLoading(true);
    setSearchError("");
    try {
      const results = await searchSchools(selectedProvince, schoolNameInput);
      if (results.length === 0) {
        setSearchError("검색 결과가 없습니다");
        setSchools([]);
      } else {
        setSchools(results);
      }
    } catch (err) {
      setSearchError(`학교 검색 실패: ${err.message}`);
      setSchools([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSchool = (school) => {
    setSelectedSchool(school);
    setSearchError("");
  };

  const handleSearch = async () => {
    if (!selectedProvince) {
      setError("시도교육청을 선택해주세요");
      return;
    }
    if (!selectedSchool) {
      setError("학교를 선택해주세요");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const baseDate = new Date(selectedDate);
      const mealData = await getWeeklyMealInfo(selectedProvince, selectedSchool.code, baseDate);
      setMeals(mealData);
    } catch (err) {
      setError(`급식 조회 실패: ${err.message}`);
      setMeals(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>학교 급식 조회</h1>
        <p className="subtitle">NEIS Open API</p>
      </header>

      <div className="container">
        <section className="search-section">
          <div className="form-group">
            <label htmlFor="province">시도교육청</label>
            <select
              id="province"
              value={selectedProvince}
              onChange={(e) => {
                setSelectedProvince(e.target.value);
                setSchools([]);
                setSelectedSchool(null);
                setSchoolNameInput("");
              }}
              className="form-control"
            >
              <option value="">선택하세요</option>
              {provinceData.map((province) => (
                <option key={province.code} value={province.code}>
                  {province.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="schoolSearch">학교명</label>
            <div className="school-search-container">
              <input
                id="schoolSearch"
                type="text"
                placeholder="학교명을 입력하세요"
                value={schoolNameInput}
                onChange={(e) => setSchoolNameInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearchSchools()}
                className="form-control"
                disabled={!selectedProvince}
              />
              <button
                onClick={handleSearchSchools}
                disabled={!selectedProvince || !schoolNameInput.trim()}
                className="btn-search"
              >
                검색
              </button>
            </div>
            {searchError && <div className="error-message">{searchError}</div>}
            {schools.length > 0 && (
              <div className="schools-list">
                {schools.map((school) => (
                  <div
                    key={school.code}
                    className={`school-item ${selectedSchool?.code === school.code ? "selected" : ""}`}
                    onClick={() => handleSelectSchool(school)}
                  >
                    <span className="school-name">{school.name}</span>
                    <span className="school-code">({school.code})</span>
                  </div>
                ))}
              </div>
            )}
            {selectedSchool && (
              <div className="selected-school">
                <span>✓ 선택됨: {selectedSchool.name}</span>
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="baseDate">조회 기준일</label>
            <input
              id="baseDate"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="form-control"
            />
          </div>

          <button
            onClick={handleSearch}
            disabled={loading || !selectedSchool}
            className="btn-primary"
          >
            {loading ? "조회 중..." : "조회"}
          </button>

          {error && <div className="error-message error-large">{error}</div>}
        </section>

        {meals && <MealDisplay meals={meals} />}
      </div>
    </div>
  );
}

export default App;
