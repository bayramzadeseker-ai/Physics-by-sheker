export default defineEventHandler((event) => {
  const user = requireAuth(event);

  const userResults = db.getUserResults(user.id);

  const totalQuizzes = userResults.length;
  const testResults = userResults.filter(r => r.type === 'test');
  const examResults = userResults.filter(r => r.type === 'exam');

  const averageScore = totalQuizzes > 0
    ? Math.round(userResults.reduce((sum, r) => sum + r.score, 0) / totalQuizzes)
    : 0;

  const completedTopics = [...new Set(
    testResults
      .filter(r => r.score >= 60)
      .map(r => r.topicId)
  )];

  return {
    user,
    stats: {
      totalQuizzes,
      testCount: testResults.length,
      examCount: examResults.length,
      averageScore,
      completedTopicsCount: completedTopics.length,
      history: userResults.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    }
  };
});
