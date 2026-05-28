export default defineEventHandler(async (event) => {
  const user = requireAuth(event);

  const body = await readBody(event);
  const { answers } = body || {};

  if (!answers) {
    throw createError({ statusCode: 400, statusMessage: 'Cavablar göndərilməyib.' });
  }

  const allQuestions = db.getQuestions();
  const submittedIds = Object.keys(answers);

  if (submittedIds.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Ən azı bir sual cavablandırılmalıdır.' });
  }

  // Filter only the questions that were part of the exam
  const examQuestions = allQuestions.filter(q => submittedIds.includes(q.id));

  let correctCount = 0;
  const detailedFeedback: Record<string, any> = {};
  const topicStats: Record<string, any> = {};

  examQuestions.forEach(q => {
    const userAns = answers[q.id];
    const isCorrect = userAns !== undefined && parseInt(userAns, 10) === q.correctIndex;

    if (isCorrect) {
      correctCount++;
    }

    if (!topicStats[q.topicId]) {
      const topic = db.getTopicById(q.topicId);
      topicStats[q.topicId] = {
        title: topic ? topic.title : q.topicId,
        total: 0,
        correct: 0
      };
    }
    topicStats[q.topicId].total++;
    if (isCorrect) {
      topicStats[q.topicId].correct++;
    }

    detailedFeedback[q.id] = {
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      isCorrect
    };
  });

  const totalQuestions = examQuestions.length;
  const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  db.saveResult({
    userId: user.id,
    type: 'exam',
    score,
    correctCount,
    totalCount: totalQuestions
  });

  return {
    message: 'İmtahan nəticəniz qeyd olundu.',
    result: {
      score,
      correctCount,
      totalCount: totalQuestions,
      feedback: detailedFeedback,
      topicStats: Object.values(topicStats)
    }
  };
});
