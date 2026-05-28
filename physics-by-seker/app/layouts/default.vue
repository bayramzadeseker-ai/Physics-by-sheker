<script setup lang="ts">
const currentUser = useState<any>('user', () => null);
const isMenuOpen = ref(false);
const route = useRoute();

const fetchUser = async () => {
  try {
    const data: any = await $fetch('/api/auth/me');
    currentUser.value = data.user;
  } catch (err) {
    currentUser.value = null;
  }
};

const handleLogout = async () => {
  try {
    await $fetch('/api/auth/logout', { method: 'POST' });
    currentUser.value = null;
    navigateTo('/login');
  } catch (err) {
    console.error('Logout error:', err);
  }
};

const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value;
};

// Close menu when route changes
watch(() => route.path, () => {
  isMenuOpen.value = false;
});

onMounted(() => {
  fetchUser();
});
</script>

<template>
  <div>
    <!-- Header / Navbar -->
    <header>
      <nav class="navbar">
        <NuxtLink to="/" class="nav-logo">
          <i class="fas fa-atom" style="color: var(--accent-blue);"></i> 
          <span class="brand-text">Physics</span> by Şeker
        </NuxtLink>
        
        <button class="hamburger" id="hamburger-menu" @click="toggleMenu">
          <i :class="isMenuOpen ? 'fas fa-times' : 'fas fa-bars'"></i>
        </button>

        <ul class="nav-links" :class="{ 'active': isMenuOpen }" id="nav-links-list">
          <li>
            <NuxtLink to="/" class="nav-item" :class="{ 'active': route.path === '/' }">Ana Səhifə</NuxtLink>
          </li>
          <li>
            <NuxtLink to="/topics" class="nav-item" :class="{ 'active': route.path.startsWith('/topics') }">Mövzular</NuxtLink>
          </li>
          <li>
            <NuxtLink to="/exam" class="nav-item" :class="{ 'active': route.path === '/exam' }">İmtahan</NuxtLink>
          </li>
          
          <!-- Auth items -->
          <template v-if="currentUser">
            <li v-if="currentUser.role === 'admin'">
              <NuxtLink to="/admin" class="nav-item" :class="{ 'active': route.path === '/admin' }">Admin Panel</NuxtLink>
            </li>
            <li>
              <NuxtLink to="/profile" class="nav-item" :class="{ 'active': route.path === '/profile' }">
                <i class="fas fa-user-circle"></i> {{ currentUser.username }}
              </NuxtLink>
            </li>
            <li>
              <button @click="handleLogout" class="btn btn-secondary" style="padding: 0.4rem 1rem; font-size: 0.85rem; margin-left: 0.5rem; cursor: pointer;">
                Çıxış
              </button>
            </li>
          </template>
          <template v-else>
            <li>
              <NuxtLink to="/login" class="nav-item" :class="{ 'active': route.path === '/login' }">Giriş</NuxtLink>
            </li>
            <li>
              <NuxtLink to="/register" class="btn btn-primary" style="padding: 0.4rem 1rem; font-size: 0.85rem; display: inline-block;">
                Qeydiyyat
              </NuxtLink>
            </li>
          </template>
        </ul>
      </nav>
    </header>

    <!-- Page Content -->
    <main>
      <slot />
    </main>

    <!-- Footer -->
    <footer>
      <div style="max-width: 1200px; margin: 0 auto; display: flex; flex-direction: column; gap: 1rem;">
        <div style="font-family: var(--font-mono); font-weight: 600; font-size: 1.1rem; color: #fff;">
          <i class="fas fa-atom" style="color: var(--accent-blue); margin-right: 0.5rem;"></i>Physics by Şeker
        </div>
        <p style="font-size: 0.9rem; color: var(--color-text-muted);">
          Fizikanı sevirik və onu hər kəsə sadə, anlaşıqlı yollarla öyrədirik.
        </p>
        <div style="border-top: 1px solid rgba(255,255,255,0.05); padding-top: 1rem; margin-top: 0.5rem; font-size: 0.8rem; color: var(--color-text-muted);">
          &copy; {{ new Date().getFullYear() }} Physics by Şeker. Bütün hüquqlar qorunur.
        </div>
      </div>
    </footer>
  </div>
</template>
