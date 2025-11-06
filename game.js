// Get the canvas element and its 2D rendering context
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Define game constants
const gridSize = 20; // Size of each grid square in pixels
const tileCount = canvas.width / gridSize; // Number of tiles across/down the canvas

// Initialize snake as an array of objects with x,y coordinates
// Snake starts with one segment at position 10,10
let snake = [{ x: 10, y: 10 }];

// Initialize food at random position on the grid
let food = {
  x: Math.floor(Math.random() * tileCount),
  y: Math.floor(Math.random() * tileCount),
};

// Variables for snake movement direction
// dx = horizontal direction (-1 for left, 1 for right)
// dy = vertical direction (-1 for up, 1 for down)
let dx = 0;
let dy = 0;

// Game state variables
let score = 0;
let gameOver = false;
let obstacles = [];

// Add these color constants at the top of the file
const COLORS = {
  background: "#f0f9ff",
  snake: {
    body: "#2ecc71",
    border: "#27ae60",
  },
  food: {
    fill: "#e74c3c",
    border: "#c0392b",
  },
  obstacle: {
    fill: "#34495e",
    border: "#2c3e50",
  },
};

// Listen for keyboard events to control the snake
document.addEventListener("keydown", changeDirection);

// Handle keyboard input to change snake direction
function changeDirection(event) {
  // Define keyboard arrow key codes
  const LEFT_KEY = 37;
  const RIGHT_KEY = 39;
  const UP_KEY = 38;
  const DOWN_KEY = 40;

  const keyPressed = event.keyCode;

  // Current direction flags
  const goingUp = dy === -1;
  const goingDown = dy === 1;
  const goingRight = dx === 1;
  const goingLeft = dx === -1;

  // Prevent snake from reversing direction directly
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
}

// Main game loop
function drawGame() {
  // Check for game over state
  if (gameOver) {
    ctx.fillStyle = "black";
    ctx.font = "50px Arial";
    ctx.fillText("Game Over!", canvas.width / 4, canvas.height / 2);
    return;
  }

  // Update game state and draw everything
  clearCanvas();
  moveSnake();
  checkCollision();
  drawSnake();
  drawFood();
  drawObstacles();
  drawScore();

  // Schedule next frame (controls game speed)
  setTimeout(drawGame, 100);
}

// Clear the canvas before each frame
function clearCanvas() {
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

// Update snake position and handle food collision
function moveSnake() {
  // Create new head position based on current direction
  const head = { x: snake[0].x + dx, y: snake[0].y + dy };
  // Apply wraparound effect before adding to snake
  const wrappedHead = wrapPosition(head);
  snake.unshift(wrappedHead); // Add new head to front of snake

  // Check if snake ate food
  if (wrappedHead.x === food.x && wrappedHead.y === food.y) {
    score += 10; // Increase score
    generateFood(); // Generate new food
  } else {
    snake.pop(); // Remove tail if no food eaten
  }
}

// Check for collisions with walls and self
function checkCollision() {
  const head = snake[0];

  // Remove wall collision check - delete these lines
  // if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
  //     gameOver = true;
  // }

  // Check self collision
  for (let i = 1; i < snake.length; i++) {
    if (head.x === snake[i].x && head.y === snake[i].y) {
      gameOver = true;
    }
  }

  // Check collision with obstacles
  obstacles.forEach((obstacle) => {
    if (head.x === obstacle.x && head.y === obstacle.y) {
      gameOver = true;
    }
  });
}

// Draw the snake on the canvas
function drawSnake() {
  snake.forEach((segment, index) => {
    // Create gradient for snake body
    const gradient = ctx.createLinearGradient(
      segment.x * gridSize,
      segment.y * gridSize,
      segment.x * gridSize + gridSize,
      segment.y * gridSize + gridSize
    );
    gradient.addColorStop(0, COLORS.snake.body);
    gradient.addColorStop(1, COLORS.snake.border);

    ctx.fillStyle = gradient;
    ctx.strokeStyle = COLORS.snake.border;

    // Draw rounded rectangle for each segment
    roundedRect(
      ctx,
      segment.x * gridSize + 1,
      segment.y * gridSize + 1,
      gridSize - 2,
      gridSize - 2,
      5
    );

    // Draw eyes on the head
    if (index === 0) {
      drawEyes(segment);
    }
  });
}

// Add this new function for drawing rounded rectangles
function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

// Add this new function for drawing snake eyes
function drawEyes(head) {
  const eyeSize = 3;
  ctx.fillStyle = "white";
  ctx.strokeStyle = "#2c3e50";

  // Left eye
  ctx.beginPath();
  ctx.arc(
    head.x * gridSize + gridSize / 3,
    head.y * gridSize + gridSize / 3,
    eyeSize,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.stroke();

  // Right eye
  ctx.beginPath();
  ctx.arc(
    head.x * gridSize + (gridSize * 2) / 3,
    head.y * gridSize + gridSize / 3,
    eyeSize,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.stroke();
}

// Draw the food on the canvas
function drawFood() {
  ctx.fillStyle = COLORS.food.fill;
  ctx.strokeStyle = COLORS.food.border;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.arc(
    food.x * gridSize + gridSize / 2,
    food.y * gridSize + gridSize / 2,
    gridSize / 2 - 2,
    0,
    Math.PI * 2
  );
  ctx.fill();
  ctx.stroke();
}

// Draw the obstacles on the canvas
function drawObstacles() {
  ctx.fillStyle = COLORS.obstacle.fill;
  ctx.strokeStyle = COLORS.obstacle.border;

  obstacles.forEach((obstacle) => {
    roundedRect(
      ctx,
      obstacle.x * gridSize + 1,
      obstacle.y * gridSize + 1,
      gridSize - 2,
      gridSize - 2,
      3
    );
  });
}

// Generate new food at random position
function generateFood() {
  food.x = Math.floor(Math.random() * tileCount);
  food.y = Math.floor(Math.random() * tileCount);
}

// Generate obstacles at random positions
function generateObstacles() {
  const numberOfObstacles = Math.floor(Math.random() * 5) + 5; // You can adjust this number
  obstacles = [];

  for (let i = 0; i < numberOfObstacles; i++) {
    let obstacle;
    let valid;

    do {
      valid = true;
      obstacle = {
        x: Math.floor(Math.random() * tileCount),
        y: Math.floor(Math.random() * tileCount),
      };

      // Check if obstacle overlaps with snake
      snake.forEach((segment) => {
        if (segment.x === obstacle.x && segment.y === obstacle.y) {
          valid = false;
        }
      });

      // Check if obstacle overlaps with food
      if (obstacle.x === food.x && obstacle.y === food.y) {
        valid = false;
      }
    } while (!valid);

    console.log("Generated obstacle at:", obstacle);

    obstacles.push(obstacle);
  }
}

// Draw current score on canvas
function drawScore() {
  // Remove canvas score drawing
  const scoreBoard = document.getElementById("scoreBoard");
  scoreBoard.textContent = "Score: " + score;
}

// Wrap the position to the other side of the canvas
function wrapPosition(position) {
  if (position.x < 0) {
    position.x = tileCount - 1;
  } else if (position.x >= tileCount) {
    position.x = 0;
  }
  if (position.y < 0) {
    position.y = tileCount - 1;
  } else if (position.y >= tileCount) {
    position.y = 0;
  }
  return position;
}

// Update the game over display
function drawGameOver() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "white";
  ctx.font = "bold 50px Arial";
  ctx.textAlign = "center";
  ctx.fillText("Game Over!", canvas.width / 2, canvas.height / 2);

  ctx.font = "25px Arial";
  ctx.fillText(
    `Final Score: ${score}`,
    canvas.width / 2,
    canvas.height / 2 + 50
  );
}

// Generate initial obstacles
generateObstacles();

// Start the game loop
drawGame();
