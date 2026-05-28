<script setup lang="ts">
import { nextTick } from 'vue';

const currentUser = useState<any>('user');

const loading = ref(true);
const errorMsg = ref('');
const examStarted = ref(false);
const examSubmitted = ref(false);
const examResults = ref<any>(null);

const questions = ref<any[]>([]);
const currentIndex = ref(0);
const userAnswers = ref<Record<string, number>>({});
const flaggedQuestions = ref(new Set<string>());

// Timer configurations
const durationMinutes = ref(20);
const totalConfiguredQuestions = ref(15);
const timeLeft = ref(20 * 60);
const timerInterval = ref<any>(null);
const topicMap = ref<Record<string, string>>({});

const fetchExamInfo = async () => {
  try {
    // 1. Fetch topic map for names
    const topics: any = await $fetch('/api/topics');
    topics.forEach((t: any) => {
      topicMap.value[t.id] = t.title;
    });

    // 2. Fetch exam configuration (duration and question count)
    const config: any = await $fetch('/api/questions/exam-info');
    durationMinutes.value = config.durationMinutes;
    totalConfiguredQuestions.value = config.totalQuestions;
    timeLeft.value = config.durationMinutes * 60;
  } catch (err) {
    console.error('Error fetching exam configuration:', err);
  }
};

const startExam = async () => {
  if (!currentUser.value) {
    navigateTo('/login?redirect=' + encodeURIComponent('/exam'));
    return;
  }

  loading.value = true;
  errorMsg.value = '';
  try {
    const data: any = await $fetch('/api/questions/exam-questions');
    questions.value = data;
    if (questions.value.length === 0) {
      errorMsg.value = 'Sistemdə sınaq üçün sual tapılmadı.';
      return;
    }

    examStarted.value = true;
    examSubmitted.value = false;
    currentIndex.value = 0;
    userAnswers.value = {};
    flaggedQuestions.value.clear();
    
    // Reset timer
    timeLeft.value = durationMinutes.value * 60;
    startTimer();
    renderMath();
  } catch (err: any) {
    errorMsg.value = err.data?.statusMessage || 'Sınaq suallarını yükləmək mümkün olmadı.';
  } finally {
    loading.value = false;
  }
};

const startTimer = () => {
  if (timerInterval.value) clearInterval(timerInterval.value);

  timerInterval.value = setInterval(() => {
    timeLeft.value--;

    if (timeLeft.value <= 0) {
      clearInterval(timerInterval.value);
      alert('İmtahan vaxtı başa çatdı! Cavablarınız avtomatik yoxlanılır.');
      autoSubmitExam();
    }
  }, 1000);
};

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const handleOptionSelect = (qId: string, optIndex: number) => {
  if (examSubmitted.value) return;
  userAnswers.value[qId] = optIndex;
};

const handleFlagToggle = () => {
  const qId = questions.value[currentIndex.value].id;
  if (flaggedQuestions.value.has(qId)) {
    flaggedQuestions.value.delete(qId);
  } else {
    flaggedQuestions.value.add(qId);
  }
};

const handleNext = () => {
  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++;
    renderMath();
  } else {
    if (examSubmitted.value) {
      // In review mode, return to results view
      examStarted.value = false;
    } else {
      confirmSubmit();
    }
  }
};

const handlePrev = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--;
    renderMath();
  }
};

const confirmSubmit = () => {
  if (confirm('İmtahanı bitirmək istədiyinizdən əminsiniz? Bütün cavablarınız yoxlanılacaq.')) {
    submitExam();
  }
};

const autoSubmitExam = () => {
  submitExam();
};

const submitExam = async () => {
  if (timerInterval.value) clearInterval(timerInterval.value);

  loading.value = true;
  examStarted.value = false;
  try {
    const data: any = await $fetch('/api/questions/submit-exam', {
      method: 'POST',
      body: { answers: userAnswers.value }
    });
    examResults.value = data.result;
    examSubmitted.value = true;
    renderMath();
  } catch (err: any) {
    alert(err.data?.statusMessage || 'İmtahan nəticəsi göndərilərkən xəta yarandı.');
    examStarted.value = true; // return to exam on error
    startTimer();
  } finally {
    loading.value = false;
  }
};

const startReviewMode = () => {
  examStarted.value = true;
  currentIndex.value = 0;
  renderMath();
};

const renderMath = () => {
  nextTick(() => {
    if (typeof window !== 'undefined' && (window as any).renderMathInElement) {
      (window as any).renderMathInElement(document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$', right: '$', display: false }
        ],
        throwOnError: false
      });
    }
  });
};

onMounted(() => {
  fetchExamInfo().then(() => {
    loading.value = false;
  });
});

onUnmounted(() => {
  if (timerInterval.value) clearInterval(timerInterval.value);
});
</script>

<template>
  <div style="max-width: 1000px; margin: 0 auto; padding: 1.5rem;">
    <!-- Loading Screen -->
    <div v-if="loading" style="text-align: center; padding: 4rem;">
      <i class="fas fa-atom fa-spin" style="font-size: 3rem; color: var(--accent-blue); margin-bottom: 1.5rem;"></i>
      <h3 style="color: #fff; margin-bottom: 0.5rem;">Sınaq İmtahanı Qurulur</h3>
      <p style="color: var(--color-text-muted);">Müxtəlif mövzulardan suallar hazırlanır...</p>
    </div>

    <!-- Error Screen -->
    <div v-else-if="errorMsg" style="text-align: center; padding: 3rem; color: var(--color-danger);">
      <i class="fas fa-exclamation-circle" style="font-size: 3rem; margin-bottom: 1.5rem;"></i>
      <p>{{ errorMsg }}</p>
      <button @click="startExam" class="btn btn-secondary" style="margin-top: 1rem; cursor: pointer;">Yenidən Sına</button>
    </div>

    <!-- Intro State (Start Screen) -->
    <div v-else-if="!examStarted && !examSubmitted" class="glass-panel" style="text-align: center; padding: 4rem; border: 1px solid var(--border-color);">
      <i class="fas fa-stopwatch" style="font-size: 4.5rem; color: var(--accent-purple); margin-bottom: 1.5rem; filter: drop-shadow(0 0 10px rgba(139,92,246,0.3));"></i>
      <h2 style="font-size: 2rem; color: #fff; margin-bottom: 0.5rem;">Ümumi Sınaq İmtahanı</h2>
      <p style="color: var(--color-text-muted); max-width: 600px; margin: 0 auto 2.5rem; line-height: 1.6;">
        Bu sınaq imtahanı bütün mövzulardan qarışıq sualları əhatə edir. Sınaq limiti <strong>{{ durationMinutes }} dəqiqədir</strong> və 
        toplam <strong>{{ totalConfiguredQuestions }} sualdan</strong> ibarətdir. İmtahanı başlatdığınız andan etibarən timer işə düşəcəkdir.
      </p>
      <button @click="startExam" class="btn btn-accent" style="padding: 0.9rem 2.5rem; font-size: 1.05rem; cursor: pointer;">
        İmtahanı Başlat <i class="fas fa-play" style="margin-left: 0.5rem;"></i>
      </button>
    </div>

    <!-- Exam Panel -->
    <div v-else-if="examStarted && questions.length > 0" class="exam-grid" style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;">
      <!-- Left Column: Question Area -->
      <div>
        <div class="glass-panel question-box" style="padding: 2.5rem; border: 1px solid var(--border-color); margin-bottom: 1.5rem;">
          <div class="quiz-header" style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 1rem; margin-bottom: 1.5rem;">
            <span style="font-weight: 700; font-size: 1.1rem; color: var(--accent-blue);">Sual {{ currentIndex + 1 }}</span>
            <span class="profile-role" style="margin-bottom: 0;">{{ topicMap[questions[currentIndex].topicId] || questions[currentIndex].topicId }}</span>
          </div>

          <div class="question-text" style="min-height: 80px; color: #fff; font-size: 1.1rem; font-weight: 500; margin-bottom: 2rem;">
            {{ questions[currentIndex].text }}
          </div>

          <div class="options-list" style="display: flex; flex-direction: column; gap: 1rem;">
            <button 
              v-for="(opt, idx) in questions[currentIndex].options" 
              :key="idx"
              class="option-btn"
              :class="{ 
                'selected': !examSubmitted && userAnswers[questions[currentIndex].id] === idx,
                'correct': examSubmitted && idx === examResults?.feedback[questions[currentIndex].id]?.correctIndex,
                'wrong': examSubmitted && userAnswers[questions[currentIndex].id] === idx && idx !== examResults?.feedback[questions[currentIndex].id]?.correctIndex
              }"
              @click="handleOptionSelect(questions[currentIndex].id, idx)"
              style="text-align: left; cursor: pointer;"
            >
              {{ opt }}
              <template v-if="examSubmitted">
                <i v-if="userAnswers[questions[currentIndex].id] === idx && idx === examResults?.feedback[questions[currentIndex].id]?.correctIndex" class="fas fa-check-circle" style="float: right; margin-top: 3px;"></i>
                <i v-else-if="userAnswers[questions[currentIndex].id] === idx" class="fas fa-times-circle" style="float: right; margin-top: 3px;"></i>
              </template>
            </button>
          </div>

          <!-- Explanation Panel in Review Mode -->
          <div v-if="examSubmitted" class="feedback-panel" style="margin-top: 2rem; padding: 1.25rem; background: rgba(255,255,255,0.01); border-left: 4px solid var(--accent-blue); border-radius: 4px;">
            <h4 style="margin-bottom: 0.5rem;">
              <span v-if="examResults?.feedback[questions[currentIndex].id]?.isCorrect" style="color: var(--color-success); font-weight: 700;">
                <i class="fas fa-check-circle"></i> Doğru Cavab!
              </span>
              <span v-else style="color: var(--color-danger); font-weight: 700;">
                <i class="fas fa-times-circle"></i> Yanlış Cavab!
              </span>
            </h4>
            <div style="font-size: 0.95rem; color: #fff; margin-top: 0.5rem;">
              <strong>Düzgün cavab variantı: {{ ['A', 'B', 'C', 'D'][examResults?.feedback[questions[currentIndex].id]?.correctIndex] }}</strong>
              <p style="margin-top: 0.5rem; color: var(--color-text-muted); white-space: pre-line;">
                {{ examResults?.feedback[questions[currentIndex].id]?.explanation || 'Bu sual üçün xüsusi izah əlavə edilməyib.' }}
              </p>
            </div>
          </div>
        </div>

        <div class="quiz-navigation" style="display: flex; justify-content: space-between;">
          <button @click="handlePrev" :disabled="currentIndex === 0" class="btn btn-secondary" style="cursor: pointer;">
            <i class="fas fa-chevron-left" style="margin-right: 0.5rem;"></i> Əvvəlki
          </button>
          
          <button v-if="!examSubmitted" @click="handleFlagToggle" class="btn flag-btn" style="cursor: pointer;">
            <i :class="flaggedQuestions.has(questions[currentIndex].id) ? 'fas fa-flag' : 'far fa-flag'" style="margin-right: 0.5rem;"></i>
            {{ flaggedQuestions.has(questions[currentIndex].id) ? 'İşarələnib' : 'İşarələ' }}
          </button>

          <button @click="handleNext" class="btn btn-primary" style="cursor: pointer;">
            <span v-if="currentIndex === questions.length - 1 && examSubmitted">Hesabata Qayıt</span>
            <span v-else-if="currentIndex === questions.length - 1">İmtahanı Bitir</span>
            <span v-else>Növbəti</span>
            <i class="fas fa-chevron-right" style="margin-left: 0.5rem;"></i>
          </button>
        </div>
      </div>

      <!-- Right Column: Sidebar Stats and Nav Matrix -->
      <div style="display: flex; flex-direction: column; gap: 1.5rem;">
        <!-- Timer Card -->
        <div class="glass-panel exam-nav-panel" style="text-align: center; padding: 1.5rem; border: 1px solid var(--border-color);">
          <h4 style="color: var(--color-text-muted); font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 0.5rem;">
            {{ examSubmitted ? 'İmtahan Bitib' : 'Qalan Vaxt' }}
          </h4>
          <div 
            v-if="!examSubmitted" 
            style="font-family: var(--font-mono); font-size: 2.2rem; font-weight: 700;" 
            :style="{ color: timeLeft < 120 ? 'var(--color-danger)' : 'var(--color-warning)' }"
          >
            {{ formatTime(timeLeft) }}
          </div>
          <div v-else style="font-size: 1.1rem; font-weight: 600; color: var(--accent-purple); margin-top: 0.5rem;">
            Yoxlama Rejimi
          </div>
        </div>

        <!-- Question Matrix Card -->
        <div class="glass-panel exam-nav-panel" style="padding: 1.5rem; border: 1px solid var(--border-color);">
          <h4 style="font-size: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem; margin-bottom: 1rem; color: #fff;">Suallar Paneli</h4>
          <p style="font-size: 0.8rem; color: var(--color-text-muted); margin-bottom: 1rem;">Suallara keçid etmək üçün klikləyin:</p>
          
          <div class="exam-questions-grid" style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.5rem;">
            <button 
              v-for="(q, idx) in questions" 
              :key="q.id"
              class="exam-nav-btn"
              :class="{ 
                'active': currentIndex === idx,
                'flagged': !examSubmitted && flaggedQuestions.has(q.id),
                'answered': !examSubmitted && userAnswers[q.id] !== undefined,
                'correct': examSubmitted && examResults?.feedback[q.id]?.isCorrect,
                'wrong': examSubmitted && !examResults?.feedback[q.id]?.isCorrect && userAnswers[q.id] !== undefined
              }"
              @click="currentIndex = idx; renderMath();"
              style="cursor: pointer;"
            >
              {{ idx + 1 }}
            </button>
          </div>

          <button 
            v-if="!examSubmitted" 
            @click="confirmSubmit" 
            class="btn btn-danger" 
            style="width: 100%; margin-top: 1.5rem; padding: 0.75rem; cursor: pointer;"
          >
            İmtahanı Bitir <i class="fas fa-check-double" style="margin-left: 0.5rem;"></i>
          </button>
          <button 
            v-else 
            @click="examStarted = false" 
            class="btn btn-accent" 
            style="width: 100%; margin-top: 1.5rem; padding: 0.75rem; cursor: pointer;"
          >
            Hesabata Qayıt <i class="fas fa-undo" style="margin-left: 0.5rem;"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Results Panel -->
    <div v-else-if="examSubmitted && examResults" class="glass-panel result-screen" style="max-width: 800px; margin: 0 auto; text-align: center; padding: 3rem; border: 1px solid var(--border-color);">
      <i class="fas fa-graduation-cap" style="font-size: 4.5rem; color: var(--accent-purple); margin-bottom: 1rem; filter: drop-shadow(0 0 10px rgba(139,92,246,0.3));"></i>
      <h2 style="font-size: 2rem; margin-bottom: 0.5rem; color: #fff;">İmtahan Tamamlandı!</h2>
      <p style="color: var(--color-text-muted); margin-bottom: 2.5rem;">Ümumi imtahan simulyasiyasının nəticələri</p>
      
      <div class="result-breakdown-grid" style="display: grid; grid-template-columns: 1fr 2fr; gap: 2.5rem; text-align: left; align-items: center; margin-bottom: 2.5rem;">
        <div style="text-align: center; border-right: 1px solid var(--border-color); padding-right: 2rem;">
          <div 
            class="result-circle result-score-glow" 
            :style="{ 
              color: examResults.score >= 60 ? 'var(--color-success)' : 'var(--color-danger)',
              borderColor: examResults.score >= 60 ? 'var(--color-success)' : 'var(--color-danger)'
            }"
            style="margin-bottom: 1rem;"
          >
            {{ examResults.score }}%
          </div>
          <p style="font-weight: 600; color: #fff;" id="exam-result-summary">
            {{ examResults.totalCount }} sualdan {{ examResults.correctCount }} düzgün
          </p>
        </div>
        
        <div>
          <h3 style="font-size: 1.2rem; margin-bottom: 1rem; color: #fff;">Mövzular üzrə Analiz</h3>
          <div id="exam-topic-analysis-list" style="display: flex; flex-direction: column; gap: 0.75rem;">
            <div v-for="stat in examResults.topicStats" :key="stat.title">
              <div style="display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 0.25rem;">
                <span style="color: #fff;">{{ stat.title }}</span>
                <span style="font-weight: 600; color: #fff;">{{ stat.correct }}/{{ stat.total }} ({{ Math.round((stat.correct / stat.total) * 100) }}%)</span>
              </div>
              <div style="height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden;">
                <div 
                  :style="{ 
                    width: `${Math.round((stat.correct / stat.total) * 100)}%`,
                    background: (stat.correct / stat.total) >= 0.8 ? 'var(--color-success)' : (stat.correct / stat.total) >= 0.5 ? 'var(--color-warning)' : 'var(--color-danger)'
                  }"
                  style="height: 100%;"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style="display: flex; justify-content: center; gap: 1rem; flex-wrap: wrap;">
        <button @click="startExam" class="btn btn-secondary" style="cursor: pointer;">
          <i class="fas fa-redo" style="margin-right: 0.5rem;"></i> Yenidən Sına
        </button>
        <button @click="startReviewMode" class="btn btn-accent" style="cursor: pointer;">
          <i class="fas fa-search" style="margin-right: 0.5rem;"></i> Cavabları və İzahları İncele
        </button>
        <NuxtLink to="/profile" class="btn btn-primary" style="text-decoration: none; display: inline-block;">
          <i class="fas fa-user" style="margin-right: 0.5rem;"></i> Profilə Keç
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
