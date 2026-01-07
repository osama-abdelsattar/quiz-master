import Quiz from "./quiz.js";
import Question from "./question.js";
import sfx from "./sfx.js";

// Get DOM Elements
const quizOptionsForm = document.querySelector("#quizOptions"),
  playerNameInput = document.querySelector("#playerName"),
  categoryInput = document.querySelector("#categoryMenu"),
  difficultyOptions = document.querySelector("#difficultyOptions"),
  questionsNumber = document.querySelector("#questionsNumber"),
  startQuizBtn = document.querySelector("#startQuiz"),
  questionsContainer = document.querySelector(".questions-container");
let currentQuiz = null;

// Functions
function showLoading() {
  questionsContainer.innerHTML = `
    <div class="loading-overlay">
      <div class="loading-spinner"></div>
      <p class="loading-text">Loading Questions...</p>
    </div>
  `;
}
function hideLoading() {
  const loadingOverlay = document.querySelector(".loading-overlay");
  if (loadingOverlay) {
    loadingOverlay.remove();
  }
}
// Error in API
function showError(message) {
  questionsContainer.innerHTML = `
    <div class="game-card error-card">
      <div class="error-icon">
        <i class="fa-solid fa-triangle-exclamation"></i>
      </div>
      <h3 class="error-title">Oops! Something went wrong</h3>
      <p class="error-message">${message}</p>
      <button class="btn-play retry-btn">
        <i class="fa-solid fa-rotate-right"></i> Try Again
      </button>
    </div>
  `;
  const restartBtn = document.querySelector(".retry-btn");
  restartBtn.addEventListener("click", resetToStart);
}
function validateForm() {
  let obj = {
    isValid: true,
    error: null,
  };
  if (questionsNumber.value !== null) {
    if (questionsNumber.value <= 50) {
      if (questionsNumber.value >= 1) {
        return obj;
      } else {
        obj.isValid = false;
        obj.error = "Minimum 1 question required.";
        return obj;
      }
    } else {
      obj.isValid = false;
      obj.error = "Maximum 50 question allowed.";
      return obj;
    }
  } else {
    obj.isValid = false;
    obj.error = "Please enter the number of questions.";
    return obj;
  }
}
// Error in validation
function showFormError(message) {
  const error = document.createElement("div");
  error.setAttribute("class", "form-error");
  error.innerHTML = message;
  startQuizBtn.before(error);
  setTimeout(() => {
    quizOptionsForm.removeChild(error);
  }, 3000);
}
function resetToStart() {
  questionsContainer.innerHTML = "";
  playerNameInput.value = "";
  categoryInput.value = "";
  difficultyOptions.value = "easy";
  questionsNumber.value = "10";
  quizOptionsForm.classList.remove("hidden");
  currentQuiz = null;
}
async function startQuiz() {
  if (!validateForm().isValid) {
    showFormError(validateForm().error);
    return;
  }
  sfx.init();
  const playerName = playerNameInput.value || "Player",
    category = categoryInput.value,
    difficulty = difficultyOptions.value,
    qNum = questionsNumber.value;
  currentQuiz = new Quiz(category, difficulty, qNum, playerName);
  quizOptionsForm.classList.add("hidden");
  showLoading();
  try {
    await currentQuiz.getQuestions();
    hideLoading();
    if (currentQuiz.questions.length !== 0) {
      const question = new Question(
        currentQuiz,
        questionsContainer,
        resetToStart
      );
      question.displayQuestion();
    }
  } catch {
    hideLoading();
    showError("Failed to get data. Please try reloading.");
  }
}

// Listeners
startQuizBtn.addEventListener("click", startQuiz);
questionsNumber.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    startQuiz();
  }
});
