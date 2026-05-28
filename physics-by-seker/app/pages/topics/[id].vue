<script setup lang="ts">
import { nextTick } from 'vue';

const route = useRoute();
const id = route.params.id as string;

const currentUser = useState<any>('user');

const topic = ref<any>(null);
const loading = ref(true);
const errorMsg = ref('');
const activeTab = ref<'content' | 'test'>('content');

// Test State variables
const questions = ref<any[]>([]);
const testLoading = ref(false);
const testStarted = ref(false);
const testSubmitted = ref(false);
const testResults = ref<any>(null);
const currentQuestionIndex = ref(0);
const userAnswers = ref<Record<string, number>>({});
const submitLoading = ref(false);

const fetchTopic = async () => {
  try {
    const data: any = await $fetch(`/api/topics/${id}`);
    topic.value = data;
    renderMath();
  } catch (err) {
    console.error('Error fetching topic:', err);
    errorMsg.value = 'Mövzu məlumatlarını yükləmək mümkün olmadı.';
  } finally {
    loading.value = false;
  }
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

const startTest = async () => {
  if (!currentUser.value) {
    navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`);
    return;
  }
  
  testLoading.value = true;
  errorMsg.value = '';
  try {
    const data: any = await $fetch(`/api/questions/topic/${id}`);
    questions.value = data;
    if (questions.value.length === 0) {
      errorMsg.value = 'Bu mövzu üzrə sual tapılmadı.';
      return;
    }
    testStarted.value = true;
    testSubmitted.value = false;
    currentQuestionIndex.value = 0;
    userAnswers.value = {};
    renderMath();
  } catch (err: any) {
    errorMsg.value = err.data?.statusMessage || 'Sualları yükləmək alınmadı.';
  } finally {
    testLoading.value = false;
  }
};

const handleOptionSelect = (qId: string, optIndex: number) => {
  if (testSubmitted.value) return;
  userAnswers.value[qId] = optIndex;
};

const handleNext = () => {
  if (currentQuestionIndex.value < questions.value.length - 1) {
    currentQuestionIndex.value++;
    renderMath();
  }
};

const handlePrev = () => {
  if (currentQuestionIndex.value > 0) {
    currentQuestionIndex.value--;
    renderMath();
  }
};

const submitTest = async () => {
  if (Object.keys(userAnswers.value).length < questions.value.length) {
    if (!confirm('Bütün sualları cavablandırmamısınız. Yenə də testi bitirmək istəyirsiniz?')) {
      return;
    }
  }

  submitLoading.value = true;
  try {
    const data: any = await $fetch('/api/questions/submit-test', {
      method: 'POST',
      body: {
        topicId: id,
        answers: userAnswers.value
      }
    });
    testResults.value = data.result;
    testSubmitted.value = true;
    currentQuestionIndex.value = 0;
    renderMath();
  } catch (err: any) {
    alert(err.data?.statusMessage || 'Nəticə göndərilərkən xəta yarandı.');
  } finally {
    submitLoading.value = false;
  }
};

const switchTab = (tab: 'content' | 'test') => {
  activeTab.value = tab;
  renderMath();
};

onMounted(() => {
  fetchTopic();
});

watch(activeTab, () => {
  renderMath();
});
</script>

<template>
  <div style="max-width: 1000px; margin: 0 auto; padding: 1.5rem;">
    <!-- Loading Screen -->
    <div v-if="loading" style="text-align: center; padding: 4rem;">
      <i class="fas fa-atom fa-spin" style="font-size: 3rem; color: var(--accent-blue); margin-bottom: 1.5rem;"></i>
      <h3 style="color: #fff;">Mövzu məlumatları yüklənir...</h3>
    </div>

    <!-- Error Screen -->
    <div v-else-if="errorMsg && !testStarted" style="text-align: center; padding: 3rem; color: var(--color-danger);">
      <i class="fas fa-exclamation-circle" style="font-size: 3rem; margin-bottom: 1.5rem;"></i>
      <p>{{ errorMsg }}</p>
      <NuxtLink to="/topics" class="btn btn-secondary" style="margin-top: 1rem; text-decoration: none; display: inline-block;">Mövzulara qayıt</NuxtLink>
    </div>

    <div v-else-if="topic">
      <!-- Breadcrumbs and Header -->
      <div style="margin-bottom: 2rem;">
        <NuxtLink to="/topics" style="color: var(--accent-blue); text-decoration: none; font-size: 0.9rem;">
          <i class="fas fa-chevron-left"></i> Mövzulara qayıt
        </NuxtLink>
        <h1 style="font-size: 2.2rem; color: #fff; margin-top: 0.5rem; margin-bottom: 0.5rem;">{{ topic.title }}</h1>
        <p style="color: var(--color-text-muted);">{{ topic.description }}</p>
      </div>

      <!-- Tab Buttons -->
      <div class="admin-tabs" style="margin-bottom: 2rem;">
        <button 
          class="admin-tab-btn" 
          :class="{ 'active': activeTab === 'content' }"
          @click="switchTab('content')"
        >
          <i class="fas fa-book-open" style="margin-right: 0.5rem;"></i> Dərs İzahı
        </button>
        <button 
          class="admin-tab-btn" 
          :class="{ 'active': activeTab === 'test' }"
          @click="switchTab('test')"
        >
          <i class="fas fa-clipboard-check" style="margin-right: 0.5rem;"></i> Mövzu Testi
        </button>
      </div>

      <!-- TAB 1: CONTENT -->
      <div v-if="activeTab === 'content'">
        <div class="glass-panel" style="padding: 2.5rem; border: 1px solid var(--border-color); line-height: 1.8; color: #e5e7eb; margin-bottom: 2rem;">
          <!-- Content rendering KaTeX -->
          <div style="white-space: pre-line;" v-html="topic.content"></div>
        </div>

        <!-- Examples section -->
        <div v-if="topic.examples && topic.examples.length > 0">
          <h2 style="font-size: 1.5rem; color: #fff; margin-bottom: 1.5rem;">Həlli ilə Nümunələr</h2>
          <div style="display: grid; grid-template-columns: 1fr; gap: 1.5rem;">
            <div 
              v-for="(ex, index) in topic.examples" 
              :key="index"
              class="glass-panel"
              style="padding: 1.5rem; border: 1px solid var(--border-color); border-left: 4px solid var(--accent-purple);"
            >
              <h4 style="color: var(--accent-purple); font-size: 1rem; margin-bottom: 0.5rem;">Nümunə {{ index + 1 }}</h4>
              <p style="font-weight: 600; color: #fff; margin-bottom: 1rem; white-space: pre-line;">{{ ex.question }}</p>
              <div style="background: rgba(255,255,255,0.01); padding: 1rem; border-radius: 4px; border: 1px solid rgba(255,255,255,0.02); font-size: 0.95rem;">
                <strong style="color: var(--color-success);">Həlli:</strong>
                <p style="margin-top: 0.5rem; white-space: pre-line; color: var(--color-text-muted);">{{ ex.solution }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: TEST -->
      <div v-if="activeTab === 'test'">
        <!-- Intro state -->
        <div v-if="!testStarted" class="glass-panel" style="text-align: center; padding: 4rem; border: 1px solid var(--border-color);">
          <i class="fas fa-clipboard-check" style="font-size: 4rem; color: var(--accent-blue); margin-bottom: 1.5rem;"></i>
          <h2 style="color: #fff; margin-bottom: 0.5rem;">Mövzu Sınaq Testi</h2>
          <p style="color: var(--color-text-muted); max-width: 500px; margin: 0 auto 2rem;">
            Mövzunu nə dərəcədə mənimsədiyinizi yoxlamaq üçün testləri həll edin. Nəticələriniz tarixçədə yadda saxlanılacaq.
          </p>
          <button @click="startTest" :disabled="testLoading" class="btn btn-primary" style="padding: 0.8rem 2rem; font-size: 1rem; cursor: pointer;">
            {{ testLoading ? 'Yüklənir...' : 'Testə Başla' }}
          </button>
        </div>

        <!-- Quiz Panel -->
        <div v-else-if="questions.length > 0 && !testSubmitted" class="exam-grid" style="display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;">
          <!-- Main Question Box -->
          <div>
            <div class="glass-panel question-box" style="padding: 2.5rem; border: 1px solid var(--border-color); margin-bottom: 1.5rem;">
              <div class="quiz-header" style="display: flex; justify-content: space-between; border-bottom: 1px solid var(--border-color); padding-bottom: 1rem; margin-bottom: 1.5rem;">
                <span style="font-weight: 700; font-size: 1.1rem; color: var(--accent-blue);">Sual {{ currentQuestionIndex + 1 }} / {{ questions.length }}</span>
                <span class="profile-role" style="margin-bottom: 0;">{{ topic.title }}</span>
              </div>

              <div class="question-text" style="min-height: 80px; color: #fff; font-size: 1.1rem; font-weight: 500; margin-bottom: 2rem;">
                {{ questions[currentQuestionIndex].text }}
              </div>

              <div class="options-list" style="display: flex; flex-direction: column; gap: 1rem;">
                <button 
                  v-for="(opt, idx) in questions[currentQuestionIndex].options" 
                  :key="idx"
                  class="option-btn"
                  :class="{ 'selected': userAnswers[questions[currentQuestionIndex].id] === idx }"
                  @click="handleOptionSelect(questions[currentQuestionIndex].id, idx)"
                  style="text-align: left; cursor: pointer;"
                >
                  {{ opt }}
                </button>
              </div>
            </div>

            <!-- Navigation Buttons -->
            <div class="quiz-navigation" style="display: flex; justify-content: space-between;">
              <button 
                @click="handlePrev" 
                :disabled="currentQuestionIndex === 0" 
                class="btn btn-secondary"
                style="cursor: pointer;"
              >
                <i class="fas fa-chevron-left" style="margin-right: 0.5rem;"></i> Əvvəlki
              </button>
              
              <button 
                v-if="currentQuestionIndex < questions.length - 1"
                @click="handleNext"
                class="btn btn-primary"
                style="cursor: pointer;"
              >
                Növbəti <i class="fas fa-chevron-right" style="margin-left: 0.5rem;"></i>
              </button>
              <button 
                v-else
                @click="submitTest"
                :disabled="submitLoading"
                class="btn btn-success"
                style="cursor: pointer; background: var(--color-success);"
              >
                {{ submitLoading ? 'Yoxlanılır...' : 'Testi Bitir' }} <i class="fas fa-check" style="margin-left: 0.5rem;"></i>
              </button>
            </div>
          </div>

          <!-- Question Matrix Navigation -->
          <div>
            <div class="glass-panel exam-nav-panel" style="padding: 1.5rem; border: 1px solid var(--border-color);">
              <h4 style="font-size: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem; margin-bottom: 1rem; color: #fff;">Suallar</h4>
              <div class="exam-questions-grid" style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.5rem;">
                <button 
                  v-for="(q, idx) in questions" 
                  :key="q.id"
                  class="exam-nav-btn"
                  :class="{ 
                    'active': currentQuestionIndex === idx,
                    'answered': userAnswers[q.id] !== undefined
                  }"
                  @click="currentQuestionIndex = idx; renderMath();"
                  style="cursor: pointer;"
                >
                  {{ idx + 1 }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Quiz Results view -->
        <div v-else-if="testSubmitted && testResults" class="glass-panel result-screen" style="max-width: 700px; margin: 0 auto; text-align: center; padding: 3rem; border: 1px solid var(--border-color);">
          <i class="fas fa-graduation-cap" style="font-size: 4rem; color: var(--accent-purple); margin-bottom: 1rem;"></i>
          <h2 style="font-size: 2rem; margin-bottom: 0.5rem; color: #fff;">Test Tamamlandı!</h2>
          <p style="color: var(--color-text-muted); margin-bottom: 2rem;">"{{ topic.title }}" mövzu testi nəticələri</p>

          <div style="display: flex; flex-direction: column; align-items: center; gap: 1.5rem; margin-bottom: 2.5rem;">
            <div 
              class="result-circle result-score-glow" 
              :style="{ 
                color: testResults.score >= 80 ? 'var(--color-success)' : testResults.score >= 50 ? 'var(--color-warning)' : 'var(--color-danger)',
                borderColor: testResults.score >= 80 ? 'var(--color-success)' : testResults.score >= 50 ? 'var(--color-warning)' : 'var(--color-danger)'
              }"
              style="margin-bottom: 1rem;"
            >
              {{ testResults.score }}%
            </div>
            <p style="font-weight: 600; font-size: 1.1rem; color: #fff;">
              {{ testResults.totalCount }} sualdan {{ testResults.correctCount }} düzgün cavab
            </p>
          </div>

          <!-- Detailed Quiz Review Panel -->
          <div style="text-align: left; margin-bottom: 2.5rem;">
            <h3 style="font-size: 1.2rem; color: #fff; margin-bottom: 1.5rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
              Cavabların İzahlı Analizi
            </h3>
            
            <div style="display: flex; flex-direction: column; gap: 1.5rem;">
              <div 
                v-for="(q, idx) in questions" 
                :key="q.id"
                class="glass-panel"
                style="padding: 1.25rem; border: 1px solid var(--border-color);"
              >
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.75rem;">
                  <span style="font-weight: 700; color: var(--accent-blue);">Sual {{ idx + 1 }}</span>
                  <span v-if="testResults.feedback[q.id].isCorrect" style="color: var(--color-success); font-weight: 700; font-size: 0.85rem;">
                    <i class="fas fa-check-circle"></i> Doğru
                  </span>
                  <span v-else style="color: var(--color-danger); font-weight: 700; font-size: 0.85rem;">
                    <i class="fas fa-times-circle"></i> Yanlış
                  </span>
                </div>
                <p style="font-weight: 600; color: #fff; margin-bottom: 1rem;">{{ q.text }}</p>
                
                <!-- Display option letter selections -->
                <div style="font-size: 0.9rem; margin-bottom: 0.75rem; display: flex; flex-direction: column; gap: 0.25rem;">
                  <span :style="testResults.feedback[q.id].correctIndex === 0 ? 'color: var(--color-success); font-weight:700;' : ''">
                    A) {{ q.options[0] }}
                  </span>
                  <span :style="testResults.feedback[q.id].correctIndex === 1 ? 'color: var(--color-success); font-weight:700;' : ''">
                    B) {{ q.options[1] }}
                  </span>
                  <span :style="testResults.feedback[q.id].correctIndex === 2 ? 'color: var(--color-success); font-weight:700;' : ''">
                    C) {{ q.options[2] }}
                  </span>
                  <span :style="testResults.feedback[q.id].correctIndex === 3 ? 'color: var(--color-success); font-weight:700;' : ''">
                    D) {{ q.options[3] }}
                  </span>
                </div>
                
                <div style="font-size: 0.85rem; background: rgba(255,255,255,0.02); border-left: 2px solid var(--accent-blue); padding: 0.5rem 0.75rem; color: var(--color-text-muted); margin-top: 0.5rem;">
                  <strong>İzah:</strong> {{ testResults.feedback[q.id].explanation || 'Bu sual üçün izah əlavə edilməyib.' }}
                </div>
              </div>
            </div>
          </div>

          <div style="display: flex; justify-content: center; gap: 1rem;">
            <button @click="startTest" class="btn btn-secondary" style="cursor: pointer;"><i class="fas fa-redo"></i> Yenidən Sına</button>
            <NuxtLink to="/profile" class="btn btn-primary" style="text-decoration: none; display: inline-block;">Profilə Keç <i class="fas fa-arrow-right"></i></NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
