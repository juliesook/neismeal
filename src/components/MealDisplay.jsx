import { getDateWithDay } from "../api/neisApi";
import "./MealDisplay.css";

export default function MealDisplay({ meals }) {
  if (!meals || Object.keys(meals).length === 0) {
    return (
      <section className="meal-section">
        <div className="no-meal">
          <p>선택한 주에 급식 정보가 없습니다.</p>
        </div>
      </section>
    );
  }

  const daysOfWeek = ["월", "화", "수", "목", "금"];
  const dates = Object.keys(meals).sort();

  return (
    <section className="meal-section">
      <h2 className="meal-title">주간 중식 메뉴</h2>
      <div className="meals-grid">
        {dates.map((date, index) => {
          const mealList = meals[date];
          const dayName = daysOfWeek[index] || "";

          return (
            <div key={date} className="meal-day-card">
              <div className="meal-day-header">
                <h3 className="meal-day-title">{dayName}요일</h3>
                <p className="meal-date">{date}</p>
              </div>
              <div className="meal-day-content">
                {mealList && mealList.length > 0 ? (
                  <div className="meal-items">
                    {mealList.map((meal, idx) => (
                      <div key={idx} className="meal-item">
                        <p className="menu-text">
                          {meal.menu.split(/<br\s*\/?>/gi).map((line, i, arr) => (
                            <span key={i}>
                              {line}
                              {i < arr.length - 1 && <br />}
                            </span>
                          ))}
                        </p>
                        {meal.calorieInfo && (
                          <p className="meal-info">
                            <span className="info-label">칼로리:</span>
                            {meal.calorieInfo}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="no-menu">급식 정보 없음</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
