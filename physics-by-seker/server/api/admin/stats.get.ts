export default defineEventHandler((event) => {
  requireAdmin(event);

  const users = db.getUsers();
  const topics = db.getTopics();
  const questions = db.getQuestions();
  const results = db.getResults();

  const totalUsers = users.length;
  const totalTopics = topics.length;
  const totalQuestions = questions.length;
  const totalResults = results.length;

  const averageScore = totalResults > 0
    ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / totalResults)
    : 0;

  const userMap: Record<string, string> = {};
  users.forEach(u => {
    userMap[u.id] = u.username;
  });

  const recentResults = results
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10)
    .map(r => ({
      ...r,
      username: userMap[r.userId] || 'Silinmiş İstifadəçi'
    }));

  return {
    totalUsers,
    totalTopics,
    totalQuestions,
    totalResults,
    averageScore,
    recentResults
  };
});
