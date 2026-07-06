# QuizMaster 🧠

QuizMaster is a responsive, arcade-styled trivia web application that challenges players across various categories and difficulty levels. Built entirely with vanilla front-end technologies, the project showcases strict adherence to Object-Oriented Programming (OOP) architectures and clean code practices.

## 🚀 Features

- **Asynchronous Data Fetching:** Integrates with the Open Trivia Database (OpenTDB API) to dynamically fetch tailored quiz sets based on user inputs.
- **Object-Oriented Architecture:** Completely modular codebase separating game logic (`Quiz.js`) from presentation/state logic (`Question.js`).
- **Programmatic Audio (Web Audio API):** Synthesizes live sound effects for actions like correct answers, errors, and countdown ticks directly via code without external media assets.
- **Interactive UI Components:** Custom-built accessible selection dropdowns and step controllers engineered from scratch for uniform styling.
- **Local Leaderboard System:** Dynamically tracks, saves, and ranks player accuracy scores using persistent browser storage, utilizing automated visual badges for top tiers.
- **Polished UX:** Fluid animations, live 15-second visual timers per question, defensive input validation, and immediate visual answer feedback.

## 🛠️ Tech Stack

- **Markup:** HTML5
- **Styling:** CSS3 (Custom properties, Flexbox/Grid layouts, custom arcade-neon animations)
- **Scripting:** Vanilla JavaScript (ES6+ Modules, Async/Await, Web Audio API)

## 📁 Architecture Overview

The project relies on clean separation of concerns:
- `index.js`: Orchestrates application startup, DOM binding, and form validation.
- `quiz.js`: Manages general game parameters, scores, and remote API URL construction.
- `question.js`: Controls individual question states, answer shuffling, rendering, and countdown timers.
- `sfx.js`: Generates oscillator-based synth audio feedback dynamically.
- `ui-controls.js`: Handles custom component styling, interactions, and dropdown triggers.
