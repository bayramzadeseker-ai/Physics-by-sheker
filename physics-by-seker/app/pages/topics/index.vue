<script setup lang="ts">
const allTopics = ref<any[]>([]);
const searchQuery = ref('');
const loading = ref(true);
const errorMsg = ref('');

const fetchTopics = async () => {
  try {
    const data: any = await $fetch('/api/topics');
    allTopics.value = data;
  } catch (err) {
    console.error('Error fetching topics:', err);
    errorMsg.value = 'Mövzuları yükləmək mümkün olmadı. Zəhmət olmasa yenidən cəhd edin.';
  } finally {
    loading.value = false;
  }
};

const filteredTopics = computed(() => {
  const query = searchQuery.value.toLowerCase().trim();
  if (!query) return allTopics.value;
  return allTopics.value.filter(t => 
    t.title.toLowerCase().includes(query) || 
    t.description.toLowerCase().includes(query)
  );
});

onMounted(() => {
  fetchTopics();
});
</script>

<template>
  <div style="max-width: 1000px; margin: 0 auto; padding: 1.5rem;">
    <!-- Page Header & Search -->
    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.5rem; margin-bottom: 3rem;">
      <div>
        <h1 style="font-size: 2rem; color: #fff; margin-bottom: 0.5rem;">Fizika Mövzuları</h1>
        <p style="color: var(--color-text-muted);">Öyrənmək istədiyiniz mövzunu seçin:</p>
      </div>

      <div class="search-container" style="position: relative; width: 100%; max-width: 350px;">
        <i class="fas fa-search" style="position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: var(--color-text-muted);"></i>
        <input 
          type="text" 
          v-model="searchQuery" 
          class="form-input" 
          placeholder="Mövzu axtar..." 
          style="padding-left: 2.5rem; margin-bottom: 0; background: rgba(255,255,255,0.03);"
        >
      </div>
    </div>

    <!-- Loading status -->
    <div v-if="loading" style="text-align: center; padding: 4rem;">
      <i class="fas fa-atom fa-spin" style="font-size: 3rem; color: var(--accent-blue); margin-bottom: 1.5rem;"></i>
      <h3 style="color: #fff;">Mövzular yüklənir...</h3>
    </div>

    <!-- Error state -->
    <div v-else-if="errorMsg" style="text-align: center; padding: 3rem; color: var(--color-danger);">
      <i class="fas fa-exclamation-circle" style="font-size: 3rem; margin-bottom: 1.5rem;"></i>
      <p>{{ errorMsg }}</p>
      <button @click="fetchTopics" class="btn btn-secondary" style="margin-top: 1rem; cursor: pointer;">Yenidən yoxla</button>
    </div>

    <!-- Topics Grid -->
    <div v-else class="topics-grid">
      <div v-if="filteredTopics.length === 0" style="text-align: center; grid-column: 1 / -1; padding: 3rem; color: var(--color-text-muted);">
        <i class="fas fa-search" style="font-size: 2.5rem; margin-bottom: 1rem;"></i>
        <p>Axtarışa uyğun mövzu tapılmadı.</p>
      </div>

      <div 
        v-for="topic in filteredTopics" 
        :key="topic.id" 
        class="glass-panel topic-card"
        @click="navigateTo(`/topics/${topic.id}`)"
        style="cursor: pointer;"
      >
        <h3 class="topic-title">{{ topic.title }}</h3>
        <p class="topic-desc">{{ topic.description }}</p>
        <div class="topic-footer">
          <span>Öyrənməyə başla</span>
          <i class="fas fa-arrow-right"></i>
        </div>
      </div>
    </div>
  </div>
</template>
