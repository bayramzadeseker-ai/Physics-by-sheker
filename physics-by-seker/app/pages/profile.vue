<script setup lang="ts">
const currentUser = useState<any>('user');
const stats = ref<any>(null);
const loading = ref(true);

const fetchStats = async () => {
  try {
    const data: any = await $fetch('/api/auth/me');
    stats.value = data.stats;
  } catch (err) {
    console.error('Error fetching stats:', err);
    navigateTo('/login?redirect=' + encodeURIComponent('/profile'));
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

onMounted(() => {
  fetchStats();
});
</script>

<template>
  <div style="max-width: 900px; margin: 0 auto; padding: 1.5rem;">
    <!-- Loading status -->
    <div v-if="loading" style="text-align: center; padding: 4rem;">
      <i class="fas fa-atom fa-spin" style="font-size: 3rem; color: var(--accent-blue); margin-bottom: 1.5rem;"></i>
      <h3 style="color: #fff;">Profil Yüklənir...</h3>
    </div>

    <div v-else-if="currentUser && stats">
      <!-- Profile Header -->
      <div class="glass-panel profile-header-card" style="display: flex; gap: 2rem; align-items: center; border: 1px solid var(--border-color); margin-bottom: 2rem; padding: 2rem;">
        <div class="profile-avatar">
          <i class="fas fa-user-graduate"></i>
        </div>
        <div>
          <h2 style="font-size: 1.8rem; color: #fff; margin-bottom: 0.5rem;">{{ currentUser.username }}</h2>
          <p style="color: var(--color-text-muted); font-size: 0.95rem; margin-bottom: 0.5rem;">E-poçt: {{ currentUser.email }}</p>
          <span class="profile-role" :style="currentUser.role === 'admin' ? 'background: rgba(139,92,246,0.15); color: var(--accent-purple);' : 'background: rgba(56,189,248,0.15); color: var(--accent-blue);'">
            {{ currentUser.role === 'admin' ? 'Admin' : 'Şagird' }}
          </span>
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="profile-stats-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 2rem;">
        <div class="glass-panel stat-card" style="text-align: center; padding: 1.5rem; border: 1px solid var(--border-color);">
          <i class="fas fa-clipboard-list" style="font-size: 2rem; color: var(--accent-blue); margin-bottom: 0.5rem;"></i>
          <div class="stat-value">{{ stats.totalQuizzes }}</div>
          <div class="stat-label">Həll edilən testlər</div>
        </div>

        <div class="glass-panel stat-card" style="text-align: center; padding: 1.5rem; border: 1px solid var(--border-color);">
          <i class="fas fa-chart-line" style="font-size: 2rem; color: var(--accent-purple); margin-bottom: 0.5rem;"></i>
          <div class="stat-value">{{ stats.averageScore }}%</div>
          <div class="stat-label">Ortalama nəticə</div>
        </div>

        <div class="glass-panel stat-card" style="text-align: center; padding: 1.5rem; border: 1px solid var(--border-color);">
          <i class="fas fa-graduation-cap" style="font-size: 2rem; color: var(--color-warning); margin-bottom: 0.5rem;"></i>
          <div class="stat-value">{{ stats.examCount }}</div>
          <div class="stat-label">Sınaq imtahanı</div>
        </div>

        <div class="glass-panel stat-card" style="text-align: center; padding: 1.5rem; border: 1px solid var(--border-color);">
          <i class="fas fa-check-circle" style="font-size: 2rem; color: var(--color-success); margin-bottom: 0.5rem;"></i>
          <div class="stat-value">{{ stats.completedTopicsCount }}</div>
          <div class="stat-label">Mənimsənilən mövzular</div>
        </div>
      </div>

      <!-- History Table -->
      <div class="glass-panel history-card" style="padding: 2rem; border: 1px solid var(--border-color); overflow-x: auto;">
        <h3 style="font-size: 1.3rem; color: #fff; margin-bottom: 1.5rem;">
          <i class="fas fa-history" style="margin-right: 0.5rem; color: var(--accent-blue);"></i> Test və İmtahan Tarixçəsi
        </h3>
        
        <table class="history-table" style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border-color);">
              <th style="padding: 0.75rem;">Tarix</th>
              <th style="padding: 0.75rem;">Növ</th>
              <th style="padding: 0.75rem;">Mövzu</th>
              <th style="padding: 0.75rem;">Sual Sayı</th>
              <th style="padding: 0.75rem;">Nəticə</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="stats.history.length === 0">
              <td colspan="5" style="text-align: center; padding: 2rem; color: var(--color-text-muted);">
                Hələ heç bir test həll edilməyib.
              </td>
            </tr>
            <tr v-for="r in stats.history" :key="r.id" style="border-bottom: 1px solid rgba(255,255,255,0.03);">
              <td style="padding: 0.75rem; font-size: 0.9rem;">{{ formatDate(r.date) }}</td>
              <td style="padding: 0.75rem; font-size: 0.9rem;">
                <span v-if="r.type === 'test'" style="color: var(--accent-blue);"><i class="fas fa-book-open"></i> Mövzu Testi</span>
                <span v-else style="color: var(--accent-purple);"><i class="fas fa-graduation-cap"></i> İmtahan</span>
              </td>
              <td style="padding: 0.75rem; font-size: 0.9rem;">{{ r.topicTitle || 'Sınaq İmtahanı' }}</td>
              <td style="padding: 0.75rem; font-size: 0.9rem;">{{ r.correctCount }} / {{ r.totalCount }}</td>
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
  </div>
</template>
