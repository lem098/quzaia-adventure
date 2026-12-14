const maze = [
    [0,0,0,0,0,0,0,0,0],
    [0,1,1,1,0,1,1,1,0],
    [0,1,0,1,0,1,0,1,0],
    [0,1,0,1,1,1,0,1,0],
    [0,1,0,0,0,1,0,1,0],
    [0,1,1,1,0,1,1,1,0],
    [0,0,0,1,0,0,0,1,0],
    [0,1,1,1,1,1,1,1,0],
    [0,0,0,0,0,0,0,0,0]
];

const START = { x: 1, y: 1 };
const GOAL = { x: 7, y: 7 };

let player = { ...START };
let score = 0;
let timeLeft = 90;
let timer = null;
let gameStarted = false;
let gameEnded = false;
let soundEnabled = true;

const mazeElement = document.getElementById("maze");
const scoreElement = document.getElementById("score");
const timeElement = document.getElementById("time");
const levelElement = document.getElementById("level");
const hintElement = document.getElementById("hint");

const overlay = document.getElementById("overlay");
const popupIcon = document.getElementById("popupIcon");
const popupTitle = document.getElementById("popupTitle");
const popupText = document.getElementById("popupText");
const popupButton = document.getElementById("popupButton");

const startButton = document.getElementById("startButton");
const restartButton = document.getElementById("restartButton");
const soundButton = document.getElementById("soundButton");

function drawMaze() {
    mazeElement.innerHTML = "";

    for (let y = 0; y < maze.length; y++) {
        for (let x = 0; x < maze[y].length; x++) {

            const cell = document.createElement("div");
            cell.classList.add("cell");

            if (maze[y][x] === 0) {
                cell.classList.add("wall");
            } else {
                cell.classList.add("path");
            }

            if (x === player.x && y === player.y) {
                cell.classList.add("player");

                const character = document.createElement("img");
                character.src = "assets/qazia.png";
                character.alt = "قزيع";

                character.onerror = function () {
                    cell.innerHTML = "🧒";
                    cell.classList.add("character-fallback");
                };

                cell.appendChild(character);

            } else if (x === GOAL.x && y === GOAL.y) {
                cell.classList.add("goal");

                const cub = document.createElement("img");
                cub.src = "assets/shibl.png";
                cub.alt = "الشبل";

                cub.onerror = function () {
                    cell.innerHTML = "🦁";
                };

                cell.appendChild(cub);
            }

            mazeElement.appendChild(cell);
        }
    }
}

function movePlayer(dx, dy) {
    if (!gameStarted || gameEnded) {
        return;
    }

    const newX = player.x + dx;
    const newY = player.y + dy;

    if (
        newY < 0 ||
        newY >= maze.length ||
        newX < 0 ||
        newX >= maze[0].length
    ) {
        return;
    }

    if (maze[newY][newX] === 0) {
        playSound(150);
        hintElement.textContent = "انتبه! هذا الطريق مسدود 🌿";
        return;
    }

    player.x = newX;
    player.y = newY;

    score += 10;
    scoreElement.textContent = score;

    playSound(350);
    drawMaze();

    if (player.x === GOAL.x && player.y === GOAL.y) {
        winGame();
    } else {
        updateHint();
    }
}

function updateHint() {
    const hints = [
        "أحسنت! استمر يا قزيع ⭐",
        "الشبل ينتظرك! 🦁",
        "أنت بطل المغامرة! 🌳",
        "اقتربت من الهدف! 💛",
        "خطوة أخرى نحو الشبل! 🐾"
    ];

    hintElement.textContent =
        hints[Math.floor(Math.random() * hints.length)];
}

function startGame() {
    clearInterval(timer);

    player = { ...START };
    score = 0;
    timeLeft = 90;

    gameStarted = true;
    gameEnded = false;

    scoreElement.textContent = score;
    timeElement.textContent = timeLeft;
    levelElement.textContent = "1";

    hintElement.textContent = "انطلق يا قزيع! 🐾";

    overlay.classList.add("hidden");

    drawMaze();

    timer = setInterval(function () {
        timeLeft--;

        timeElement.textContent = timeLeft;

        if (timeLeft <= 0) {
            loseGame();
        }
    }, 1000);
}


function winGame() {
    clearInterval(timer);

    gameEnded = true;
    gameStarted = false;

    overlay.classList.add("hidden");

    document.getElementById("finalScene").classList.remove("hidden");

    if (soundEnabled) {
        const laughAudio = new Audio("assets/laugh.mp3");
        laughAudio.volume = 1;
        laughAudio.play().catch(error => {
            console.log("تعذر تشغيل الصوت", error);
        });

        window.finalLaughAudio = laughAudio;
    }
}


function loseGame() {
    clearInterval(timer);

    gameEnded = true;
    gameStarted = false;

    showPopup(
        "⏰",
        "انتهى الوقت!",
        "لا بأس يا قزيع، الأبطال لا يستسلمون. حاول مرة أخرى!",
        "حاول مجددًا 🔄"
    );
}

function showPopup(icon, title, message, buttonText) {
    popupIcon.textContent = icon;
    popupTitle.textContent = title;
    popupText.textContent = message;
    popupButton.textContent = buttonText;

    overlay.classList.remove("hidden");
}

function playSound(frequency) {
    if (!soundEnabled) return;

    try {
        const audio = new AudioContext();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = "sine";

        gain.gain.setValueAtTime(0.08, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audio.currentTime + 0.15
        );

        oscillator.start();
        oscillator.stop(audio.currentTime + 0.15);

        oscillator.onended = function () {
            audio.close();
        };
    } catch (error) {
        console.log("الصوت غير متاح");
    }
}

startButton.addEventListener("click", startGame);
restartButton.addEventListener("click", startGame);
popupButton.addEventListener("click", startGame);

soundButton.addEventListener("click", function () {
    soundEnabled = !soundEnabled;

    soundButton.textContent = soundEnabled ? "🔊" : "🔇";
});

document.querySelectorAll(".move-button").forEach(function (button) {
    button.addEventListener("click", function () {
        const direction = button.dataset.move;

        if (direction === "up") movePlayer(0, -1);
        if (direction === "down") movePlayer(0, 1);
        if (direction === "left") movePlayer(-1, 0);
        if (direction === "right") movePlayer(1, 0);
    });
});

document.addEventListener("keydown", function (event) {
    const keys = [
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight"
    ];

    if (keys.includes(event.key)) {
        event.preventDefault();
    }

    if (event.key === "ArrowUp" || event.key === "w") {
        movePlayer(0, -1);
    }

    if (event.key === "ArrowDown" || event.key === "s") {
        movePlayer(0, 1);
    }

    if (event.key === "ArrowLeft" || event.key === "a") {
        movePlayer(-1, 0);
    }

    if (event.key === "ArrowRight" || event.key === "d") {
        movePlayer(1, 0);
    }
});

drawMaze();

showPopup(
    "🌳",
    "مغامرة قزيع",
    "في أعماق الغابة ينتظر الشبل صديقه قزيع. هل تساعده في الوصول إليه؟",
    "يلا نبدأ! ✨"
);

document.getElementById("finalRestart").addEventListener("click", function () {
    if (window.finalLaughAudio) {
        window.finalLaughAudio.pause();
        window.finalLaughAudio.currentTime = 0;
        window.finalLaughAudio = null;
    }

    document.getElementById("finalScene").classList.add("hidden");

    startGame();
});
