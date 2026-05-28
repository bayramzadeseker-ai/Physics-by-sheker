<script setup lang="ts">
const currentUser = useState<any>('user');

const activeTab = ref<'dashboard' | 'topics' | 'questions' | 'users' | 'examConfig'>('dashboard');
const loading = ref(true);
const stats = ref<any>(null);
const topicsList = ref<any[]>([]);
const questionsList = ref<any[]>([]);
const usersList = ref<any[]>([]);
const alertMsg = ref('');
const alertType = ref('danger');

// Exam Config states
const examConfig = ref({
  totalQuestions: 15,
  durationMinutes: 20,
  passingScore: 60
});
const saveConfigLoading = ref(false);

// Topic Form States
const topicForm = ref({
  editId: '',
  id: '',
  title: '',
  description: '',
  content: '',
  examples: [] as { question: string; solution: string }[]
});

// Question Form States
const questionForm = ref({
  editId: '',
  topicId: '',
  text: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  explanation: ''
});

const showAlert = (msg: string, type: 'success' | 'danger' = 'danger') => {
  alertMsg.value = msg;
  alertType.value = type;
  setTimeout(() => {
    alertMsg.value = '';
  }, 5000);
};

const checkAuth = () => {
  if (!currentUser.value) {
    navigateTo('/login?redirect=' + encodeURIComponent('/admin'));
    return false;
  }
  if (currentUser.value.role !== 'admin') {
    navigateTo('/profile');
    return false;
  }
  return true;
};

const loadData = async () => {
  if (!checkAuth()) return;
  loading.value = true;
  try {
    const [statsData, topicsData, questionsData, usersData, configData]: any = await Promise.all([
      $fetch('/api/admin/stats'),
      $fetch('/api/topics'),
      $fetch('/api/questions/admin/all'),
      $fetch('/api/admin/users'),
      $fetch('/api/admin/exam-config')
    ]);

    stats.value = statsData;
    topicsList.value = topicsData;
    questionsList.value = questionsData;
    usersList.value = usersData;
    examConfig.value = configData;

    if (topicsData.length > 0) {
      questionForm.value.topicId = topicsData[0].id;
    }
  } catch (err: any) {
    console.error(err);
    showAlert('Məlumatlar yüklənərkən xəta baş verdi.');
  } finally {
    loading.value = false;
  }
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('az-AZ', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// --- TOPICS CRUD ---
const addExampleField = () => {
  if (topicForm.value.examples.length >= 2) {
    alert('Ən çox 2 nümunə əlavə edilə bilər.');
    return;
  }
  topicForm.value.examples.push({ question: '', solution: '' });
};

const removeExampleField = (index: number) => {
  topicForm.value.examples.splice(index, 1);
};

const startTopicEdit = async (topicId: string) => {
  try {
    const data: any = await $fetch(`/api/topics/${topicId}`);
    topicForm.value = {
      editId: data.id,
      id: data.id,
      title: data.title,
      description: data.description,
      content: data.content,
      examples: data.examples || []
    };
    
    // Switch to topics tab
    activeTab.value = 'topics';
    nextTick(() => {
      document.getElementById('topic-form')?.scrollIntoView({ behavior: 'smooth' });
    });
  } catch (err) {
    showAlert('Mövzu detalları gətirilərkən xəta yarandı.');
  }
};

const cancelTopicEdit = () => {
  topicForm.value = {
    editId: '',
    id: '',
    title: '',
    description: '',
    content: '',
    examples: []
  };
};

const handleTopicSubmit = async () => {
  const isEdit = !!topicForm.value.editId;
  const url = isEdit ? `/api/topics/${topicForm.value.editId}` : '/api/topics';
  const method = isEdit ? 'PUT' : 'POST';

  try {
    const data: any = await $fetch(url, {
      method,
      body: {
        id: topicForm.value.id.trim(),
        title: topicForm.value.title.trim(),
        description: topicForm.value.description.trim(),
        content: topicForm.value.content.trim(),
        examples: topicForm.value.examples
      }
    });

    showAlert(data.message, 'success');
    cancelTopicEdit();
    await loadData();
  } catch (err: any) {
    showAlert(err.data?.statusMessage || 'Mövzu saxlanılarkən xəta yarandı.');
  }
};

const handleTopicDelete = async (topicId: string) => {
  if (!confirm(`'${topicId}' mövzusunu silmək istədiyinizdən əminsiniz? Mövzuya aid bütün test sualları da SİLİNƏCƏKDİR!`)) {
    return;
  }

  try {
    const data: any = await $fetch(`/api/topics/${topicId}`, { method: 'DELETE' });
    showAlert(data.message, 'success');
    await loadData();
  } catch (err: any) {
    showAlert(err.data?.statusMessage || 'Mövzunu silmək mümkün olmadı.');
  }
};

// --- QUESTIONS CRUD ---
const startQuestionEdit = (qId: string) => {
  const q = questionsList.value.find(item => item.id === qId);
  if (!q) return;

  questionForm.value = {
    editId: q.id,
    topicId: q.topicId,
    text: q.text,
    options: [...q.options],
    correctIndex: q.correctIndex,
    explanation: q.explanation || ''
  };

  // Scroll to question form
  nextTick(() => {
    document.getElementById('question-form')?.scrollIntoView({ behavior: 'smooth' });
  });
};

const cancelQuestionEdit = () => {
  questionForm.value = {
    editId: '',
    topicId: topicsList.value.length > 0 ? topicsList.value[0].id : '',
    text: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    explanation: ''
  };
};

const handleQuestionSubmit = async () => {
  const isEdit = !!questionForm.value.editId;
  const url = isEdit ? `/api/questions/admin/${questionForm.value.editId}` : '/api/questions/admin/add';
  const method = isEdit ? 'PUT' : 'POST';

  try {
    const data: any = await $fetch(url, {
      method,
      body: {
        topicId: questionForm.value.topicId,
        text: questionForm.value.text.trim(),
        options: questionForm.value.options.map(o => o.trim()),
        correctIndex: questionForm.value.correctIndex,
        explanation: questionForm.value.explanation.trim()
      }
    });

    showAlert(data.message, 'success');
    cancelQuestionEdit();
    await loadData();
  } catch (err: any) {
    showAlert(err.data?.statusMessage || 'Sual yadda saxlanılarkən xəta yarandı.');
  }
};

const handleQuestionDelete = async (qId: string) => {
  if (!confirm('Bu sualı silmək istədiyinizdən əminsiniz?')) return;

  try {
    const data: any = await $fetch(`/api/questions/admin/${qId}`, { method: 'DELETE' });
    showAlert(data.message, 'success');
    await loadData();
  } catch (err: any) {
    showAlert(err.data?.statusMessage || 'Sual silinmədi.');
  }
};

// --- USERS MANAGEMENT ---
const changeUserRole = async (userId: string, newRole: string) => {
  const confirmMsg = newRole === 'admin' 
    ? 'Bu istifadəçini admin etmək istəyirsiniz? O, mövzuları və sualları redaktə edə biləcək.'
    : 'Bu istifadəçinin admin statusunu ləğv etmək istəyirsiniz?';

  if (!confirm(confirmMsg)) return;

  try {
    const data: any = await $fetch(`/api/admin/users/${userId}/role`, {
      method: 'PUT',
      body: { role: newRole }
    });
    showAlert(data.message, 'success');
    await loadData();
  } catch (err: any) {
    showAlert(err.data?.statusMessage || 'İstifadəçi rolu yenilənmədi.');
  }
};

// --- EXAM CONFIG ---
const handleSaveExamConfig = async () => {
  saveConfigLoading.value = true;
  try {
    const data: any = await $fetch('/api/admin/exam-config', {
      method: 'POST',
      body: examConfig.value
    });
    showAlert(data.message, 'success');
    await loadData();
  } catch (err: any) {
    showAlert(err.data?.statusMessage || 'İmtahan parametrləri qeyd olunmadı.');
  } finally {
    saveConfigLoading.value = false;
  }
};

const switchTab = (tab: any) => {
  activeTab.value = tab;
};

const shortcutAddTopic = () => {
  cancelTopicEdit();
  switchTab('topics');
  nextTick(() => {
    document.getElementById('topic-form')?.scrollIntoView({ behavior: 'smooth' });
    document.getElementById('topic-id')?.focus();
  });
};

onMounted(() => {
  loadData();
});
</script>

<template>
  <div style="max-width: 1200px; margin: 0 auto; padding: 1.5rem;">
    <!-- Loading Screen -->
    <div v-if="loading" style="text-align: center; padding: 4rem;">
      <i class="fas fa-atom fa-spin" style="font-size: 3rem; color: var(--accent-blue); margin-bottom: 1.5rem;"></i>
      <h3 style="color: #fff;">İdarəetmə Paneli Yüklənir...</h3>
    </div>

    <div v-else>
      <h1 style="font-size: 2rem; margin-bottom: 1.5rem; color: #fff;">İdarəetmə Paneli (Admin)</h1>
      
      <!-- Global alert box -->
      <div v-if="alertMsg" class="alert-box" :class="`alert-${alertType}`" style="display: block; margin-bottom: 1.5rem;">
        {{ alertMsg }}
      </div>

      <!-- Admin Navigation Tabs -->
      <div class="admin-tabs" style="margin-bottom: 2rem; flex-wrap: wrap; gap: 0.5rem;">
        <button class="admin-tab-btn" :class="{ 'active': activeTab === 'dashboard' }" @click="switchTab('dashboard')">
          Ümumi Statistika
        </button>
        <button class="admin-tab-btn" :class="{ 'active': activeTab === 'topics' }" @click="switchTab('topics')">
          Mövzuların İdarə Edilməsi
        </button>
        <button class="admin-tab-btn" :class="{ 'active': activeTab === 'questions' }" @click="switchTab('questions')">
          Sualların İdarə Edilməsi
        </button>
        <button class="admin-tab-btn" :class="{ 'active': activeTab === 'users' }" @click="switchTab('users')">
          İstifadəçilər
        </button>
        <!-- New Exam Configuration Tab -->
        <button class="admin-tab-btn" :class="{ 'active': activeTab === 'examConfig' }" @click="switchTab('examConfig')">
          <i class="fas fa-cog" style="margin-right: 0.3rem;"></i> İmtahan Ayarları
        </button>

        <button 
          class="admin-tab-btn" 
          @click="shortcutAddTopic"
          style="border: 1px dashed var(--color-success); border-radius: 4px; margin-left: auto; background: rgba(16,185,129,0.05); color: var(--color-success); cursor: pointer;"
        >
          <i class="fas fa-plus-circle" style="margin-right: 0.5rem;"></i> Mövzu Əlavə Et
        </button>
      </div>

      <!-- TAB 1: DASHBOARD STATS -->
      <div v-if="activeTab === 'dashboard'" class="admin-panel-content active">
        <div class="admin-stats-summary" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1.5rem;">
          <div class="glass-panel admin-stat-card" style="padding: 1.5rem; text-align: center; border: 1px solid var(--border-color);">
            <i class="fas fa-users" style="font-size: 2rem; color: var(--accent-blue); margin-bottom: 0.5rem;"></i>
            <div class="stat-value">{{ stats?.totalUsers || 0 }}</div>
            <div class="stat-label">İstifadəçi sayı</div>
          </div>
          <div class="glass-panel admin-stat-card" style="padding: 1.5rem; text-align: center; border: 1px solid var(--border-color);">
            <i class="fas fa-book" style="font-size: 2rem; color: var(--accent-purple); margin-bottom: 0.5rem;"></i>
            <div class="stat-value">{{ stats?.totalTopics || 0 }}</div>
            <div class="stat-label">Mövzu sayı</div>
          </div>
          <div class="glass-panel admin-stat-card" style="padding: 1.5rem; text-align: center; border: 1px solid var(--border-color);">
            <i class="fas fa-question-circle" style="font-size: 2rem; color: var(--color-warning); margin-bottom: 0.5rem;"></i>
            <div class="stat-value">{{ stats?.totalQuestions || 0 }}</div>
            <div class="stat-label">Sual sayı</div>
          </div>
          <div class="glass-panel admin-stat-card" style="padding: 1.5rem; text-align: center; border: 1px solid var(--border-color);">
            <i class="fas fa-check-double" style="font-size: 2rem; color: var(--color-success); margin-bottom: 0.5rem;"></i>
            <div class="stat-value">{{ stats?.totalResults || 0 }}</div>
            <div class="stat-label">Həll edilən test</div>
          </div>
        </div>

        <div class="glass-panel history-card" style="margin-top: 2rem; overflow-x: auto; padding: 2rem; border: 1px solid var(--border-color);">
          <h3 style="font-size: 1.2rem; color: #fff; margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
            <i class="fas fa-running" style="margin-right: 0.5rem; color: var(--accent-blue);"></i> Son Fəallıq (Məşqlər)
          </h3>
          <table class="history-table" style="width: 100%; border-collapse: collapse; text-align: left;">
            <thead>
              <tr style="border-bottom: 1px solid var(--border-color);">
                <th style="padding: 0.75rem;">Tarix</th>
                <th style="padding: 0.75rem;">İstifadəçi</th>
                <th style="padding: 0.75rem;">Sınaq Növü</th>
                <th style="padding: 0.75rem;">Mövzu / Sınaq</th>
                <th style="padding: 0.75rem;">Nəticə (%)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!stats?.recentResults || stats.recentResults.length === 0">
                <td colspan="5" style="text-align: center; padding: 2rem; color: var(--color-text-muted);">Hələ heç bir fəallıq yoxdur.</td>
              </tr>
              <tr v-for="r in stats?.recentResults" :key="r.id" style="border-bottom: 1px solid rgba(255,255,255,0.03);">
                <td style="padding: 0.75rem; font-size: 0.9rem;">{{ formatDate(r.date) }}</td>
                <td style="padding: 0.75rem; font-size: 0.9rem;">{{ r.username }}</td>
                <td style="padding: 0.75rem; font-size: 0.9rem;">
                  <span v-if="r.type === 'test'" style="color: var(--accent-blue);"><i class="fas fa-book-open"></i> Mövzu Testi</span>
                  <span v-else style="color: var(--accent-purple);"><i class="fas fa-graduation-cap"></i> İmtahan</span>
                </td>
                <td style="padding: 0.75rem; font-size: 0.9rem;">{{ r.topicTitle || 'Bütün Mövzular' }}</td>
                <td style="padding: 0.75rem;">
                  <span class="badge-result" :class="r.score >= 80 ? 'badge-success' : r.score >= 50 ? 'badge-warning' : 'badge-danger'">
                    {{ r.score }}%
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- TAB 2: TOPICS CRUD -->
      <div v-if="activeTab === 'topics'" class="admin-panel-content active">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; align-items: start; flex-wrap: wrap;">
          <!-- Topics list -->
          <div class="glass-panel history-card" style="padding: 1.5rem; border: 1px solid var(--border-color);">
            <h3 style="font-size: 1.2rem; color: #fff; margin-bottom: 1rem;">Mövcud Mövzular</h3>
            <div style="display: flex; flex-direction: column; gap: 1rem;">
              <div v-if="topicsList.length === 0" style="color: var(--color-text-muted);">Sistemdə mövzu yoxdur.</div>
              <div 
                v-for="t in topicsList" 
                :key="t.id" 
                class="glass-panel" 
                style="padding: 1rem; display: flex; justify-content: space-between; align-items: center; border: 1px solid var(--border-color);"
              >
                <div>
                  <h4 style="color: #fff; font-size: 1.05rem;">{{ t.title }}</h4>
                  <span style="font-size: 0.8rem; color: var(--color-text-muted);">ID: {{ t.id }}</span>
                </div>
                <div style="display: flex; gap: 0.5rem;">
                  <button class="btn btn-secondary" @click="startTopicEdit(t.id)" style="padding: 0.4rem 0.8rem; font-size: 0.8rem; cursor: pointer;">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button class="btn btn-danger" @click="handleTopicDelete(t.id)" style="padding: 0.4rem 0.8rem; font-size: 0.8rem; cursor: pointer;">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Topic Form -->
          <div class="glass-panel history-card" style="padding: 1.5rem; border: 1px solid var(--border-color);">
            <h3 id="topic-form-title" style="font-size: 1.2rem; color: #fff; margin-bottom: 1rem;">
              {{ topicForm.editId ? 'Mövzunu Redaktə Et' : 'Yeni Mövzu Əlavə Et' }}
            </h3>
            <form id="topic-form" @submit.prevent="handleTopicSubmit" class="admin-form">
              <div class="form-group">
                <label for="topic-id" class="form-label">Mövzu ID (Məs: 'optika')</label>
                <input 
                  type="text" 
                  id="topic-id" 
                  v-model="topicForm.id" 
                  class="form-input" 
                  placeholder="unikal-id" 
                  :disabled="!!topicForm.editId" 
                  required
                >
              </div>
              <div class="form-group">
                <label for="topic-title" class="form-label">Mövzu Başlığı</label>
                <input 
                  type="text" 
                  id="topic-title" 
                  v-model="topicForm.title" 
                  class="form-input" 
                  placeholder="Optika və işıq hadisələri" 
                  required
                >
              </div>
              <div class="form-group">
                <label for="topic-desc" class="form-label">Qısa Təsvir</label>
                <input 
                  type="text" 
                  id="topic-desc" 
                  v-model="topicForm.description" 
                  class="form-input" 
                  placeholder="İşığın yayılması qanunları və cihazlar." 
                  required
                >
              </div>
              <div class="form-group">
                <label for="topic-content" class="form-label">Dərs İzahı (Markdown + KaTeX dəstəkləyir)</label>
                <textarea 
                  id="topic-content" 
                  v-model="topicForm.content" 
                  class="form-input" 
                  rows="8" 
                  placeholder="### Dərs izahı... $$E=mc^2$$" 
                  required 
                  style="resize: vertical; font-family: monospace;"
                ></textarea>
              </div>

              <!-- Examples input lists -->
              <div style="margin-bottom: 1.5rem; border-top: 1px solid var(--border-color); padding-top: 1rem;">
                <h4 style="font-size: 0.95rem; margin-bottom: 0.75rem; color: #fff;">Nümunələr (Maks. 2)</h4>
                
                <div style="display: flex; flex-direction: column; gap: 1rem;">
                  <div 
                    v-for="(ex, index) in topicForm.examples" 
                    :key="index"
                    style="padding: 0.75rem; border: 1px dashed var(--border-color); border-radius: 4px; position: relative;"
                  >
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                      <span style="font-size: 0.85rem; font-weight: 600; color: var(--accent-blue);">Nümunə {{ index + 1 }}</span>
                      <button type="button" @click="removeExampleField(index)" style="background: none; border: none; color: var(--color-danger); cursor: pointer;">
                        <i class="fas fa-times"></i>
                      </button>
                    </div>
                    <div class="form-group" style="margin-bottom: 0.5rem;">
                      <input type="text" v-model="ex.question" class="form-input" placeholder="Məsələ mətni..." required style="padding: 0.5rem; font-size: 0.9rem; margin-bottom: 0;">
                    </div>
                    <div class="form-group" style="margin-bottom: 0;">
                      <textarea v-model="ex.solution" class="form-input" rows="2" placeholder="Həlli..." required style="padding: 0.5rem; font-size: 0.9rem; resize: vertical; margin-bottom: 0;"></textarea>
                    </div>
                  </div>
                </div>

                <button 
                  v-if="topicForm.examples.length < 2"
                  type="button" 
                  class="btn btn-secondary" 
                  @click="addExampleField"
                  style="padding: 0.4rem 0.8rem; font-size: 0.8rem; margin-top: 0.5rem; cursor: pointer;"
                >
                  <i class="fas fa-plus"></i> Nümunə Yeri Əlavə Et
                </button>
              </div>

              <div style="display: flex; gap: 0.5rem;">
                <button type="submit" class="btn btn-primary" style="cursor: pointer;">
                  {{ topicForm.editId ? 'Yenilə' : 'Yadda saxla' }}
                </button>
                <button 
                  v-if="topicForm.editId" 
                  type="button" 
                  class="btn btn-secondary" 
                  @click="cancelTopicEdit"
                  style="cursor: pointer;"
                >
                  İmtina
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- TAB 3: QUESTIONS CRUD -->
      <div v-if="activeTab === 'questions'" class="admin-panel-content active">
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; align-items: start; flex-wrap: wrap;">
          <!-- Questions List -->
          <div class="glass-panel history-card" style="padding: 1.5rem; max-height: 700px; overflow-y: auto; border: 1px solid var(--border-color);">
            <h3 style="font-size: 1.2rem; color: #fff; margin-bottom: 1rem;">Mövcud Suallar</h3>
            <div style="display: flex; flex-direction: column; gap: 1rem;">
              <div v-if="questionsList.length === 0" style="color: var(--color-text-muted);">Sistemdə sual tapılmadı.</div>
              <div 
                v-for="q in questionsList" 
                :key="q.id" 
                class="glass-panel" 
                style="padding: 1.25rem; border: 1px solid var(--border-color); display: flex; flex-direction: column; gap: 0.75rem;"
              >
                <div style="display: flex; justify-content: space-between; align-items: start; gap: 1rem;">
                  <div>
                    <span class="profile-role" style="font-size: 0.75rem; margin-bottom: 0.25rem; background: rgba(139,92,246,0.1); color: var(--accent-purple); border-radius: 4px;">
                      {{ q.topicTitle }}
                    </span>
                    <p style="font-weight: 600; color: #fff; margin-top: 0.25rem;">{{ q.text }}</p>
                  </div>
                  <div style="display: flex; gap: 0.5rem; flex-shrink: 0;">
                    <button class="btn btn-secondary" @click="startQuestionEdit(q.id)" style="padding: 0.35rem 0.7rem; font-size: 0.75rem; cursor: pointer;">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-danger" @click="handleQuestionDelete(q.id)" style="padding: 0.35rem 0.7rem; font-size: 0.75rem; cursor: pointer;">
                      <i class="fas fa-trash-alt"></i>
                    </button>
                  </div>
                </div>
                <div style="font-size: 0.85rem; color: var(--color-text-muted); display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; padding-left: 0.5rem;">
                  <span :style="q.correctIndex === 0 ? 'color: var(--color-success); font-weight:700;' : ''">A) {{ q.options[0] }}</span>
                  <span :style="q.correctIndex === 1 ? 'color: var(--color-success); font-weight:700;' : ''">B) {{ q.options[1] }}</span>
                  <span :style="q.correctIndex === 2 ? 'color: var(--color-success); font-weight:700;' : ''">C) {{ q.options[2] }}</span>
                  <span :style="q.correctIndex === 3 ? 'color: var(--color-success); font-weight:700;' : ''">D) {{ q.options[3] }}</span>
                </div>
                <div v-if="q.explanation" style="font-size: 0.8rem; background: rgba(255,255,255,0.02); border-left: 2px solid var(--accent-blue); padding: 0.4rem 0.6rem; color: var(--color-text-muted);">
                  <strong>İzah:</strong> {{ q.explanation }}
                </div>
              </div>
            </div>
          </div>

          <!-- Question Form -->
          <div class="glass-panel history-card" style="padding: 1.5rem; border: 1px solid var(--border-color);">
            <h3 style="font-size: 1.2rem; color: #fff; margin-bottom: 1rem;">
              {{ questionForm.editId ? 'Sualı Redaktə Et' : 'Yeni Sual Əlavə Et' }}
            </h3>
            <form id="question-form" @submit.prevent="handleQuestionSubmit" class="admin-form">
              <div class="form-group">
                <label for="q-topic-select" class="form-label">Mövzu</label>
                <select id="q-topic-select" v-model="questionForm.topicId" class="form-input" required style="background-color: var(--bg-secondary); color: white;">
                  <option v-for="t in topicsList" :key="t.id" :value="t.id">{{ t.title }}</option>
                </select>
              </div>

              <div class="form-group">
                <label for="q-text" class="form-label">Sualın Mətni (KaTeX formulası daxil edilə bilər)</label>
                <textarea id="q-text" v-model="questionForm.text" class="form-input" rows="3" placeholder="Nyutonun ikinci qanununun ifadəsi hansıdır?" required></textarea>
              </div>

              <div class="form-group">
                <label for="q-opt-0" class="form-label">Variant A</label>
                <input type="text" id="q-opt-0" v-model="questionForm.options[0]" class="form-input" placeholder="A) F = ma" required>
              </div>
              <div class="form-group">
                <label for="q-opt-1" class="form-label">Variant B</label>
                <input type="text" id="q-opt-1" v-model="questionForm.options[1]" class="form-input" placeholder="B) F = kx" required>
              </div>
              <div class="form-group">
                <label for="q-opt-2" class="form-label">Variant C</label>
                <input type="text" id="q-opt-2" v-model="questionForm.options[2]" class="form-input" placeholder="C) F = mg" required>
              </div>
              <div class="form-group">
                <label for="q-opt-3" class="form-label">Variant D</label>
                <input type="text" id="q-opt-3" v-model="questionForm.options[3]" class="form-input" placeholder="D) F = mu * N" required>
              </div>

              <div class="form-group">
                <label for="q-correct" class="form-label">Düzgün Cavab</label>
                <select id="q-correct" v-model="questionForm.correctIndex" class="form-input" required style="background-color: var(--bg-secondary); color: white;">
                  <option :value="0">Variant A</option>
                  <option :value="1">Variant B</option>
                  <option :value="2">Variant C</option>
                  <option :value="3">Variant D</option>
                </select>
              </div>

              <div class="form-group">
                <label for="q-explanation" class="form-label">İzahı (Test bitdikdə istifadəçiyə göstərilir)</label>
                <textarea id="q-explanation" v-model="questionForm.explanation" class="form-input" rows="3" placeholder="Qüvvə kütlə ilə təcilin hasilinə bərabərdir."></textarea>
              </div>

              <div style="display: flex; gap: 0.5rem;">
                <button type="submit" class="btn btn-primary" style="flex: 1; padding: 0.75rem; cursor: pointer;">
                  {{ questionForm.editId ? 'Yenilə' : 'Sualı Yadda Saxla' }}
                </button>
                <button 
                  v-if="questionForm.editId" 
                  type="button" 
                  class="btn btn-secondary" 
                  @click="cancelQuestionEdit"
                  style="padding: 0.75rem; cursor: pointer;"
                >
                  İmtina
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- TAB 4: USERS -->
      <div v-if="activeTab === 'users'" class="admin-panel-content active">
        <div class="glass-panel history-card" style="overflow-x: auto; padding: 2rem; border: 1px solid var(--border-color);">
          <h3 style="font-size: 1.2rem; color: #fff; margin-bottom: 1.5rem;">Qeydiyyatlı İstifadəçilər</h3>
          <table class="history-table" style="width: 100%; border-collapse: collapse; text-align: left;">
            <thead>
              <tr style="border-bottom: 1px solid var(--border-color);">
                <th style="padding: 0.75rem;">ID</th>
                <th style="padding: 0.75rem;">İstifadəçi Adı</th>
                <th style="padding: 0.75rem;">E-poçt Ünvanı</th>
                <th style="padding: 0.75rem;">Tarix</th>
                <th style="padding: 0.75rem;">Status (Rol)</th>
                <th style="padding: 0.75rem;">Əməliyyatlar</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in usersList" :key="u.id" style="border-bottom: 1px solid rgba(255,255,255,0.03);">
                <td style="padding: 0.75rem; font-family: monospace; font-size: 0.8rem;">{{ u.id }}</td>
                <td style="padding: 0.75rem; font-size: 0.9rem;">{{ u.username }}</td>
                <td style="padding: 0.75rem; font-size: 0.9rem;">{{ u.email }}</td>
                <td style="padding: 0.75rem; font-size: 0.9rem;">{{ formatDate(u.createdAt) }}</td>
                <td style="padding: 0.75rem;">
                  <span class="badge-result" :style="u.role === 'admin' ? 'background: rgba(139,92,246,0.15); color: var(--accent-purple);' : 'background: rgba(56,189,248,0.15); color: var(--accent-blue);'">
                    {{ u.role === 'admin' ? 'Admin' : 'Şagird' }}
                  </span>
                </td>
                <td style="padding: 0.75rem;">
                  <span v-if="currentUser && currentUser.id === u.id" style="font-size: 0.8rem; color: var(--color-text-muted);">
                    Siz (Cari istifadəçi)
                  </span>
                  <button 
                    v-else
                    class="btn" 
                    :class="u.role === 'admin' ? 'btn-secondary' : 'btn-accent'" 
                    @click="changeUserRole(u.id, u.role === 'admin' ? 'student' : 'admin')"
                    style="padding: 0.35rem 0.7rem; font-size: 0.75rem; cursor: pointer;"
                  >
                    {{ u.role === 'admin' ? 'Şagird et' : 'Admin et' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- NEW TAB 5: EXAM CONFIGURATION (Admin only) -->
      <div v-if="activeTab === 'examConfig'" class="admin-panel-content active">
        <div style="max-width: 600px; margin: 0 auto;">
          <div class="glass-panel history-card" style="padding: 2.5rem; border: 1px solid var(--border-color);">
            <h3 style="font-size: 1.4rem; color: #fff; margin-bottom: 0.5rem;">
              <i class="fas fa-graduation-cap" style="margin-right: 0.5rem; color: var(--accent-purple);"></i> Sınaq İmtahanı Parametrləri
            </h3>
            <p style="color: var(--color-text-muted); font-size: 0.9rem; margin-bottom: 2rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.75rem;">
              Buradan platformada keçirilən ümumi sınaq imtahanının əsas parametrlərini idarə edə bilərsiniz.
            </p>

            <form @submit.prevent="handleSaveExamConfig" class="admin-form">
              <div class="form-group">
                <label for="config-questions" class="form-label">Sual Sayı (İmtahanda seçiləcək təsadüfi sual sayı)</label>
                <input 
                  type="number" 
                  id="config-questions" 
                  v-model="examConfig.totalQuestions" 
                  class="form-input" 
                  min="1" 
                  max="100" 
                  required
                >
              </div>

              <div class="form-group">
                <label for="config-duration" class="form-label">İmtahan Müddəti (Dəqiqə ilə limit)</label>
                <input 
                  type="number" 
                  id="config-duration" 
                  v-model="examConfig.durationMinutes" 
                  class="form-input" 
                  min="1" 
                  max="180" 
                  required
                >
              </div>

              <div class="form-group" style="margin-bottom: 2rem;">
                <label for="config-passing" class="form-label">Keçid Balı (%) (Mənimsəmə üçün minimum müvəffəqiyyət faizi)</label>
                <input 
                  type="number" 
                  id="config-passing" 
                  v-model="examConfig.passingScore" 
                  class="form-input" 
                  min="1" 
                  max="100" 
                  required
                >
              </div>

              <button 
                type="submit" 
                class="btn btn-accent" 
                :disabled="saveConfigLoading"
                style="width: 100%; padding: 0.8rem; font-size: 1rem; cursor: pointer;"
              >
                {{ saveConfigLoading ? 'Yadda saxlanılır...' : 'Parametrləri Yadda Saxla' }}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
