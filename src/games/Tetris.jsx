import React, { useEffect, useRef, useState } from 'react';
import GameOver from '../components/GameOver';

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

const COLORS = [
  null,
  '#00ffff', // I - cyan
  '#0000ff', // J - blue
  '#ff7f00', // L - orange
  '#ffff00', // O - yellow
  '#00ff00', // S - green
  '#800080', // T - purple
  '#ff0000'  // Z - red
];

const SHAPES = [
  [],
  [[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]], // I
  [[2,0,0], [2,2,2], [0,0,0]], // J
  [[0,0,3], [3,3,3], [0,0,0]], // L
  [[4,4], [4,4]], // O
  [[0,5,5], [5,5,0], [0,0,0]], // S
  [[0,6,0], [6,6,6], [0,0,0]], // T
  [[7,7,0], [0,7,7], [0,0,0]]  // Z
];

const Tetris = ({ onMainMenu }) => {
  const canvasRef = useRef(null);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (gameOver) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    let board = Array.from({length: ROWS}, () => Array(COLS).fill(0));
    let currentPiece = createPiece();
    let dropCounter = 0;
    let dropInterval = 1000;
    let lastTime = 0;
    let reqId;
    let currentScore = 0;

    function createPiece() {
      const typeId = Math.floor(Math.random() * 7) + 1;
      return {
        matrix: SHAPES[typeId],
        pos: { x: Math.floor(COLS / 2) - Math.floor(SHAPES[typeId][0].length / 2), y: 0 }
      };
    }

    function drawMatrix(matrix, offset) {
      matrix.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value !== 0) {
            ctx.fillStyle = COLORS[value];
            ctx.fillRect((x + offset.x) * BLOCK_SIZE, (y + offset.y) * BLOCK_SIZE, BLOCK_SIZE - 1, BLOCK_SIZE - 1);
          }
        });
      });
    }

    function merge(board, piece) {
      piece.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value !== 0) {
            board[y + piece.pos.y][x + piece.pos.x] = value;
          }
        });
      });
    }

    function collide(board, piece) {
      const m = piece.matrix;
      const o = piece.pos;
      for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
          if (m[y][x] !== 0 &&
             (board[y + o.y] && board[y + o.y][x + o.x]) !== 0) {
            return true;
          }
        }
      }
      return false;
    }

    function pieceDrop() {
      currentPiece.pos.y++;
      if (collide(board, currentPiece)) {
        currentPiece.pos.y--;
        merge(board, currentPiece);
        sweep();
        currentPiece = createPiece();
        if (collide(board, currentPiece)) {
          // Game Over
          setScore(currentScore);
          setGameOver(true);
        }
      }
      dropCounter = 0;
    }

    function pieceMove(offset) {
      currentPiece.pos.x += offset;
      if (collide(board, currentPiece)) {
        currentPiece.pos.x -= offset;
      }
    }

    function rotate(matrix) {
      const N = matrix.length;
      const res = Array.from({length: N}, () => Array(N).fill(0));
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
          res[j][N - 1 - i] = matrix[i][j];
        }
      }
      return res;
    }

    function pieceRotate() {
      const pos = currentPiece.pos.x;
      let offset = 1;
      const oldMatrix = currentPiece.matrix;
      currentPiece.matrix = rotate(currentPiece.matrix);
      while (collide(board, currentPiece)) {
        currentPiece.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > currentPiece.matrix[0].length) {
          currentPiece.matrix = oldMatrix;
          currentPiece.pos.x = pos;
          return;
        }
      }
    }

    function pieceHardDrop() {
      while (!collide(board, currentPiece)) {
        currentPiece.pos.y++;
      }
      currentPiece.pos.y--;
      merge(board, currentPiece);
      sweep();
      currentPiece = createPiece();
      if (collide(board, currentPiece)) {
        setScore(currentScore);
        setGameOver(true);
      }
      dropCounter = 0;
    }

    function sweep() {
      let rowCount = 0;
      outer: for (let y = ROWS - 1; y >= 0; --y) {
        for (let x = 0; x < COLS; ++x) {
          if (board[y][x] === 0) continue outer;
        }
        const row = board.splice(y, 1)[0].fill(0);
        board.unshift(row);
        ++y;
        rowCount++;
      }
      if (rowCount > 0) {
        currentScore += rowCount * 100;
        // Speed up
        dropInterval = Math.max(100, dropInterval - 50);
      }
    }

    function update(time = 0) {
      if (gameOver) return;
      const deltaTime = time - lastTime;
      lastTime = time;

      dropCounter += deltaTime;
      if (dropCounter > dropInterval) {
        pieceDrop();
      }

      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      drawMatrix(board, {x: 0, y: 0});
      drawMatrix(currentPiece.matrix, currentPiece.pos);

      // Score display
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.font = '20px "Press Start 2P"';
      ctx.fillText(`SCORE:${currentScore}`, 10, 30);

      reqId = requestAnimationFrame(update);
    }

    const handleKeyDown = (e) => {
      if (gameOver) return;
      if (e.key === 'ArrowLeft') {
        pieceMove(-1);
      } else if (e.key === 'ArrowRight') {
        pieceMove(1);
      } else if (e.key === 'ArrowDown') {
        pieceDrop();
      } else if (e.key === 'ArrowUp') {
        pieceRotate();
      } else if (e.key === ' ') {
        pieceHardDrop();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    update();

    return () => {
      cancelAnimationFrame(reqId);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [gameOver]);

  return (
    <div className="screen">
      <h2 className="title" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>TETRIS</h2>
      <div className="game-container">
        <canvas ref={canvasRef} width={COLS * BLOCK_SIZE} height={ROWS * BLOCK_SIZE} />
      </div>

      {gameOver && (
        <GameOver 
          score={score} 
          gameName="TETRIS" 
          onRestart={() => setGameOver(false)} 
          onMainMenu={onMainMenu} 
        />
      )}
    </div>
  );
};

export default Tetris;
