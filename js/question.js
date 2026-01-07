import sfx from "./sfx.js";

export default class Question {
  constructor(quiz, container, onQuizEnd) {
    this.quiz = quiz;
    this.container = container;
    this.onQuizEnd = onQuizEnd;
    this.questionData = quiz.getCurrentQuestion();
    this.index = quiz.currentQuestionIndex;
    this.question = this.decodeHtml(this.questionData.question);
    this.correctAnswer = this.decodeHtml(this.questionData.correct_answer);
    this.category = this.decodeHtml(this.questionData.category);
    this.wrongAnswers = this.questionData.incorrect_answers.map((x) =>
      this.decodeHtml(x)
    );
    this.allAnswers = this.shuffleAnswers();
    this.answered = false;
    this.timerInterval = null;
    this.timeRemaining = 15;
  }
  // Decode characters like "&amp;" to "&"
  decodeHtml(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.documentElement.textContent;
  }
  shuffleAnswers() {
    let allAnswers = [...this.wrongAnswers, this.correctAnswer];
    for (let i = allAnswers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allAnswers[i], allAnswers[j]] = [allAnswers[j], allAnswers[i]];
    }
    return allAnswers;
  }
  getProgress() {
    return Math.round(((this.index + 1) / this.quiz.numberOfQuestions) * 100);
  }
  displayQuestion() {
    const questionCard = `
      <div class="game-card question-card">
        <div class="xp-bar-container">
          <div class="xp-bar-header">
            <span class="xp-label"><i class="fa-solid fa-bolt"></i> Progress</span>
            <span class="xp-value">
              Question ${this.index + 1}/${this.quiz.numberOfQuestions}
            </span>
          </div>
          <div class="xp-bar">
            <div class="xp-bar-fill" style="width: ${this.getProgress()}%"></div>
          </div>
        </div>
        <div class="stats-row">
          <div class="stat-badge category">
            <i class="fa-solid fa-bookmark"></i>
            <span>${this.category}</span>
          </div>
          <div class="stat-badge difficulty ${this.quiz.difficulty}">
            <i class="fa-solid fa-face-smile"></i>
            <span>${this.quiz.difficulty}</span>
          </div>
          <div class="stat-badge timer">
            <i class="fa-solid fa-stopwatch"></i>
            <span class="timer-value">${this.timeRemaining}</span>s
          </div>
          <div class="stat-badge counter">
            <i class="fa-solid fa-gamepad"></i>
            <span>${this.index + 1}/${this.quiz.numberOfQuestions}</span>
          </div>
        </div>
        <h2 class="question-text">${this.question}</h2>
        <div class="answers-grid">
        ${this.allAnswers
          .map(
            (answer, i) => `
            <button class="answer-btn" data-answer="${answer}">
              <span class="answer-key">${i + 1}</span>
              <span class="answer-text">${answer}</span>
            </button>
          `
          )
          .join("\n")}
        </div>
        <p class="keyboard-hint">
          <i class="fa-regular fa-keyboard"></i> Press 1-${
            this.allAnswers.length
          } to select
        </p>
        <div class="score-panel">
          <div class="score-item">
            <div class="score-item-label">Score</div>
            <div class="score-item-value">${this.quiz.score}</div>
          </div>
        </div>
      </div>
    `;
    this.container.innerHTML = questionCard;
    this.addEventListeners();
    this.startTimer();
  }
  // Keyboard & Clicks
  addEventListeners() {
    const answerBtns = document.querySelectorAll(".answer-btn");
    answerBtns.forEach((btn, i) => {
      btn.addEventListener("click", () => {
        this.checkAnswer(btn);
      });
    });
    // Keyboard Support
    this.kbListeners = (e) => {
      const answerKeys = [];
      // Define answer keys based on num of answers
      for (let i = 0; i < answerBtns.length; i++) {
        answerKeys.push(String(i + 1));
      }
      if (answerKeys.includes(e.key)) {
        this.checkAnswer(answerBtns[Number(e.key) - 1]);
      }
    };
    document.addEventListener("keydown", this.kbListeners);
  }
  removeEventListeners() {
    document.removeEventListener("keydown", this.kbListeners);
    this.kbListeners = null;
  }
  startTimer() {
    const timerDisplay = document.querySelector(".timer-value"),
      timerContainer = document.querySelector(".stat-badge.timer");
    this.timerInterval = setInterval(() => {
      this.timeRemaining--;
      sfx.playTimerTick();
      timerDisplay.innerHTML = this.timeRemaining;
      if (this.timeRemaining <= 5) {
        timerContainer.classList.add("warning");
        sfx.playWarning();
      }
      if (this.timeRemaining <= 0) {
        this.stopTimer();
        if (!this.answered) {
          sfx.playTimeUp();
          this.handleTimeUp();
        }
      }
    }, 1000);
  }
  stopTimer() {
    clearInterval(this.timerInterval);
    this.timerInterval = null;
  }
  // What to do when the time is up.
  handleTimeUp() {
    this.answered = true;
    this.removeEventListeners();
    const answers = document.querySelectorAll(".answer-btn");
    answers.forEach((answer) => {
      if (answer.dataset.answer === this.correctAnswer) {
        answer.classList.add("correct");
      } else {
        answer.classList.add("disabled");
      }
    });
    const timeIsUp = document.createElement("div"),
      score = document.querySelector(".score-panel");
    timeIsUp.setAttribute("class", "time-up-message");
    timeIsUp.innerHTML = `<i class="fa-solid fa-clock"></i> TIME'S UP!`;
    score.before(timeIsUp);
    this.animateQuestion(500);
  }
  checkAnswer(choiceElement) {
    if (this.answered) {
      return "early";
    }
    this.answered = true;
    this.stopTimer();
    const answer = choiceElement.dataset.answer;
    if (answer.toLowerCase() === this.correctAnswer.toLowerCase()) {
      choiceElement.classList.add("correct");
      sfx.playCorrect();
      this.quiz.incrementScore();
    } else {
      choiceElement.classList.add("wrong");
      sfx.playWrong();
      this.highlightCorrectAnswer();
    }
    const allChoices = document.querySelectorAll(".answer-btn");
    allChoices.forEach((btn) => {
      if (btn !== choiceElement) {
        btn.classList.add("disabled");
      }
    });
    this.animateQuestion(500);
  }
  highlightCorrectAnswer() {
    const allChoices = document.querySelectorAll(".answer-btn");
    allChoices.forEach((btn) => {
      if (btn.dataset.answer === this.correctAnswer) {
        btn.classList.add("correct-reveal");
      }
    });
  }
  getNextQuestion() {
    if (this.quiz.nextQuestion()) {
      const nextQuestion = new Question(
        this.quiz,
        this.container,
        this.onQuizEnd
      );
      nextQuestion.displayQuestion();
    } else {
      this.container.innerHTML = this.quiz.endQuiz();
      const playAgain = document.querySelector(".btn-restart");
      playAgain.addEventListener("click", () => {
        playAgain.classList.add("loading");
        playAgain.innerHTML = '<i class="fa-solid fa-spinner"></i> Loading...';
        setTimeout(() => {
          this.onQuizEnd();
        }, 500);
      });
    }
  }
  animateQuestion(duration) {
    setTimeout(() => {
      const questionCard = this.container.querySelector(".question-card");
      questionCard.classList.add("exit");
      setTimeout(() => {
        this.getNextQuestion();
      }, duration);
    }, 1500);
  }
}
