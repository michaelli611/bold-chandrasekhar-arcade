import React, { useEffect, useRef, useState } from 'react';
import GameOver from '../components/GameOver';

const SpaceInvaders = ({ onMainMenu }) => {
  const canvasRef = useRef(null);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (gameOver) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let reqId;

    const player = {
      x: canvas.width / 2 - 20,
      y: canvas.height - 40,
      width: 40,
      height: 20,
      speed: 5,
      dx: 0
    };

    let bullets = [];
    let enemies = [];
    let enemyDirection = 1;
    let enemySpeed = 1;
    let enemyDownStep = 20;
    let currentScore = 0;

    const createEnemies = () => {
      enemies = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 8; c++) {
          enemies.push({
            x: 50 + c * 60,
            y: 50 + r * 50,
            width: 30,
            height: 20,
            status: 1
          });
        }
      }
      enemySpeed += 0.5; // faster each wave
    };

    createEnemies();

    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') player.dx = -player.speed;
      if (e.key === 'ArrowRight') player.dx = player.speed;
      if (e.key === ' ') {
        bullets.push({ x: player.x + player.width / 2 - 2, y: player.y, width: 4, height: 10, speed: 7 });
      }
    };

    const handleKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') player.dx = 0;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const update = () => {
      if (gameOver) return;

      // Player move
      player.x += player.dx;
      if (player.x < 0) player.x = 0;
      if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;

      // Bullets move
      bullets.forEach((b, index) => {
        b.y -= b.speed;
        if (b.y < 0) bullets.splice(index, 1);
      });

      // Enemies move
      let hitWall = false;
      enemies.forEach(e => {
        if (e.status === 1) {
          e.x += enemySpeed * enemyDirection;
          if (e.x <= 0 || e.x + e.width >= canvas.width) {
            hitWall = true;
          }
        }
      });

      if (hitWall) {
        enemyDirection *= -1;
        enemies.forEach(e => {
          if (e.status === 1) {
            e.y += enemyDownStep;
            if (e.y + e.height >= player.y) {
              setScore(currentScore);
              setGameOver(true);
            }
          }
        });
      }

      // Collision Bullet - Enemy
      bullets.forEach((b, bIndex) => {
        enemies.forEach((e, eIndex) => {
          if (e.status === 1) {
            if (b.x > e.x && b.x < e.x + e.width && b.y > e.y && b.y < e.y + e.height) {
              e.status = 0;
              bullets.splice(bIndex, 1);
              currentScore += 10;
            }
          }
        });
      });

      // Check if all enemies dead
      if (enemies.every(e => e.status === 0)) {
        createEnemies(); // Next wave
      }

      // Draw
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Player
      ctx.fillStyle = 'var(--accent-green)';
      ctx.fillRect(player.x, player.y, player.width, player.height);

      // Draw Bullets
      ctx.fillStyle = 'var(--accent-yellow)';
      bullets.forEach(b => {
        ctx.fillRect(b.x, b.y, b.width, b.height);
      });

      // Draw Enemies
      ctx.fillStyle = 'var(--accent-neon)';
      enemies.forEach(e => {
        if (e.status === 1) {
          ctx.fillRect(e.x, e.y, e.width, e.height);
        }
      });

      // Draw Score
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '20px "Press Start 2P"';
      ctx.fillText(`SCORE:${currentScore}`, 10, 30);

      reqId = requestAnimationFrame(update);
    };

    update();

    return () => {
      cancelAnimationFrame(reqId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameOver]);

  return (
    <div className="screen">
      <h2 className="title" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>SPACE INVADERS</h2>
      <div className="game-container">
        <canvas ref={canvasRef} width={600} height={500} />
      </div>

      {gameOver && (
        <GameOver 
          score={score} 
          gameName="SPACE INVADERS" 
          onRestart={() => setGameOver(false)} 
          onMainMenu={onMainMenu} 
        />
      )}
    </div>
  );
};

export default SpaceInvaders;
