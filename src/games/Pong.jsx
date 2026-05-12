import React, { useEffect, useRef, useState } from 'react';
import GameOver from '../components/GameOver';

const Pong = ({ onMainMenu }) => {
  const canvasRef = useRef(null);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (gameOver) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Game state
    const paddleWidth = 10;
    const paddleHeight = 80;
    const player = { x: 20, y: canvas.height/2 - paddleHeight/2, score: 0, dy: 0 };
    const ai = { x: canvas.width - 30, y: canvas.height/2 - paddleHeight/2, score: 0, dy: 3 };
    const ball = { x: canvas.width/2, y: canvas.height/2, radius: 8, dx: 5, dy: 5, speed: 7 };

    // Input handling
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w') player.dy = -8;
      if (e.key === 'ArrowDown' || e.key === 's') player.dy = 8;
    };
    const handleKeyUp = (e) => {
      if (['ArrowUp', 'ArrowDown', 'w', 's'].includes(e.key)) player.dy = 0;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const resetBall = (direction) => {
      ball.x = canvas.width / 2;
      ball.y = canvas.height / 2;
      ball.speed = 7;
      ball.dx = direction * ball.speed;
      ball.dy = (Math.random() * 2 - 1) * ball.speed;
    };

    const drawRect = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    };

    const drawCircle = (x, y, r, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2, false);
      ctx.closePath();
      ctx.fill();
    };

    const drawText = (text, x, y, color) => {
      ctx.fillStyle = color;
      ctx.font = '30px "Press Start 2P"';
      ctx.fillText(text, x, y);
    };

    const update = () => {
      // Move player paddle
      player.y += player.dy;
      if (player.y < 0) player.y = 0;
      if (player.y + paddleHeight > canvas.height) player.y = canvas.height - paddleHeight;

      // Move AI paddle
      let aiCenter = ai.y + paddleHeight / 2;
      if (aiCenter < ball.y - 10) {
        ai.y += ai.dy;
      } else if (aiCenter > ball.y + 10) {
        ai.y -= ai.dy;
      }

      if (ai.y < 0) ai.y = 0;
      if (ai.y + paddleHeight > canvas.height) ai.y = canvas.height - paddleHeight;

      // Move ball
      ball.x += ball.dx;
      ball.y += ball.dy;

      // Wall collision (top and bottom)
      if (ball.y - ball.radius < 0 || ball.y + ball.radius > canvas.height) {
        ball.dy *= -1;
      }

      // Paddle collision
      let paddle = (ball.x < canvas.width / 2) ? player : ai;
      let bLeft = ball.x - ball.radius;
      let bRight = ball.x + ball.radius;
      let bTop = ball.y - ball.radius;
      let bBottom = ball.y + ball.radius;

      let pLeft = paddle.x;
      let pRight = paddle.x + paddleWidth;
      let pTop = paddle.y;
      let pBottom = paddle.y + paddleHeight;

      if (bRight > pLeft && bLeft < pRight && bBottom > pTop && bTop < pBottom) {
        // Hit
        let hitPoint = (ball.y - (paddle.y + paddleHeight / 2));
        hitPoint = hitPoint / (paddleHeight / 2); // Normalize -1 to 1

        let angle = (Math.PI / 4) * hitPoint; // max 45 degrees
        let direction = (ball.x < canvas.width / 2) ? 1 : -1;

        ball.dx = direction * ball.speed * Math.cos(angle);
        ball.dy = ball.speed * Math.sin(angle);

        // Increase speed
        ball.speed += 0.5;
        // Increase AI speed slightly as it gets harder
        ai.dy = 3 + (player.score * 0.5); 
      }

      // Scoring
      if (ball.x - ball.radius < 0) {
        // AI scores -> Game Over
        setScore(player.score);
        setGameOver(true);
      } else if (ball.x + ball.radius > canvas.width) {
        // Player scores
        player.score++;
        resetBall(-1);
      }
    };

    const draw = () => {
      // Clear
      drawRect(0, 0, canvas.width, canvas.height, '#000');
      
      // Net
      for (let i = 0; i <= canvas.height; i += 30) {
        drawRect(canvas.width/2 - 1, i, 2, 15, 'rgba(255, 255, 255, 0.2)');
      }

      drawText(player.score, canvas.width/4, 50, '#fff');
      drawText(ai.score, 3*canvas.width/4, 50, '#fff');

      drawRect(player.x, player.y, paddleWidth, paddleHeight, 'var(--accent-cyan)');
      drawRect(ai.x, ai.y, paddleWidth, paddleHeight, 'var(--accent-neon)');
      drawCircle(ball.x, ball.y, ball.radius, '#fff');
    };

    const loop = () => {
      update();
      draw();
      if (!gameOver) {
        animationFrameId = requestAnimationFrame(loop);
      }
    };

    loop();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameOver]);

  return (
    <div className="screen">
      <h2 className="title" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>PONG: SURVIVAL</h2>
      <div className="game-container">
        <canvas ref={canvasRef} width={800} height={500} />
      </div>
      
      {gameOver && (
        <GameOver 
          score={score} 
          gameName="PONG" 
          onRestart={() => setGameOver(false)} 
          onMainMenu={onMainMenu} 
        />
      )}
    </div>
  );
};

export default Pong;
