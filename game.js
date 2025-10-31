const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('high-score');
const finalScoreElement = document.getElementById('final-score');
const gameOverElement = document.getElementById('gameOver');
const restartBtn = document.getElementById('restart-btn');

// Game settings
const gridSize = 20;
const tileCount = canvas.width / gridSize;

let snake = [
    { x: 10, y: 10 }
];
let food = {};
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameLoop;
let gameRunning = true;

// Initialize high score
highScoreElement.textContent = highScore;

// Generate random food position
function generateFood() {
    food = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount)
    };
    
    // Make sure food doesn't spawn on snake
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
            return;
        }
    }
}

// Draw functions
function drawSnake() {
    // Draw body segments with new colors (brown/tan for dog tail/body)
    ctx.fillStyle = '#D4A574';
    for (let i = 1; i < snake.length; i++) {
        const segment = snake[i];
        ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize - 2, gridSize - 2);
    }
    
    // Draw dog head
    const headX = snake[0].x * gridSize;
    const headY = snake[0].y * gridSize;
    
    // Draw dog head - face circle
    ctx.fillStyle = '#FFB84D';
    ctx.beginPath();
    ctx.arc(headX + gridSize/2, headY + gridSize/2 - 2, gridSize/2.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw ears
    ctx.beginPath();
    ctx.arc(headX + 3, headY + 4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(headX + gridSize - 3, headY + 4, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw eyes
    ctx.fillStyle = '#333';
    ctx.fillRect(headX + 5, headY + 6, 2, 2);
    ctx.fillRect(headX + 13, headY + 6, 2, 2);
    
    // Draw nose
    ctx.fillRect(headX + 8, headY + 10, 4, 3);
    
    // Draw mouth
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(headX + 10, headY + 12, 3, 0, Math.PI);
    ctx.stroke();
}

function drawFood() {
    ctx.fillStyle = '#FF6B9D';
    ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize - 2, gridSize - 2);
    // Add a small heart shape effect
    ctx.fillStyle = '#FFB3D9';
    ctx.fillRect(food.x * gridSize + 2, food.y * gridSize + 2, gridSize - 6, gridSize - 6);
}

function clearCanvas() {
    ctx.fillStyle = '#2C3E50';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Game logic
function moveSnake() {
    // Don't move if no direction is set (wait for player input)
    if (dx === 0 && dy === 0) {
        return;
    }
    
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    
    // Check wall collision
    if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
        gameOver();
        return;
    }
    
    // Check self collision (skip the current head in comparison)
    for (let i = 0; i < snake.length; i++) {
        const segment = snake[i];
        if (head.x === segment.x && head.y === segment.y) {
            gameOver();
            return;
        }
    }
    
    snake.unshift(head);
    
    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        generateFood();
    } else {
        snake.pop();
    }
}

function gameOver() {
    gameRunning = false;
    clearInterval(gameLoop);
    
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreElement.textContent = highScore;
    }
    
    finalScoreElement.textContent = score;
    gameOverElement.classList.remove('hidden');
}

function resetGame() {
    snake = [{ x: 10, y: 10 }];
    dx = 0;
    dy = 0;
    score = 0;
    scoreElement.textContent = score;
    gameRunning = true;
    gameOverElement.classList.add('hidden');
    generateFood();
    gameLoop = setInterval(update, 250);
}

function update() {
    if (!gameRunning) return;
    
    clearCanvas();
    drawFood();
    moveSnake();
    drawSnake();
}

// Keyboard controls
document.addEventListener('keydown', (e) => {
    if (!gameRunning && e.key !== 'Enter') return;
    
    const LEFT_KEY = 37;
    const RIGHT_KEY = 39;
    const UP_KEY = 38;
    const DOWN_KEY = 40;
    
    const keyPressed = e.keyCode;
    const goingUp = dy === -1;
    const goingDown = dy === 1;
    const goingRight = dx === 1;
    const goingLeft = dx === -1;
    
    if (keyPressed === LEFT_KEY && !goingRight) {
        dx = -1;
        dy = 0;
    }
    if (keyPressed === UP_KEY && !goingDown) {
        dx = 0;
        dy = -1;
    }
    if (keyPressed === RIGHT_KEY && !goingLeft) {
        dx = 1;
        dy = 0;
    }
    if (keyPressed === DOWN_KEY && !goingUp) {
        dx = 0;
        dy = 1;
    }
});

// Button controls
document.querySelectorAll('.control-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        if (!gameRunning) return;
        
        const direction = btn.dataset.direction;
        const goingUp = dy === -1;
        const goingDown = dy === 1;
        const goingRight = dx === 1;
        const goingLeft = dx === -1;
        
        if (direction === 'left' && !goingRight) {
            dx = -1;
            dy = 0;
        }
        if (direction === 'up' && !goingDown) {
            dx = 0;
            dy = -1;
        }
        if (direction === 'right' && !goingLeft) {
            dx = 1;
            dy = 0;
        }
        if (direction === 'down' && !goingUp) {
            dx = 0;
            dy = 1;
        }
    });
});

// Restart button
restartBtn.addEventListener('click', resetGame);

// Initialize game
generateFood();
update();
gameLoop = setInterval(update, 250);
