import React from 'react';

const Menu = ({ onSelectGame, onViewLeaderboard }) => {
  return (
    <div className="screen">
      <h1 className="title">WEB ARCADE</h1>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '300px' }}>
        <button className="button" onClick={() => onSelectGame('pong')}>
          PLAY PONG
        </button>
        <button className="button" onClick={() => onSelectGame('tetris')}>
          PLAY TETRIS
        </button>
        <button className="button" onClick={() => onSelectGame('invaders')}>
          SPACE INVADERS
        </button>
        
        <div style={{ margin: '2rem 0', borderBottom: '2px solid rgba(255,255,255,0.1)' }}></div>
        
        <button className="button button-alt" onClick={onViewLeaderboard}>
          LEADERBOARDS
        </button>
      </div>
    </div>
  );
};

export default Menu;
