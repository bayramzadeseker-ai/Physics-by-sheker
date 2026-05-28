export default defineEventHandler(async (event) => {
  const user = requireAuth(event);

  const body = await readBody(event);
  const { topicId, answers } = body || {};

  if (!topicId || !answers) {
    throw createError({ statusCode: 400, statusMessage: 'Məlumatlar çatışmır.' });
  }

  const topic = db.getTopicById(topicId);
  if (!topic) {
    throw createError({ statusCode: 404, statusMessage: 'Mövzu tapılmadı.' });
  }

  const dbQuestions = db.getQuestionsByTopic(topicId);
  if (dbQuestions.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Bu mövzuya aid sual tapılmadı.' });
  }

  let correctCount = 0;
  const detailedFeedback: Record<string, any> = {};

  dbQuestions.forEach(q => {
    const userAns = answers[q.id];
    const isCorrect = userAns !== undefined && parseInt(userAns, 10) === q.correctIndex;
    if (isCorrect) {
      correctCount++;
    }
    detailedFeedback[q.id] = {
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      isCorrect
    };
  });

  const totalQuestions = dbQuestions.length;
  const score = Math.round((correctCount / totalQuestions) * 100);

  db.saveResult({
    userId: user.id,
    type: 'test',
    topicId,
    topicTitle: topic.title,
    score,
    correctCount,
    totalCount: totalQuestions
  });

  return {
    message: 'Test nəticəniz qeyd olundu.',
    result: {
      score,
      correctCount,
      totalCount: totalQuestions,
      feedback: detailedFeedback
    }
  };
});
