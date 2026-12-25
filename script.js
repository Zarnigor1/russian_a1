const categories = [
  {
    id: "taste",
    name: "Вкус и еда",
    icon: "🍋",
    tint: "#fff0d6",
    words: [
      ["вкусный", "mazali"],
      ["сладкий", "shirin"],
      ["кислый", "nordon"],
      ["солёный", "sho‘r"],
      ["терпкий", "taxir"],
      ["горький", "achchiq"],
      ["горько-кислый", "achchiq-nordon"],
      ["пресный", "bemaza"],
      ["нежный", "mayin"],
      ["нежирный", "yog‘siz"],
    ],
  },
  {
    id: "position",
    name: "Где находится?",
    icon: "📍",
    tint: "#f0e9ff",
    words: [
      ["над", "tepasida"],
      ["под", "tagida"],
      ["возле", "yonida"],
      ["рядом с", "yaqinida"],
      ["между", "orasida"],
    ],
  },
  {
    id: "outdoors",
    name: "Школьный двор и природа",
    icon: "🌳",
    tint: "#e9f4ff",
    words: [
      ["школьный двор", "maktab hovlisi"],
      ["небо", "osmon"],
      ["облако", "bulut"],
      ["ветер", "shamol"],
      ["дерево", "daraxt"],
      ["трава", "o‘t"],
      ["дорожка", "yo‘lak"],
      ["площадка", "o‘yin maydonchasi"],
      ["снег", "qor"],
    ],
  },
  {
    id: "animals",
    name: "Животные",
    icon: "🐾",
    tint: "#fff1dc",
    words: [
      ["олень", "bug‘u"],
      ["белка", "olmaxon"],
      ["курица", "tovuq"],
      ["коза", "echki"],
      ["лошадь", "ot"],
    ],
  },
  {
    id: "feelings",
    name: "Настроение",
    icon: "😊",
    tint: "#ffeaf1",
    words: [
      ["весёлый", "xursand"],
      ["грустный", "xafa"],
      ["злой", "jahldor"],
      ["усталый", "charchagan"],
    ],
  },
].map((category) => ({
  ...category,
  questions: category.words.map(([word, translation]) => ({
    word,
    translation,
    categoryId: category.id,
  })),
}));

const maxQuestionCount = 15;
const selectedCategories = new Set(categories.map((category) => category.id));
const homeScreen = document.querySelector("#home-screen");
const gameScreen = document.querySelector("#game-screen");
const resultsScreen = document.querySelector("#results-screen");
const categoryList = document.querySelector("#category-list");
const categoryHint = document.querySelector("#category-hint");
const startButton = document.querySelector("#start-button");
const allCategoriesButton = document.querySelector("#all-categories");
const roundCategory = document.querySelector("#round-category");
const questionNumber = document.querySelector("#question-number");
const questionTotal = document.querySelector("#question-total");
const scoreElement = document.querySelector("#score");
const progressTrack = document.querySelector("#progress-track");
const progressFill = document.querySelector("#progress-fill");
const questionPrompt = document.querySelector("#question-prompt");
const picture = document.querySelector("#picture");
const questionCard = document.querySelector(".question-card");
const optionsElement = document.querySelector("#options");
const feedbackElement = document.querySelector("#feedback");
const nextButton = document.querySelector("#next-button");
const rulesDialog = document.querySelector("#rules-dialog");

let round = [];
let currentQuestion = 0;
let score = 0;
let answered = false;

function getAvailableQuestions() {
  return categories
    .filter((category) => selectedCategories.has(category.id))
    .flatMap((category) => category.questions);
}

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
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

function updateCategorySelection() {
  categoryList.querySelectorAll(".category-card").forEach((button) => {
    button.setAttribute("aria-pressed", String(selectedCategories.has(button.dataset.category)));
  });
  const allSelected = selectedCategories.size === categories.length;
  allCategoriesButton.setAttribute("aria-pressed", String(allSelected));
  startButton.disabled = selectedCategories.size === 0;
  categoryHint.classList.toggle("is-warning", selectedCategories.size === 0);
  const availableCount = getAvailableQuestions().length;
  const roundCount = Math.min(availableCount, maxQuestionCount);

  if (selectedCategories.size === 0) {
    categoryHint.textContent = "Выбери хотя бы одну тему, чтобы начать.";
  } else if (allSelected) {
    categoryHint.textContent = `Выбраны все темы. В раунде будет ${roundCount} вопросов.`;
  } else {
    categoryHint.textContent = `Выбрано тем: ${selectedCategories.size}. В раунде будет ${roundCount} вопросов.`;
  }
}

function startRound() {
  const availableQuestions = getAvailableQuestions();
  if (availableQuestions.length === 0) {
    categoryHint.textContent = "Выбери хотя бы одну тему, чтобы начать.";
    categoryHint.classList.add("is-warning");
    return;
  }

  round = shuffle(availableQuestions).slice(0, maxQuestionCount);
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

function renderQuestion() {
  const question = round[currentQuestion];
  const distractors = shuffle(
    categories
      .find((category) => category.id === question.categoryId)
      .questions.filter((candidate) => candidate !== question),
  ).slice(0, 2);
  const choices = shuffle([question, ...distractors]);

  answered = false;
  questionNumber.textContent = String(currentQuestion + 1);
  questionPrompt.textContent = "Выбери перевод слова:";
  picture.replaceChildren();
  const word = document.createElement("span");
  word.className = "word-card-text";
  word.textContent = question.word;
  picture.append(word);

  feedbackElement.textContent = "";
  feedbackElement.className = "feedback";
  nextButton.hidden = true;
  progressTrack.setAttribute("aria-valuenow", String(currentQuestion));
  progressFill.style.width = `${(currentQuestion / round.length) * 100}%`;
  optionsElement.replaceChildren(
    ...choices.map((choice) => {
      const button = document.createElement("button");
      button.className = "option";
      button.type = "button";
      button.textContent = choice.translation;
      button.addEventListener("click", () => selectAnswer(button, choice, question));
      return button;
    }),
  );
}

function selectAnswer(button, choice, question) {
  if (answered) return;

  if (choice !== question) {
    button.classList.add("incorrect");
    feedbackElement.textContent = "Попробуй ещё раз!";
    feedbackElement.className = "feedback incorrect";
    return;
  }

  answered = true;
  score += 1;
  scoreElement.textContent = String(score);
  button.classList.add("correct");
  optionsElement.querySelectorAll("button").forEach((option) => {
    option.disabled = true;
  });
  feedbackElement.textContent = "Молодец! Правильно! 🎉";
  feedbackElement.className = "feedback correct";
  progressTrack.setAttribute("aria-valuenow", String(currentQuestion + 1));
  progressFill.style.width = `${((currentQuestion + 1) / round.length) * 100}%`;
  questionCard.classList.remove("is-celebrating");
  void questionCard.offsetWidth;
  questionCard.classList.add("is-celebrating");
  nextButton.textContent = currentQuestion === round.length - 1 ? "Узнать результат" : "Дальше";
  nextButton.hidden = false;
  nextButton.focus();
}

function showResults() {
  gameScreen.hidden = true;
  resultsScreen.hidden = false;
  document.querySelector("#final-score").textContent = String(score);
  document.querySelector("#final-total").textContent = String(round.length);
  document.querySelector("#result-message").textContent =
    score === round.length
      ? "Все ответы верные! Ты настоящий мастер слов!"
      : score >= 10
        ? "Отличная работа! Ты уже знаешь так много слов."
        : "Ты молодец! Поиграй ещё раз и выучи новые слова.";
  document.querySelector("#result-title").textContent =
    score === round.length ? "Идеально! Все звёзды твои!" : "Ура, ты справился!";
  document.querySelector("#replay-button").focus();
}

function showHome() {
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
nextButton.addEventListener("click", () => {
  if (!answered) return;
  currentQuestion += 1;
  if (currentQuestion === round.length) {
    showResults();
    return;
  }
  renderQuestion();
});
document.querySelector("#home-button").addEventListener("click", showHome);
document.querySelector("#result-home-button").addEventListener("click", showHome);
document.querySelector("#replay-button").addEventListener("click", startRound);
document.querySelector("#rules-button").addEventListener("click", () => rulesDialog.showModal());
document.querySelector("#close-rules").addEventListener("click", () => rulesDialog.close());
document.querySelector("#got-it-button").addEventListener("click", () => rulesDialog.close());
document.querySelector("#brand, .brand").addEventListener("click", (event) => {
  event.preventDefault();
  showHome();
});

renderCategories();
