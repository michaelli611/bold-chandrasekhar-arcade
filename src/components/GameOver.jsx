import React, { useState } from 'react';
import { saveScore } from '../utils/leaderboard';

const GameOver = ({ score, gameName, onRestart, onMainMenu }) => {
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      saveScore(name, score, gameName);
      setSaved(true);
      // Wait a moment then go to main menu to see leaderboard
      setTimeout(() => {
        onMainMenu();
      }, 1000);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>GAME OVER</h2>
        <p>Final Score: {score}</p>
        
        {!saved ? (
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <input 
                type="text" 
                placeholder="ENTER NAME" 
                value={name}
                onChange={(e) => setName(e.target.value.toUpperCase())}
                maxLength={10}
                autoFocus
                required
              />
            </div>
            <button type="submit" className="button">SAVE SCORE</button>
            <button type="button" className="button button-alt" onClick={onRestart}>RETRY</button>
            <button type="button" className="button button-alt" onClick={onMainMenu}>MENU</button>
          </form>
        ) : (
          <div>
            <h3 style={{color: 'var(--accent-green)', marginTop: '2rem'}}>SCORE SAVED!</h3>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameOver;
