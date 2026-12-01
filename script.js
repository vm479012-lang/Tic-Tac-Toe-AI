
// ==========================================
// TIC TAC TOE WITH AI
// Complete Updated JavaScript
// ==========================================

// DOM helper
const $ = (id) => document.getElementById(id);

// Game constants
const HUMAN = "X";
const AI = "O";

const cells = document.querySelectorAll(".cell");

const winningPatterns = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// ==========================================
// GAME VARIABLES
// ==========================================

let board = Array(9).fill("");

let playerName = "Player";
let gameDifficulty = "medium";

let gameOver = false;
let thinking = false;

let soundEnabled = true;

let scores = {
    player: 0,
    ai: 0,
    draws: 0
};

let roundNumber = 1;
let gameTimer = null;

let history = [];

let audioContext = null;


// ==========================================
// SCREEN MANAGEMENT
// ==========================================

function showScreen(screenId) {

    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.add("hidden");
    });

    const screen = $(screenId);

    if (screen) {
        screen.classList.remove("hidden");
    }
}


// ==========================================
// SOUND EFFECTS
// ==========================================

function playSound(type) {

    if (!soundEnabled) return;

    try {

        const AudioContext =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContext) return;

        if (!audioContext) {
            audioContext = new AudioContext();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        const sounds = {
            move: [450, 0.12],
            ai: [350, 0.12],
            win: [750, 0.35],
            lose: [180, 0.35],
            draw: [420, 0.25],
            click: [550, 0.08]
        };

        const sound = sounds[type] || sounds.click;

        oscillator.frequency.value = sound[0];
        oscillator.type = "sine";

        gain.gain.setValueAtTime(
            0.15,
            audioContext.currentTime
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + sound[1]
        );

        oscillator.start();

        oscillator.stop(
            audioContext.currentTime + sound[1]
        );

    } catch (error) {
        console.log("Sound unavailable:", error);
    }
}


// ==========================================
// START GAME
// ==========================================

if ($("playButton")) {

    $("playButton").addEventListener("click", () => {

        playerName =
            $("playerName")?.value.trim() || "Player";

        gameDifficulty =
            $("startDifficulty")?.value || "medium";

        if ($("displayPlayerName")) {
            $("displayPlayerName").textContent = playerName;
        }

        if ($("difficultyLabel")) {
            $("difficultyLabel").textContent =
                gameDifficulty === "hard"
                    ? "Impossible"
                    : gameDifficulty.charAt(0).toUpperCase() +
                      gameDifficulty.slice(1);
        }

        scores = {
            player: 0,
            ai: 0,
            draws: 0
        };

        roundNumber = 1;

        updateScores();

        playSound("click");

        startRound();

    });

}


// ==========================================
// START NEW ROUND
// ==========================================

function startRound() {

    clearTimeout(gameTimer);

    board = Array(9).fill("");

    gameOver = false;
    thinking = false;

    // Remove previous winning animation
    cells.forEach(cell => {

        cell.classList.remove("winner");
        cell.classList.remove("x");
        cell.classList.remove("o");

    });

    if ($("result")) {
        $("result").classList.add("hidden");
    }

    if ($("thinkingIndicator")) {
        $("thinkingIndicator").classList.add("hidden");
    }

    if ($("status")) {
        $("status").textContent = `${playerName}'s Turn`;
    }

    renderBoard();

    updateScores();

    showScreen("gameScreen");

}


// ==========================================
// CHECK WINNER
// ==========================================

function checkWinner(state) {

    for (const pattern of winningPatterns) {

        const [a, b, c] = pattern;

        if (
            state[a] &&
            state[a] === state[b] &&
            state[a] === state[c]
        ) {

            return {
                winner: state[a],
                pattern: pattern
            };

        }

    }

    if (state.every(cell => cell !== "")) {

        return {
            winner: null,
            pattern: [],
            draw: true
        };

    }

    return null;

}


// ==========================================
// MINIMAX AI ALGORITHM
// ==========================================

function minimax(state, isMaximizing, depth = 0) {

    const result = checkWinner(state);

    if (result !== null) {

        if (result.winner === AI) {
            return 10 - depth;
        }

        if (result.winner === HUMAN) {
            return depth - 10;
        }

        return 0;

    }

    if (isMaximizing) {

        let bestScore = -Infinity;

        for (let i = 0; i < 9; i++) {

            if (state[i] === "") {

                state[i] = AI;

                const score = minimax(
                    state,
                    false,
                    depth + 1
                );

                state[i] = "";

                bestScore = Math.max(bestScore, score);

            }

        }

        return bestScore;

    } else {

        let bestScore = Infinity;

        for (let i = 0; i < 9; i++) {

            if (state[i] === "") {

                state[i] = HUMAN;

                const score = minimax(
                    state,
                    true,
                    depth + 1
                );

                state[i] = "";

                bestScore = Math.min(bestScore, score);

            }

        }

        return bestScore;

    }

}


// ==========================================
// GET BEST AI MOVE
// ==========================================

function getBestMove() {

    let bestScore = -Infinity;
    let bestMoves = [];

    for (let i = 0; i < 9; i++) {

        if (board[i] === "") {

            board[i] = AI;

            const score = minimax(
                board,
                false
            );

            board[i] = "";

            if (score > bestScore) {

                bestScore = score;
                bestMoves = [i];

            } else if (score === bestScore) {

                bestMoves.push(i);

            }

        }

    }

    if (bestMoves.length === 0) return -1;

    return bestMoves[
        Math.floor(Math.random() * bestMoves.length)
    ];

}


// ==========================================
// EASY DIFFICULTY
// ==========================================

function easyMove() {

    const availableMoves = board
        .map((value, index) =>
            value === "" ? index : null
        )
        .filter(index => index !== null);

    if (availableMoves.length === 0) return -1;

    return availableMoves[
        Math.floor(Math.random() * availableMoves.length)
    ];

}


// ==========================================
// MEDIUM DIFFICULTY
// ==========================================

function mediumMove() {

    // First check if AI can win
    for (let i = 0; i < 9; i++) {

        if (board[i] === "") {

            board[i] = AI;

            const result = checkWinner(board);

            board[i] = "";

            if (result && result.winner === AI) {
                return i;
            }

        }

    }

    // Block player's winning move
    for (let i = 0; i < 9; i++) {

        if (board[i] === "") {

            board[i] = HUMAN;

            const result = checkWinner(board);

            board[i] = "";

            if (result && result.winner === HUMAN) {
                return i;
            }

        }

    }

    // Sometimes use optimal AI
    if (Math.random() < 0.5) {
        return getBestMove();
    }

    return easyMove();

}


// ==========================================
// AI DIFFICULTY SELECTION
// ==========================================

function getAIMove() {

    if (gameDifficulty === "easy") {
        return easyMove();
    }

    if (gameDifficulty === "medium") {
        return mediumMove();
    }

    return getBestMove();

}


// ==========================================
// RENDER GAME BOARD
// ==========================================

function renderBoard() {

    cells.forEach((cell, index) => {

        cell.textContent = board[index];

        cell.className = "cell";

        if (board[index] === HUMAN) {
            cell.classList.add("x");
        }

        if (board[index] === AI) {
            cell.classList.add("o");
        }

        cell.disabled =
            gameOver ||
            thinking ||
            board[index] !== "";

        cell.setAttribute(
            "aria-label",
            board[index]
                ? `Cell ${index + 1}: ${board[index]}`
                : `Empty cell ${index + 1}`
        );

    });

}


// ==========================================
// PLAYER MOVE
// ==========================================

function playerMove(index) {

    if (
        gameOver ||
        thinking ||
        board[index] !== ""
    ) {
        return;
    }

    board[index] = HUMAN;

    playSound("move");

    renderBoard();

    const result = checkWinner(board);

    if (result !== null) {

        finishGame(result);

        return;

    }

    thinking = true;

    showThinking();

    renderBoard();

    if ($("status")) {
        $("status").textContent = "AI is thinking...";
    }

    gameTimer = setTimeout(() => {
        computerMove();
    }, 900);

}


// ==========================================
// AI THINKING ANIMATION
// ==========================================

function showThinking() {

    if ($("thinkingIndicator")) {
        $("thinkingIndicator").classList.remove("hidden");
    }

}


function hideThinking() {

    if ($("thinkingIndicator")) {
        $("thinkingIndicator").classList.add("hidden");
    }

}


// ==========================================
// COMPUTER MOVE
// ==========================================

function computerMove() {

    if (gameOver) return;

    const move = getAIMove();

    if (move === -1) {

        thinking = false;
        hideThinking();

        const result = checkWinner(board);

        if (result) finishGame(result);

        return;

    }

    board[move] = AI;

    thinking = false;

    hideThinking();

    playSound("ai");

    renderBoard();

    const result = checkWinner(board);

    if (result !== null) {

        finishGame(result);

        return;

    }

    if ($("status")) {
        $("status").textContent = `${playerName}'s Turn`;
    }

}


// ==========================================
// CHECK GAME RESULT
// ==========================================

function checkGame() {

    const result = checkWinner(board);

    if (result !== null) {
        finishGame(result);
    }

}


// ==========================================
// FINISH GAME + WINNING ANIMATION
// ==========================================

function finishGame(gameResult) {

    if (gameOver) return;

    gameOver = true;
    thinking = false;

    clearTimeout(gameTimer);

    hideThinking();

    let outcome = "";

    let resultIcon = "";
    let resultTitle = "";
    let resultText = "";

    if (gameResult.winner === HUMAN) {

        scores.player++;

        outcome = "Won";

        resultIcon = "🏆";
        resultTitle = "You Won!";
        resultText = "Amazing! You defeated the AI.";

        playSound("win");

        if ($("status")) {
            $("status").textContent = "You Won!";
        }

    } else if (gameResult.winner === AI) {

        scores.ai++;

        outcome = "Lost";

        resultIcon = "🤖";
        resultTitle = "AI Wins!";
        resultText = "Good try! Challenge the AI again.";

        playSound("lose");

        if ($("status")) {
            $("status").textContent = "AI Wins!";
        }

    } else {

        scores.draws++;

        outcome = "Draw";

        resultIcon = "🤝";
        resultTitle = "It's a Draw!";
        resultText = "Both players played well!";

        playSound("draw");

        if ($("status")) {
            $("status").textContent = "It's a Draw!";
        }

    }

    // Show result
    if ($("result")) {
        $("result").classList.remove("hidden");
    }

    if ($("resultIcon")) {
        $("resultIcon").textContent = resultIcon;
    }

    if ($("resultTitle")) {
        $("resultTitle").textContent = resultTitle;
    }

    if ($("resultText")) {
        $("resultText").textContent = resultText;
    }

    // ======================================
    // HIGHLIGHT WINNING CELLS
    // ======================================

    if (gameResult.pattern && gameResult.pattern.length === 3) {

        gameResult.pattern.forEach(index => {

            cells[index].classList.add("winner");

        });

    }

    // Add special draw animation
    if (!gameResult.winner && $("result")) {
        $("result").classList.add("draw-result");
    } else if ($("result")) {
        $("result").classList.remove("draw-result");
    }

    renderBoard();

    // Restore winning class after rendering
    if (gameResult.pattern && gameResult.pattern.length === 3) {

        gameResult.pattern.forEach(index => {

            cells[index].classList.add("winner");

        });

    }

    updateScores();

    saveMatch(outcome);

}


// ==========================================
// UPDATE SCOREBOARD
// ==========================================

function updateScores() {

    if ($("playerScore")) {
        $("playerScore").textContent = scores.player;
    }

    if ($("aiScore")) {
        $("aiScore").textContent = scores.ai;
    }

    if ($("drawScore")) {
        $("drawScore").textContent = scores.draws;
    }

}


// ==========================================
// LOAD MATCH HISTORY
// ==========================================

function loadHistory() {

    try {

        const savedHistory =
            localStorage.getItem("ticTacToeHistory");

        history = savedHistory
            ? JSON.parse(savedHistory)
            : [];

        if (!Array.isArray(history)) {
            history = [];
        }

    } catch (error) {

        console.error("Unable to load history:", error);

        history = [];

    }

}


// ==========================================
// SAVE MATCH HISTORY
// ==========================================

function saveMatch(outcome) {

    const match = {

        player: playerName,

        round: roundNumber,

        difficulty: gameDifficulty,

        result: outcome,

        date: new Date().toLocaleString()

    };

    history.unshift(match);

    // Keep only the latest 30 matches
    history = history.slice(0, 30);

    localStorage.setItem(
        "ticTacToeHistory",
        JSON.stringify(history)
    );

    renderHistory();

}


// ==========================================
// DISPLAY MATCH HISTORY
// ==========================================

function renderHistory() {

    const historyList = $("historyList");

    if (!historyList) return;

    historyList.innerHTML = "";

    if (history.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "No match history yet.";

        historyList.appendChild(emptyMessage);

        return;

    }

    history.forEach(match => {

        const item = document.createElement("div");

        item.className = "history-item";

        const details = document.createElement("div");

        const player = document.createElement("strong");

        player.textContent = match.player || "Player";

        const information = document.createElement("p");

        information.textContent =
            `Round ${match.round} • ${match.difficulty}`;

        const date = document.createElement("small");

        date.textContent = match.date || "";

        const result = document.createElement("span");

        result.className =
            "history-result " +
            String(match.result || "").toLowerCase();

        result.textContent = match.result || "Unknown";

        details.appendChild(player);
        details.appendChild(information);
        details.appendChild(date);

        item.appendChild(details);
        item.appendChild(result);

        historyList.appendChild(item);

    });

}


// ==========================================
// CLEAR HISTORY BUTTON
// ==========================================

if ($("clearHistoryButton")) {

    $("clearHistoryButton").addEventListener("click", () => {

        if (history.length === 0) {

            alert("No match history to clear!");

            return;

        }

        const confirmed = confirm(
            "Are you sure you want to delete all match history?"
        );

        if (confirmed) {

            history = [];

            localStorage.removeItem("ticTacToeHistory");

            renderHistory();

            playSound("click");

        }

    });

}


// ==========================================
// SOUND BUTTON
// ==========================================

if ($("soundButton")) {

    $("soundButton").addEventListener("click", () => {

        soundEnabled = !soundEnabled;

        $("soundButton").textContent =
            soundEnabled ? "🔊" : "🔇";

        if (soundEnabled) {
            playSound("click");
        }

    });

}


// ==========================================
// REMATCH BUTTON
// ==========================================

if ($("rematchButton")) {

    $("rematchButton").addEventListener("click", () => {

        roundNumber++;

        playSound("click");

        startRound();

    });

}


// ==========================================
// RETURN TO START SCREEN
// ==========================================

function returnToStart() {

    clearTimeout(gameTimer);

    board = Array(9).fill("");

    gameOver = false;
    thinking = false;

    scores = {
        player: 0,
        ai: 0,
        draws: 0
    };

    roundNumber = 1;

    cells.forEach(cell => {

        cell.classList.remove("winner");

    });

    hideThinking();

    if ($("result")) {
        $("result").classList.add("hidden");
        $("result").classList.remove("draw-result");
    }

    updateScores();

    renderBoard();

    showScreen("startScreen");

}


// ==========================================
// NEW MATCH BUTTON
// ==========================================

if ($("newMatchButton")) {

    $("newMatchButton").addEventListener(
        "click",
        returnToStart
    );

}


// ==========================================
// EXIT BUTTON
// ==========================================

if ($("exitButton")) {

    $("exitButton").addEventListener(
        "click",
        returnToStart
    );

}


// ==========================================
// HISTORY SHORTCUT
// ==========================================

if ($("historyButton")) {

    $("historyButton").addEventListener("click", () => {

        const historyPanel = $("historyPanel");

        if (historyPanel) {

            historyPanel.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        }

    });

}


// ==========================================
// BOARD CLICK EVENTS
// ==========================================

cells.forEach((cell, index) => {

    cell.addEventListener("click", () => {

        playerMove(index);

    });

});


// ==========================================
// ANIMATED BACKGROUND PARTICLES
// ==========================================

function createParticles() {

    const particlesContainer = $("particles");

    if (!particlesContainer) return;

    particlesContainer.innerHTML = "";

    for (let i = 0; i < 35; i++) {

        const particle = document.createElement("div");

        particle.className = "particle";

        particle.style.left =
            Math.random() * 100 + "%";

        particle.style.animationDuration =
            (5 + Math.random() * 10) + "s";

        particle.style.animationDelay =
            (Math.random() * 8) + "s";

        particle.style.opacity =
            Math.random() * 0.7;

        particlesContainer.appendChild(particle);

    }

}


// ==========================================
// INITIALIZE GAME
// ==========================================

function initializeGame() {

    createParticles();

    loadHistory();

    renderHistory();

    renderBoard();

    updateScores();

    showScreen("startScreen");

    console.log("Tic Tac Toe AI initialized successfully!");

}


// Start application
initializeGame();
