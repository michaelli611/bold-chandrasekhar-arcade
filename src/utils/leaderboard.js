const LEADERBOARD_KEY = 'arcade_leaderboard';

export const getLeaderboard = () => {
  const data = localStorage.getItem(LEADERBOARD_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
};

export const saveScore = (name, score, game) => {
  const currentLeaderboard = getLeaderboard();
  const newEntry = {
    id: Date.now().toString(),
    name: name.trim().toUpperCase() || 'ANON',
    score: Number(score),
    game,
    date: new Date().toISOString()
  };
  
  const newLeaderboard = [...currentLeaderboard, newEntry];
  // Sort descending by score
  newLeaderboard.sort((a, b) => b.score - a.score);
  
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(newLeaderboard));
  return newLeaderboard;
};

export const getTopScores = (game = null, limit = 10) => {
  let scores = getLeaderboard();
  if (game) {
    scores = scores.filter(s => s.game === game);
  }
  return scores.slice(0, limit);
};
