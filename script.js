// =======================
// UTILIDADES
// =======================

/**
 * Gera um número aleatório entre min e max (inclusive)
 * @param {number} min - valor mínimo
 * @param {number} max - valor máximo
 * @returns {number}
 */
const generateRandomNumber = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Retorna dica de proximidade com base na diferença
 * @param {number} guess
 * @param {number} target
 * @returns {string}
 */
const getHint = (guess, target) => {
  const diff = Math.abs(guess - target);

  if (diff === 0) return "Acertou!";
  if (diff <= 5) return "🔥 Muito quente!";
  if (diff <= 10) return "🔥 Quente!";
  if (diff <= 20) return "🌡️ Morno";
  return "❄️ Frio";
};

// =======================
// ESTADO DO JOGO
// =======================

/**
 * Objeto central de estado do jogo
 * Facilita manutenção e evita variáveis globais soltas
 */
const gameState = {
  min: 0, // Valor mínimo da faixa
  max: 100, // Valor máximo da faixa
  secretNumber: null, // Número secreto atual
  attempts: 0, // Quantidade de tentativas
  isGameOver: false, // Flag de controle de fim de jogo
  history: [] // Histórico de palpites
};

// =======================
// ELEMENTOS DO DOM
// =======================

/**
 * Cache dos elementos do DOM
 * Evita múltiplas buscas e melhora performance
 */
const elements = {
  input: document.getElementById("inputNumber"),
  guessBtn: document.getElementById("guessButton"),
  resetBtn: document.getElementById("resetButton"),
  feedback: document.getElementById("feedback"),
  attempts: document.getElementById("attempts"),
  history: document.getElementById("history"),
  difficulty: document.getElementById("difficulty"),
  bestScore: document.getElementById("bestScore"),
  welcome: document.getElementById("welcomeMessage"),
  minInput: document.getElementById("minRange"),
  maxInput: document.getElementById("maxRange"),
  applyRangeBtn: document.getElementById("applyRange")
};

// =======================
// FUNÇÕES DE UI
// =======================

/**
 * Atualiza mensagem de feedback ao usuário
 * @param {string} message
 */
const updateFeedback = (message) => {
  elements.feedback.textContent = message;
};

/**
 * Atualiza contador de tentativas na tela
 */
const updateAttempts = () => {
  elements.attempts.textContent = `Tentativas: ${gameState.attempts}`;
};

/**
 * Atualiza histórico de palpites
 */
const updateHistory = () => {
  elements.history.textContent = `Histórico: ${gameState.history.join(", ")}`;
};

/**
 * Atualiza exibição do melhor score
 */
const updateBestScoreUI = () => {
  const best = localStorage.getItem("bestScore");

  elements.bestScore.textContent = best
    ? `🏆 Melhor score: ${best}`
    : "🏆 Nenhum recorde ainda";
};

/**
 * Exibe mensagem inicial de boas-vindas
 */
const showWelcomeMessage = () => {
  elements.welcome.textContent =
    "👋 Bem-vindo! Escolha a faixa ou a dificuldade.";
};

// =======================
// SCORE (localStorage)
// =======================

/**
 * Salva novo recorde caso seja melhor que o atual
 */
const saveBestScore = () => {
  const best = localStorage.getItem("bestScore");

  if (!best || gameState.attempts < Number(best)) {
    localStorage.setItem("bestScore", gameState.attempts);
  }
};

// =======================
// CONTROLE DE JOGO
// =======================

/**
 * Reseta o estado interno do jogo
 */
const resetState = () => {
  gameState.secretNumber = generateRandomNumber(
    gameState.min,
    gameState.max
  );

  gameState.attempts = 0;
  gameState.isGameOver = false;
  gameState.history = [];
};

/**
 * Reseta a interface visual do jogo
 */
const resetUI = () => {
  elements.input.value = "";
  updateFeedback(`Novo jogo entre ${gameState.min} e ${gameState.max}`);
  elements.attempts.textContent = "";
  elements.history.textContent = "";
};

/**
 * Inicializa ou reinicia o jogo
 */
const startGame = () => {
  // Se não houver faixa customizada, usa dificuldade selecionada
  if (!elements.minInput.value && !elements.maxInput.value) {
    gameState.min = 0;
    gameState.max = Number(elements.difficulty.value);
  }

  resetState();
  resetUI();
  updateBestScoreUI();
};

// =======================
// REGRAS DE NEGÓCIO
// =======================

/**
 * Valida entrada do usuário
 * @param {number} value
 * @returns {boolean}
 */
const validateGuess = (value) => {
  if (Number.isNaN(value)) {
    updateFeedback("Digite um número válido.");
    return false;
  }
  return true;
};

/**
 * Executa lógica quando o jogador acerta
 */
const handleWin = () => {
  updateFeedback("🎉 Você acertou!");
  updateAttempts();

  gameState.isGameOver = true;

  saveBestScore();
  updateBestScoreUI();
};

/**
 * Processa tentativa do usuário
 * @param {number} guess
 */
const handleGuess = (guess) => {
  gameState.attempts++;
  gameState.history.push(guess);

  updateHistory();
  updateAttempts();

  if (guess < gameState.secretNumber) {
    updateFeedback(`Muito baixo! ${getHint(guess, gameState.secretNumber)}`);
  } else if (guess > gameState.secretNumber) {
    updateFeedback(`Muito alto! ${getHint(guess, gameState.secretNumber)}`);
  } else {
    handleWin();
  }
};

// =======================
// EVENTOS
// =======================

/**
 * Evento de clique no botão "Tentar"
 */
const onGuessClick = () => {
  if (gameState.isGameOver) return;

  const guess = Number(elements.input.value);

  if (!validateGuess(guess)) return;

  handleGuess(guess);
};

/**
 * Evento para aplicar faixa personalizada
 */
const onApplyRange = () => {
  const min = Number(elements.minInput.value);
  const max = Number(elements.maxInput.value);

  if (Number.isNaN(min) || Number.isNaN(max)) {
    updateFeedback("Digite valores válidos.");
    return;
  }

  if (min >= max) {
    updateFeedback("O mínimo deve ser menor que o máximo.");
    return;
  }

  gameState.min = min;
  gameState.max = max;

  startGame();
};

// =======================
// INICIALIZAÇÃO
// =======================

/**
 * Inicializa aplicação
 */
const init = () => {
  showWelcomeMessage();
  updateBestScoreUI();

  // Eventos principais
  elements.guessBtn.addEventListener("click", onGuessClick);
  elements.resetBtn.addEventListener("click", startGame);
  elements.applyRangeBtn.addEventListener("click", onApplyRange);
  elements.difficulty.addEventListener("change", startGame);

  // Inicia jogo automaticamente
  startGame();
};

// Executa aplicação
init();