const categories = [
  {
    id: "school",
    name: "Школа и школьная жизнь",
    icon: "🏫",
    tint: "#e9f4ff",
    words: [
      ["ШКОЛА", "🏫"],
      ["ШКОЛЬНЫЙ ДВОР", "🏫🌳"],
      ["ДОРОЖКА", "🛤️"],
      ["ПЛОЩАДКА", "🛝"],
      ["ДРУЗЬЯ", "🧒👧"],
      ["ЗНАНИЯ", "📚"],
    ],
  },
  {
    id: "family",
    name: "Семья",
    icon: "👨‍👩‍👧",
    tint: "#fff0e6",
    words: [
      ["МАМА", "👩"],
      ["ПАПА", "👨"],
    ],
  },
  {
    id: "nature",
    name: "Природа и погода",
    icon: "🌦️",
    tint: "#eaf7ed",
    words: [
      ["СОЛНЦЕ", "☀️"],
      ["СОЛНЫШКО", "🌞"],
      ["НЕБО", "🌤️"],
      ["ОБЛАКО", "☁️"],
      ["ВЕТЕР", "🍃"],
      ["ДОЖДЬ", "🌧️"],
      ["СНЕГ", "❄️"],
      ["ОСЕНЬ", "🍂"],
      ["ВЕСНА", "🌷"],
      ["ЛИСТЬЯ", "🍃"],
      ["ДЕРЕВЬЯ", "🌳"],
      ["ТРАВА", "🌱"],
    ],
  },
  {
    id: "feelings",
    name: "Эмоции и состояние",
    icon: "😊",
    tint: "#ffeaf1",
    words: [
      ["ВЕСЁЛЫЙ", "😄"],
      ["ГРУСТНЫЙ", "😢"],
      ["ЗЛОЙ", "😠"],
      ["УСТАЛЫЙ", "🥱"],
    ],
  },
  {
    id: "body",
    name: "Части тела",
    icon: "👀",
    tint: "#f1edff",
    words: [
      ["ГЛАЗА", "👀"],
      ["НОС", "👃"],
      ["УШИ", "👂"],
    ],
  },
  {
    id: "fruit",
    name: "Фрукты",
    icon: "🍎",
    tint: "#fff0d6",
    words: [
      ["ЯБЛОКО", "🍎"],
      ["ГРУША", "🍐"],
      ["БАНАН", "🍌"],
    ],
  },
  {
    id: "vegetables",
    name: "Овощи",
    icon: "🥕",
    tint: "#fff1e3",
    words: [
      ["ОГУРЕЦ", "🥒"],
      ["МОРКОВКА", "🥕"],
      ["КАБАЧОК", "🥒"],
      ["ТЫКВА", "🎃"],
      ["РЕДИС", "🌿🔴"],
      ["ЦВЕТНАЯ КАПУСТА", "🥦"],
      ["СЛАДКИЙ ПЕРЕЦ", "🫑"],
      ["ЛУК", "🧅"],
      ["СВЁКЛА", "🟣🌿"],
      ["РЕПА", "⚪🌱"],
    ],
  },
  {
    id: "animals",
    name: "Животные",
    icon: "🐾",
    tint: "#f2f1e8",
    words: [
      ["КОШКА", "🐈"],
      ["СОБАКА", "🐕"],
      ["КОРОВА", "🐄"],
      ["ЗАЯЦ", "🐇"],
      ["КОЗА", "🐐"],
      ["ЛОШАДЬ", "🐎"],
      ["ГУСЬ", "🪿"],
      ["КРОЛИК", "🐰"],
    ],
  },
].map((category) => ({
  ...category,
  questions: category.words.map(([word, picture]) => ({
    word,
    picture,
    categoryId: category.id,
  })),
}));

const selectedCategories = new Set(categories.map((category) => category.id));
const homeScreen = document.querySelector("#home-screen");
const gameScreen = document.querySelector("#game-screen");
const resultsScreen = document.querySelector("#results-screen");
const categoryList = document.querySelector("#category-list");
const categoryHint = document.querySelector("#category-hint");
const startButton = document.querySelector("#start-button");
const allCategoriesButton = document.querySelector("#all-categories");
const roundCategory = document.querySelector("#round-category");
const levelLabel = document.querySelector("#level-label");
const questionNumber = document.querySelector("#question-number");
const questionTotal = document.querySelector("#question-total");
const scoreElement = document.querySelector("#score");
const progressTrack = document.querySelector("#progress-track");
const progressFill = document.querySelector("#progress-fill");
const questionPrompt = document.querySelector("#question-prompt");
const picture = document.querySelector("#picture");
const wordPreview = document.querySelector("#word-preview");
const puzzle = document.querySelector("#puzzle");
const letterSlots = document.querySelector("#letter-slots");
const letterBank = document.querySelector("#letter-bank");
const feedbackElement = document.querySelector("#feedback");
const checkButton = document.querySelector("#check-button");
const nextButton = document.querySelector("#next-button");
const repeatButton = document.querySelector("#repeat-button");
const audioStatus = document.querySelector("#audio-status");
const rulesDialog = document.querySelector("#rules-dialog");

let round = [];
let currentQuestion = 0;
let score = 0;
let selectedLetters = [];
let questionTimer;
let answered = false;

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function getLevel(question) {
  if (question.word.includes(" ")) return 4;
  if (question.word.length <= 4) return 1;
  if (question.word.length <= 6) return 2;
  return 3;
}

function getAvailableQuestions() {
  return categories
    .filter((category) => selectedCategories.has(category.id))
    .flatMap((category) => category.questions);
}

function formatQuestionCount(count) {
  const lastTwoDigits = count % 100;
  const lastDigit = count % 10;
  const word =
    lastTwoDigits >= 11 && lastTwoDigits <= 14
      ? "заданий"
      : lastDigit === 1
        ? "задание"
        : lastDigit >= 2 && lastDigit <= 4
          ? "задания"
          : "заданий";
  return `${count} ${word}`;
}

function updateCategorySelection() {
  categoryList.querySelectorAll(".category-card").forEach((button) => {
    button.setAttribute("aria-pressed", String(selectedCategories.has(button.dataset.category)));
  });
  const allSelected = selectedCategories.size === categories.length;
  allCategoriesButton.setAttribute("aria-pressed", String(allSelected));
  startButton.disabled = selectedCategories.size === 0;
  categoryHint.classList.toggle("is-warning", selectedCategories.size === 0);
  const availableCount = getAvailableQuestions().length;

  if (selectedCategories.size === 0) {
    categoryHint.textContent = "Выбери хотя бы одну тему, чтобы начать.";
  } else if (allSelected) {
    categoryHint.textContent = `Выбраны все темы. В игре будет ${formatQuestionCount(availableCount)}.`;
  } else {
    categoryHint.textContent = `Выбрано тем: ${selectedCategories.size}. В игре будет ${formatQuestionCount(availableCount)}.`;
  }
}

function renderCategories() {
  categoryList.replaceChildren(
    ...categories.map((category) => {
      const button = document.createElement("button");
      button.className = "category-card";
      button.type = "button";
      button.dataset.category = category.id;
      button.setAttribute("aria-pressed", "true");
      button.style.setProperty("--category-tint", category.tint);

      const icon = document.createElement("span");
      icon.className = "category-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = category.icon;

      const name = document.createElement("span");
      name.className = "category-name";
      name.textContent = category.name;

      const check = document.createElement("span");
      check.className = "category-check";
      check.setAttribute("aria-hidden", "true");
      check.textContent = "✓";
      button.append(icon, name, check);
      button.addEventListener("click", () => {
        if (selectedCategories.has(category.id)) selectedCategories.delete(category.id);
        else selectedCategories.add(category.id);
        updateCategorySelection();
      });
      return button;
    }),
  );
  updateCategorySelection();
}

function speakCurrentWord() {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    audioStatus.textContent = "Звук недоступен в этом браузере.";
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(round[currentQuestion].word.toLocaleLowerCase("ru-RU"));
  utterance.lang = "ru-RU";
  utterance.rate = 0.82;
  utterance.pitch = 1.05;
  utterance.onerror = () => {
    audioStatus.textContent = "Не получилось произнести слово. Нажми «Повторить слово».";
  };
  audioStatus.textContent = "";
  window.speechSynthesis.speak(utterance);
}

function startRound() {
  const availableQuestions = getAvailableQuestions();
  if (availableQuestions.length === 0) {
    categoryHint.textContent = "Выбери хотя бы одну тему, чтобы начать.";
    categoryHint.classList.add("is-warning");
    return;
  }

  window.clearTimeout(questionTimer);
  const groupedQuestions = [1, 2, 3, 4].map((level) =>
    shuffle(availableQuestions.filter((question) => getLevel(question) === level)),
  );
  round = groupedQuestions.flat();
  currentQuestion = 0;
  score = 0;
  homeScreen.hidden = true;
  resultsScreen.hidden = true;
  gameScreen.hidden = false;
  scoreElement.textContent = "0";
  questionTotal.textContent = String(round.length);
  progressTrack.setAttribute("aria-valuemax", String(round.length));
  const chosenNames = categories
    .filter((category) => selectedCategories.has(category.id))
    .map((category) => category.name);
  roundCategory.textContent =
    selectedCategories.size === categories.length ? "Все темы" : chosenNames.join(" · ");
  renderQuestion();
}

function renderSlots(question) {
  let letterIndex = 0;
  const groups = question.word.split(" ").map((word) => {
    const group = document.createElement("span");
    group.className = "letter-word";
    [...word].forEach(() => {
      const index = letterIndex;
      const slot = document.createElement("button");
      slot.className = "letter-slot";
      slot.type = "button";
      slot.dataset.index = String(index);
      slot.setAttribute("aria-label", `Ячейка ${index + 1}`);
      slot.addEventListener("click", () => removeLetter(index));
      group.append(slot);
      letterIndex += 1;
    });
    return group;
  });
  letterSlots.replaceChildren(...groups);
}

function renderPuzzle() {
  const question = round[currentQuestion];
  selectedLetters = [];
  renderSlots(question);
  const tiles = shuffle([...question.word.replaceAll(" ", "")]).map((letter, index) => {
    const tile = document.createElement("button");
    tile.className = "letter-tile";
    tile.type = "button";
    tile.textContent = letter;
    tile.dataset.index = String(index);
    tile.addEventListener("click", () => addLetter(index));
    return tile;
  });
  letterBank.replaceChildren(...tiles);
  checkButton.disabled = true;
  checkButton.hidden = false;
  nextButton.hidden = true;
  feedbackElement.textContent = "";
  feedbackElement.className = "feedback";
  puzzle.hidden = false;
}

function renderQuestion() {
  window.clearTimeout(questionTimer);
  window.speechSynthesis?.cancel();
  const question = round[currentQuestion];
  const level = getLevel(question);

  answered = false;
  questionNumber.textContent = String(currentQuestion + 1);
  levelLabel.textContent = `Уровень ${level} · ${
    level === 1 ? "Короткое слово" : level === 2 ? "Слово средней длины" : level === 3 ? "Длинное слово" : "Два слова"
  }`;
  questionPrompt.textContent = "Посмотри и послушай!";
  picture.textContent = question.picture;
  picture.setAttribute("aria-label", "Картинка к слову");
  wordPreview.textContent = question.word;
  wordPreview.hidden = false;
  puzzle.hidden = true;
  feedbackElement.textContent = "";
  feedbackElement.className = "feedback";
  nextButton.hidden = true;
  audioStatus.textContent = "";
  progressTrack.setAttribute("aria-valuenow", String(currentQuestion));
  progressFill.style.width = `${(currentQuestion / round.length) * 100}%`;
  speakCurrentWord();
  questionTimer = window.setTimeout(() => {
    wordPreview.textContent = "";
    wordPreview.hidden = true;
    questionPrompt.textContent = "Собери слово из букв!";
    renderPuzzle();
  }, 4000);
}

function updateLetterSlots() {
  letterSlots.querySelectorAll(".letter-slot").forEach((slot) => {
    const index = Number(slot.dataset.index);
    const letter = selectedLetters.find((item) => item.slotIndex === index);
    slot.textContent = letter ? letter.value : "";
    slot.classList.toggle("is-filled", Boolean(letter));
    slot.setAttribute("aria-label", letter ? `Убрать букву ${letter.value}` : `Ячейка ${index + 1}`);
  });
  letterBank.querySelectorAll(".letter-tile").forEach((tile) => {
    const isSelected = selectedLetters.some((letter) => letter.tileIndex === Number(tile.dataset.index));
    tile.disabled = isSelected || answered;
  });
  checkButton.disabled =
    selectedLetters.length !== round[currentQuestion].word.replaceAll(" ", "").length || answered;
}

function addLetter(tileIndex) {
  if (answered || selectedLetters.some((letter) => letter.tileIndex === tileIndex)) return;
  const slotIndex = selectedLetters.length;
  selectedLetters.push({
    tileIndex,
    slotIndex,
    value: letterBank.querySelector(`[data-index="${tileIndex}"]`).textContent,
  });
  feedbackElement.textContent = "";
  feedbackElement.className = "feedback";
  updateLetterSlots();
}

function removeLetter(slotIndex) {
  if (answered) return;
  selectedLetters = selectedLetters
    .filter((letter) => letter.slotIndex !== slotIndex)
    .map((letter, index) => ({ ...letter, slotIndex: index }));
  feedbackElement.textContent = "";
  feedbackElement.className = "feedback";
  updateLetterSlots();
}

function checkAnswer() {
  if (answered || checkButton.disabled) return;
  const answer = [...selectedLetters]
    .sort((first, second) => first.slotIndex - second.slotIndex)
    .map((letter) => letter.value)
    .join("");
  const correctAnswer = round[currentQuestion].word.replaceAll(" ", "");

  if (answer !== correctAnswer) {
    feedbackElement.textContent = "Попробуй ещё раз!";
    feedbackElement.className = "feedback incorrect";
    return;
  }

  answered = true;
  score += 1;
  scoreElement.textContent = String(score);
  feedbackElement.textContent = "Молодец! Правильно!";
  feedbackElement.className = "feedback correct";
  updateLetterSlots();
  progressTrack.setAttribute("aria-valuenow", String(currentQuestion + 1));
  progressFill.style.width = `${((currentQuestion + 1) / round.length) * 100}%`;
  nextButton.textContent = currentQuestion === round.length - 1 ? "Завершить игру" : "Дальше";
  nextButton.hidden = false;
  nextButton.focus();
}

function showResults() {
  gameScreen.hidden = true;
  resultsScreen.hidden = false;
  document.querySelector("#final-score").textContent = String(score);
  document.querySelector("#final-total").textContent = String(round.length);
  document.querySelector("#replay-button").focus();
}

function showHome() {
  window.clearTimeout(questionTimer);
  window.speechSynthesis?.cancel();
  gameScreen.hidden = true;
  resultsScreen.hidden = true;
  homeScreen.hidden = false;
}

startButton.addEventListener("click", startRound);
allCategoriesButton.addEventListener("click", () => {
  if (selectedCategories.size === categories.length) selectedCategories.clear();
  else categories.forEach((category) => selectedCategories.add(category.id));
  updateCategorySelection();
});
checkButton.addEventListener("click", checkAnswer);
nextButton.addEventListener("click", () => {
  if (!answered) return;
  currentQuestion += 1;
  if (currentQuestion === round.length) {
    showResults();
    return;
  }
  renderQuestion();
});
repeatButton.addEventListener("click", speakCurrentWord);
document.querySelector("#home-button").addEventListener("click", showHome);
document.querySelector("#result-home-button").addEventListener("click", showHome);
document.querySelector("#replay-button").addEventListener("click", startRound);
document.querySelector("#rules-button").addEventListener("click", () => rulesDialog.showModal());
document.querySelector("#close-rules").addEventListener("click", () => rulesDialog.close());
document.querySelector("#got-it-button").addEventListener("click", () => rulesDialog.close());
document.querySelector(".brand").addEventListener("click", (event) => {
  event.preventDefault();
  showHome();
});

renderCategories();
