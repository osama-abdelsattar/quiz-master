import sfx from "./sfx.js";

export default class Quiz {
  constructor(category, difficulty, numberOfQuestions, playerName) {
    this.category = category;
    this.difficulty = difficulty;
    this.numberOfQuestions = numberOfQuestions;
    this.playerName = playerName;
    this.score = 0;
    this.questions = [];
    this.currentQuestionIndex = 0;
  }
  async getQuestions() {
    const api = `https://opentdb.com/api.php?${this.buildApiUrl()}`,
      res = await fetch(api),
      data = await res.json();
    if (data.response_code === 0) {
      this.questions = data.results;
      return this.questions;
    }
  }
  buildApiUrl() {
    const q = new URLSearchParams();
    q.append("amount", this.numberOfQuestions);
    q.append("difficulty", this.difficulty);
    if (this.category !== "") {
      q.append("category", this.category);
    }
    return q.toString();
  }
  incrementScore() {
    this.score++;
  }
  getCurrentQuestion() {
    return this.questions[this.currentQuestionIndex];
  }
  // Checks if this is the last question or not.
  nextQuestion() {
    this.currentQuestionIndex++;
    if (this.currentQuestionIndex < this.questions.length) {
      return true;
    }
  }
  getScorePercentage() {
    const result = (this.score / this.numberOfQuestions) * 100;
    return Math.round(result);
  }
  // Save current score in localStorage
  saveHighScore() {
    const highScores = this.getHighScores(),
      d = new Date().toLocaleDateString("en-GB"),
      newScore = {
        name: this.playerName,
        score: this.score,
        total: this.numberOfQuestions,
        percentage: this.getScorePercentage(),
        difficulty: this.difficulty,
        date: d,
      };
    highScores.push(newScore);
    const sortedHighScores = highScores.sort(
      (a, b) => b.percentage - a.percentage
    );
    localStorage.setItem("quizHighScores", JSON.stringify(sortedHighScores));
  }
  // Get high scores from localStorage to display
  getHighScores() {
    try {
      return JSON.parse(localStorage.getItem("quizHighScores")) || [];
    } catch (error) {
      return [];
    }
  }
  // Checks if the current score is high score
  isHighScore() {
    const highScores = this.getHighScores();
    if (highScores.length < 10) return true;
    return this.getScorePercentage() > highScores.at(-1).percentage;
  }
  endQuiz() {
    sfx.playVictory();
    const percentage = this.getScorePercentage(),
      isNew = this.isHighScore();
    if (isNew) {
      this.saveHighScore();
    }
    const highScores = this.getHighScores(),
      leaderShip =
        highScores.length !== 0
          ? `<div class="leaderboard">
          <h4 class="leaderboard-title">
            <i class="fa-solid fa-trophy"></i> Leaderboard
          </h4>
          <ul class="leaderboard-list">
            ${highScores
              .slice(0, 10)
              .map((highScore, i) => {
                let tier = "";
                switch (i) {
                  case 0:
                    tier = "gold";
                    break;
                  case 1:
                    tier = "silver";
                    break;
                  case 2:
                    tier = "bronze";
                    break;
                }
                return `
                <li class="leaderboard-item ${tier}">
                  <span class="leaderboard-rank">#${i + 1}</span>
                  <span class="leaderboard-name">${highScore.name}</span>
                  <span class="leaderboard-score">${
                    highScore.percentage
                  }%</span>
                </li>
              `;
              })
              .join("")}
          </ul>
        </div>`
          : "";

    return `
      <div class="game-card results-card">
        <h2 class="results-title">Quiz Complete!</h2>
        <p class="results-score-display">${this.score}/${
      this.numberOfQuestions
    }</p>
        <p class="results-percentage">${percentage}% Accuracy</p>
        
        ${
          isNew
            ? `
              <div class="new-record-badge">
                <i class="fa-solid fa-star"></i> New High Score!
              </div>
            `
            : ""
        }
        
        ${leaderShip}
        
        <div class="action-buttons">
          <button class="btn-restart">
            <i class="fa-solid fa-rotate-right"></i> Play Again
          </button>
        </div>
      </div>
    `;
  }
}
