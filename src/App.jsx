import React, { useState } from 'react';
import Menu from './components/Menu';
import Leaderboard from './components/Leaderboard';
import Pong from './games/Pong';
import Tetris from './games/Tetris';
import SpaceInvaders from './games/SpaceInvaders';

function App() {
  const [currentScreen, setCurrentScreen] = useState('menu');

  const renderScreen = () => {
    switch(currentScreen) {
      case 'menu':
        return <Menu onSelectGame={setCurrentScreen} onViewLeaderboard={() => setCurrentScreen('leaderboard')} />;
      case 'leaderboard':
        return <Leaderboard onBack={() => setCurrentScreen('menu')} />;
      case 'pong':
        return <Pong onMainMenu={() => setCurrentScreen('menu')} />;
      case 'tetris':
        return <Tetris onMainMenu={() => setCurrentScreen('menu')} />;
      case 'invaders':
        return <SpaceInvaders onMainMenu={() => setCurrentScreen('menu')} />;
      default:
        return <Menu onSelectGame={setCurrentScreen} onViewLeaderboard={() => setCurrentScreen('leaderboard')} />;
    }
  };

  return (
    <>
      {renderScreen()}
    </>
  );
}

export default App;
