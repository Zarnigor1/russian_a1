const categories = [
  {
    id: "vegetables",
    name: "Овощи",
    icon: "🥕",
    tint: "#fff0d6",
    words: [
      ["морковь", "🥕"], ["огурец", "🥒"], ["помидор", "🍅"], ["картофель", "🥔"], ["лук", "🧅"],
      ["капуста", "🥬"], ["перец", "🫑"], ["баклажан", "🍆"], ["редис", "🌱"], ["тыква", "🎃"],
      ["чеснок", "🧄"], ["свёкла", "🟣"], ["кукуруза", "🌽"], ["горох", "🫛"], ["салат", "🥗"],
    ],
  },
  {
    id: "fruits",
    name: "Фрукты",
    icon: "🍎",
    tint: "#ffe8e5",
    words: [
      ["яблоко", "🍎"], ["груша", "🍐"], ["банан", "🍌"], ["апельсин", "🍊"], ["лимон", "🍋"],
      ["клубника", "🍓"], ["виноград", "🍇"], ["арбуз", "🍉"], ["персик", "🍑"], ["вишня", "🍒"],
      ["ананас", "🍍"], ["слива", "🫐"], ["мандарин", "🍊"], ["киви", "🥝"], ["дыня", "🍈"],
    ],
  },
  {
    id: "animals",
    name: "Животные",
    icon: "🐻",
    tint: "#f0e9ff",
    words: [
      ["кошка", "🐱"], ["собака", "🐶"], ["корова", "🐮"], ["лошадь", "🐴"], ["заяц", "🐰"],
      ["медведь", "🐻"], ["лиса", "🦊"], ["волк", "🐺"], ["слон", "🐘"], ["жираф", "🦒"],
      ["обезьяна", "🐵"], ["лев", "🦁"], ["свинья", "🐷"], ["овца", "🐑"], ["черепаха", "🐢"],
    ],
  },
  {
    id: "colors",
    name: "Цвета",
    icon: "🎨",
    tint: "#e9f4ff",
    words: [
      ["красный", "#ed514e"], ["синий", "#4385e8"], ["жёлтый", "#ffcb35"], ["зелёный", "#45ad68"],
      ["чёрный", "#34343a"], ["белый", "#ffffff"], ["фиолетовый", "#9761d5"], ["оранжевый", "#f38a32"],
      ["коричневый", "#875437"], ["розовый", "#f08cbd"], ["серый", "#9299a5"], ["голубой", "#75c9ed"],
      ["бирюзовый", "#36b9ac"], ["бежевый", "#d9c29b"], ["золотой", "#e7ae2f"],
    ],
  },
  {
    id: "school",
    name: "Школьные принадлежности",
    icon: "🎒",
    tint: "#e6f4ff",
    words: [
      ["книга", "📕"], ["карандаш", "✏️"], ["ручка", "🖊️"], ["ластик", "🧽"], ["рюкзак", "🎒"],
      ["линейка", "📏"], ["ножницы", "✂️"], ["тетрадь", "📓"], ["парта", "🪑"], ["мел", "🖍️"],
      ["глобус", "🌐"], ["кисточка", "🖌️"], ["клей", "🧴"], ["пенал", "🖍️"], ["доска", "🟩"],
    ],
  },
  {
    id: "body",
    name: "Части тела",
    icon: "👀",
    tint: "#ffeaf1",
    words: [
      ["голова", "🙂"], ["глаз", "👁️"], ["ухо", "👂"], ["нос", "👃"], ["рот", "👄"],
      ["рука", "✋"], ["нога", "🦵"], ["ступня", "🦶"], ["палец", "☝️"], ["волосы", "💇"],
      ["зуб", "🦷"], ["язык", "👅"], ["плечо", "💪"], ["колено", "🦵"], ["сердце", "❤️"],
    ],
  },
  {
    id: "clothes",
    name: "Одежда",
    icon: "🧢",
    tint: "#e9f5ff",
    words: [
      ["футболка", "👕"], ["брюки", "👖"], ["платье", "👗"], ["юбка", "👗"], ["куртка", "🧥"],
      ["шапка", "🧢"], ["носки", "🧦"], ["ботинки", "🥾"], ["шарф", "🧣"], ["перчатки", "🧤"],
      ["рубашка", "👔"], ["свитер", "🧶"], ["шорты", "🩳"], ["пальто", "🧥"], ["кроссовки", "👟"],
    ],
  },
  {
    id: "food",
    name: "Еда",
    icon: "🍞",
    tint: "#fff1dc",
    words: [
      ["хлеб", "🍞"], ["сыр", "🧀"], ["молоко", "🥛"], ["яйцо", "🥚"], ["суп", "🍲"],
      ["каша", "🥣"], ["торт", "🎂"], ["печенье", "🍪"], ["мороженое", "🍦"], ["пицца", "🍕"],
      ["бутерброд", "🥪"], ["рыба", "🐟"], ["рис", "🍚"], ["сок", "🧃"], ["мёд", "🍯"],
    ],
  },
].map((category) => ({
  ...category,
  questions: category.words.map(([word, visual]) => ({
    word,
    visual,
    categoryId: category.id,
    isColor: category.id === "colors",
  })),
}));

const questionCount = 15;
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

  if (selectedCategories.size === 0) {
    categoryHint.textContent = "Выбери хотя бы одну тему, чтобы начать.";
  } else if (allSelected) {
    categoryHint.textContent = "Выбраны все темы. В каждом раунде — 15 новых вопросов!";
  } else {
    categoryHint.textContent = `Выбрано тем: ${selectedCategories.size}. В раунде будет 15 вопросов!`;
  }
}

function startRound() {
  const availableQuestions = categories
    .filter((category) => selectedCategories.has(category.id))
    .flatMap((category) => category.questions);

  if (availableQuestions.length < questionCount) {
    categoryHint.textContent = "Выбери больше тем, чтобы набрать 15 вопросов.";
    categoryHint.classList.add("is-warning");
    return;
  }

  round = shuffle(availableQuestions).slice(0, questionCount);
  currentQuestion = 0;
  score = 0;
  homeScreen.hidden = true;
  resultsScreen.hidden = true;
  gameScreen.hidden = false;
  scoreElement.textContent = "0";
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
  questionPrompt.textContent = question.isColor ? "Какого это цвета?" : "Что это?";
  picture.replaceChildren();
  picture.setAttribute("aria-label", question.isColor ? `Цвет: ${question.word}` : `Картинка: ${question.word}`);
  if (question.isColor) {
    const swatch = document.createElement("span");
    swatch.className = "color-swatch";
    swatch.style.setProperty("--swatch-color", question.visual);
    if (question.visual === "#ffffff") swatch.classList.add("is-light");
    picture.append(swatch);
  } else {
    const emoji = document.createElement("span");
    emoji.className = "picture-emoji";
    emoji.setAttribute("aria-hidden", "true");
    emoji.textContent = question.visual;
    picture.append(emoji);
  }

  feedbackElement.textContent = "";
  feedbackElement.className = "feedback";
  nextButton.hidden = true;
  progressTrack.setAttribute("aria-valuenow", String(currentQuestion));
  progressFill.style.width = `${(currentQuestion / questionCount) * 100}%`;
  optionsElement.replaceChildren(
    ...choices.map((choice) => {
      const button = document.createElement("button");
      button.className = "option";
      button.type = "button";
      button.textContent = choice.word;
      button.addEventListener("click", () => selectAnswer(button, question));
      return button;
    }),
  );
}

function selectAnswer(button, question) {
  if (answered) return;

  if (button.textContent !== question.word) {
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
  progressFill.style.width = `${((currentQuestion + 1) / questionCount) * 100}%`;
  questionCard.classList.remove("is-celebrating");
  void questionCard.offsetWidth;
  questionCard.classList.add("is-celebrating");
  nextButton.textContent = currentQuestion === questionCount - 1 ? "Узнать результат" : "Дальше";
  nextButton.hidden = false;
  nextButton.focus();
}

function showResults() {
  gameScreen.hidden = true;
  resultsScreen.hidden = false;
  document.querySelector("#final-score").textContent = String(score);
  document.querySelector("#result-message").textContent =
    score === questionCount
      ? "Все ответы верные! Ты настоящий мастер слов!"
      : score >= 10
        ? "Отличная работа! Ты уже знаешь так много слов."
        : "Ты молодец! Поиграй ещё раз и выучи новые слова.";
  document.querySelector("#result-title").textContent =
    score === questionCount ? "Идеально! Все звёзды твои!" : "Ура, ты справился!";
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
  if (currentQuestion === questionCount) {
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
