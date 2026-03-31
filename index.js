// Elementos novos
const welcomeElement = document.getElementById("welcomeMessage"); // Mensagem inicial
const minRangeElement = document.getElementById("minRange"); // Input mínimo
const maxRangeElement = document.getElementById("maxRange"); // Input máximo
const applyRangeButton = document.getElementById("applyRange"); // Botão aplicar

// Estado da faixa personalizada
let minRange = 0;
let maxRange = 100;

// Função de boas-vindas
const showWelcomeMessage = () => {
  welcomeElement.textContent = "👋 Bem-vindo! Escolha a faixa de números ou use a dificuldade.";
};

// Atualiza faixa personalizada
const applyCustomRange = () => {
  const min = Number(minRangeElement.value);
  const max = Number(maxRangeElement.value);

  // Validação
  if (Number.isNaN(min) || Number.isNaN(max)) {
    feedbackElement.textContent = "Digite valores válidos para a faixa.";
    return;
  }

  if (min >= max) {
    feedbackElement.textContent = "O valor mínimo deve ser menor que o máximo.";
    return;
  }

  // Atualiza estado
  minRange = min;
  maxRange = max;

  feedbackElement.textContent = `Faixa definida: ${minRange} até ${maxRange}`;

  // Reinicia jogo com nova faixa
  startGame();
};

// Atualiza startGame para usar faixa dinâmica
const startGame = () => {
  // Se usuário definiu faixa personalizada, usa ela
  const selectedMax = Number(difficultyElement.value);

  // Se não alterou manualmente, usa dificuldade padrão
  if (minRange === 0 && maxRange === 100) {
    maxRange = selectedMax;
  }

  secretNumber = generateRandomNumber(minRange, maxRange);

  attemptsCount = 0;
  isGameOver = false;
  guessesHistory = [];

  feedbackElement.textContent = `Novo jogo entre ${minRange} e ${maxRange}`;
  attemptsElement.textContent = "";
  historyElement.textContent = "";
  inputElement.value = "";

  updateBestScore();
};

// Evento botão aplicar faixa
applyRangeButton.addEventListener("click", applyCustomRange);

// Inicialização
showWelcomeMessage();
startGame();

// Função responsável por gerar número aleatório entre min e max
const generateRandomNumber = (min, max) => {
  // Math.random() gera entre 0 e 1
  // Multiplicamos pelo range e ajustamos com min
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Elementos do DOM (capturados uma única vez - boa prática)
const inputElement = document.getElementById("inputNumber"); // Campo de input
const guessButton = document.getElementById("guessButton"); // Botão tentar
const resetButton = document.getElementById("resetButton"); // Botão reiniciar
const feedbackElement = document.getElementById("feedback"); // Mensagem ao usuário
const attemptsElement = document.getElementById("attempts"); // Contador de tentativas
const historyElement = document.getElementById("history"); // Histórico
const difficultyElement = document.getElementById("difficulty"); // Select dificuldade
const bestScoreElement = document.getElementById("bestScore"); // Melhor score

// Estado do jogo (centralizado)
let secretNumber; // Número secreto
let attemptsCount = 0; // Contador de tentativas
let isGameOver = false; // Controle de fim de jogo
let guessesHistory = []; // Lista de palpites

// Função para iniciar/resetar o jogo
//const startGame = () => {
  // Define limite com base na dificuldade
  //const maxRange = Number(difficultyElement.value);

  // Gera novo número secreto
  secretNumber = generateRandomNumber(0, maxRange);

  // Reseta estado
  attemptsCount = 0;
  isGameOver = false;
  guessesHistory = [];

  // Limpa interface
  feedbackElement.textContent = "Novo jogo iniciado!";
  attemptsElement.textContent = "";
  historyElement.textContent = "";
  inputElement.value = "";

  // Atualiza melhor score
  //updateBestScore();
//};

// Função que calcula dica de proximidade
const getHint = (guess, target) => {
  const difference = Math.abs(guess - target);

  // Quanto menor a diferença, mais "quente"
  if (difference === 0) return "Acertou!";
  if (difference <= 5) return "🔥 Muito quente!";
  if (difference <= 10) return "🔥 Quente!";
  if (difference <= 20) return "🌡️ Morno";
  return "❄️ Frio";
};

// Função para atualizar melhor score (localStorage)
const updateBestScore = () => {
  const bestScore = localStorage.getItem("bestScore");

  // Se já existe recorde, mostra
  if (bestScore) {
    bestScoreElement.textContent = `🏆 Melhor score: ${bestScore} tentativas`;
  } else {
    bestScoreElement.textContent = "🏆 Nenhum recorde ainda";
  }
};

// Função para salvar novo recorde
const saveBestScore = () => {
  const bestScore = localStorage.getItem("bestScore");

  // Se não existe ou o atual é melhor, salva
  if (!bestScore || attemptsCount < bestScore) {
    localStorage.setItem("bestScore", attemptsCount);
  }
};

// Evento de tentativa
guessButton.addEventListener("click", () => {
  // Se jogo acabou, não faz nada
  if (isGameOver) return;

  // Converte valor digitado
  const guessedNumber = Number(inputElement.value);

  // Validação
  if (Number.isNaN(guessedNumber)) {
    feedbackElement.textContent = "Digite um número válido.";
    return;
  }

  // Incrementa tentativas
  attemptsCount++;

  // Armazena no histórico
  guessesHistory.push(guessedNumber);

  // Atualiza histórico visual
  historyElement.textContent = `Histórico: ${guessesHistory.join(", ")}`;

  // Verificação do palpite
  if (guessedNumber < secretNumber) {
    feedbackElement.textContent = `Muito baixo! ${getHint(guessedNumber, secretNumber)}`;
  } else if (guessedNumber > secretNumber) {
    feedbackElement.textContent = `Muito alto! ${getHint(guessedNumber, secretNumber)}`;
  } else {
    // Acertou
    feedbackElement.textContent = "🎉 Você acertou!";
    attemptsElement.textContent = `Tentativas: ${attemptsCount}`;

    // Marca fim do jogo
    isGameOver = true;

    // Salva recorde
    saveBestScore();

    // Atualiza recorde exibido
    updateBestScore();

    return;
  }

  // Atualiza tentativas na tela
  attemptsElement.textContent = `Tentativas: ${attemptsCount}`;
});

// Evento de reinício
resetButton.addEventListener("click", startGame);

// Evento de mudança de dificuldade
difficultyElement.addEventListener("change", startGame);

// Inicializa o jogo automaticamente ao carregar
startGame();