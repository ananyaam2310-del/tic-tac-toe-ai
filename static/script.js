let board = ["", "", "", "", "", "", "", "", ""];
let player = "X";
let computer = "O";
let gameOver = false;

// Score variables
let playerScore = 0;
let computerScore = 0;
let drawScore = 0;
let round = 1;
const maxRounds = 5;

// HTML Elements
const boardDiv = document.getElementById("board");
const statusDiv = document.getElementById("status");

const playerScoreDiv = document.getElementById("playerScore");
const computerScoreDiv = document.getElementById("computerScore");
const drawScoreDiv = document.getElementById("drawScore");
const roundDiv = document.getElementById("roundNumber");


// ----------------------
// WINNER CHECK
// ----------------------
function checkWinner(board) {
    const wins = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    for (let combo of wins) {
        const [a, b, c] = combo;

        if (
            board[a] !== "" &&
            board[a] === board[b] &&
            board[a] === board[c]
        ) {
            return board[a];
        }
    }

    if (!board.includes("")) {
        return "Draw";
    }

    return null;
}


// ----------------------
// CREATE BOARD
// ----------------------
function createBoard() {
    boardDiv.innerHTML = "";

    board.forEach((cell, index) => {
        const div = document.createElement("div");
        div.classList.add("cell");
        div.innerHTML = cell;

        if (cell === "X") {
            div.style.color = "#00eaff";
            div.style.textShadow = "0 0 15px #00eaff";
        } 
        else if (cell === "O") {
            div.style.color = "#ff4fd8";
            div.style.textShadow = "0 0 15px #ff4fd8";
        }

        div.onclick = () => playerMove(index);
        boardDiv.appendChild(div);
    });
}


// ----------------------
// PLAYER CHOICE
// ----------------------
function setPlayer(choice) {
    player = choice;
    computer = (player === "X") ? "O" : "X";

    restartMatch();

    if (player === "O") {
        computerMove();
    }
}


// ----------------------
// PLAYER MOVE
// ----------------------
function playerMove(index) {
    if (board[index] !== "" || gameOver) return;

    board[index] = player;
    createBoard();

    // Check if player already won before AI moves
    let result = checkWinner(board);

    if (result) {
        handleResult(result);
        return;
    }

    fetch("/computer_move", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            board: board,
            player: player
        })
    })
    .then(response => response.json())
    .then(data => {
        board = data.board;
        createBoard();

        if (data.winner) {
            handleResult(data.winner);
        }
    });
}


// ----------------------
// COMPUTER FIRST MOVE
// ----------------------
function computerMove() {
    fetch("/computer_move", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            board: board,
            player: player
        })
    })
    .then(response => response.json())
    .then(data => {
        board = data.board;
        createBoard();

        if (data.winner) {
            handleResult(data.winner);
        }
    });
}


// ----------------------
// HANDLE ROUND RESULT
// ----------------------
function handleResult(result) {
    gameOver = true;

    console.log("Winner:", result);
    console.log("Player:", player);
    console.log("Computer:", computer);

    if (result === "Draw") {
        statusDiv.innerText = "🤝 Draw!";
        drawScore++;
        drawScoreDiv.innerText = drawScore;
    }
    else if (result === player) {
        statusDiv.innerText = "🎉 You Win This Round!";
        playerScore++;
        playerScoreDiv.innerText = playerScore;
    }
    else if (result === computer) {
        statusDiv.innerText = "💻 Computer Wins This Round!";
        computerScore++;
        computerScoreDiv.innerText = computerScore;
    }

    setTimeout(nextRound, 1500);
}


// ----------------------
// NEXT ROUND
// ----------------------
function nextRound() {
    if (round >= maxRounds) {
        endMatch();
        return;
    }

    round++;
    roundDiv.innerText = round;
    resetGame();

    if (player === "O") {
        computerMove();
    }
}


// ----------------------
// RESET CURRENT BOARD
// ----------------------
function resetGame() {
    board = ["", "", "", "", "", "", "", "", ""];
    gameOver = false;
    statusDiv.innerText = "";
    createBoard();
}


// ----------------------
// RESTART FULL MATCH
// ----------------------
function restartMatch() {
    playerScore = 0;
    computerScore = 0;
    drawScore = 0;
    round = 1;

    playerScoreDiv.innerText = 0;
    computerScoreDiv.innerText = 0;
    drawScoreDiv.innerText = 0;
    roundDiv.innerText = 1;

    resetGame();
}


// ----------------------
// END MATCH
// ----------------------
function endMatch() {
    gameOver = true;
    boardDiv.innerHTML = "";

    if (playerScore > computerScore) {
        statusDiv.innerText = "🏆 You Won the Match!";
    }
    else if (computerScore > playerScore) {
        statusDiv.innerText = "💻 Computer Won the Match!";
    }
    else {
        statusDiv.innerText = "🤝 Match Draw!";
    }
}


// ----------------------
// MANUAL END
// ----------------------
function endGame() {
    gameOver = true;
    boardDiv.innerHTML = "";
    statusDiv.innerText = "👋 Game Ended";
}


// Start game
createBoard();