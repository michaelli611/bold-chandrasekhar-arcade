import React, { useState } from 'react';
import { getTopScores } from '../utils/leaderboard';

const Leaderboard = ({ onBack }) => {
  const [filter, setFilter] = useState(null); // null means all games
  
  const scores = getTopScores(filter, 15);

  return (
    <div className="screen">
      <h2 className="title" style={{ fontSize: '2rem' }}>LEADERBOARD</h2>
      
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <button className="button" onClick={() => setFilter(null)}>ALL</button>
        <button className="button" onClick={() => setFilter('PONG')}>PONG</button>
        <button className="button" onClick={() => setFilter('TETRIS')}>TETRIS</button>
        <button className="button" onClick={() => setFilter('SPACE INVADERS')}>INVADERS</button>
      </div>

      {scores.length === 0 ? (
        <p>No scores yet. Be the first!</p>
      ) : (
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>RANK</th>
              <th>NAME</th>
              <th>SCORE</th>
              <th>GAME</th>
            </tr>
          </thead>
          <tbody>
            {scores.map((s, idx) => (
              <tr key={s.id} className={idx < 3 ? `rank-${idx + 1}` : ''}>
                <td>{idx + 1}</td>
                <td>{s.name}</td>
                <td>{s.score}</td>
                <td>{s.game}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <button className="button button-alt" style={{ marginTop: '3rem' }} onClick={onBack}>BACK TO MENU</button>
    </div>
  );
};

export default Leaderboard;
