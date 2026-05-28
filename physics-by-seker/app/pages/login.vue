<script setup lang="ts">
const email = ref('');
const password = ref('');
const errorMsg = ref('');
const successMsg = ref('');
const loading = ref(false);

const currentUser = useState<any>('user');
const route = useRoute();

const handleLogin = async () => {
  errorMsg.value = '';
  successMsg.value = '';
  
  if (!email.value.trim() || !password.value) {
    errorMsg.value = 'E-poçt və şifrə xanalarını doldurun.';
    return;
  }

  loading.value = true;
  try {
    const data: any = await $fetch('/api/auth/login', {
      method: 'POST',
      body: {
        email: email.value.trim(),
        password: password.value
      }
    });

    successMsg.value = data.message;
    currentUser.value = data.user;

    const redirectUrl = route.query.redirect as string;
    setTimeout(() => {
      if (redirectUrl) {
        navigateTo(decodeURIComponent(redirectUrl));
      } else {
        navigateTo('/profile');
      }
    }, 1000);

  } catch (err: any) {
    errorMsg.value = err.data?.statusMessage || err.data?.message || 'Giriş uğursuz oldu. Yenidən cəhd edin.';
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div style="max-width: 450px; margin: 3rem auto; padding: 1rem;">
    <div class="glass-panel" style="padding: 2.5rem; border: 1px solid var(--border-color);">
      <h2 style="font-size: 1.8rem; text-align: center; margin-bottom: 2rem; color: #fff;">Sistemə Giriş</h2>
      
      <!-- Alert boxes -->
      <div v-if="errorMsg" class="alert-box alert-danger" style="display: block; margin-bottom: 1.5rem;">
        {{ errorMsg }}
      </div>
      <div v-if="successMsg" class="alert-box alert-success" style="display: block; margin-bottom: 1.5rem;">
        {{ successMsg }}
      </div>

      <form @submit.prevent="handleLogin" class="admin-form">
        <div class="form-group">
          <label for="email" class="form-label">E-poçt Ünvanı</label>
          <input 
            type="email" 
            id="email" 
            v-model="email" 
            class="form-input" 
            placeholder="misal@fizika.com" 
            required
            autocomplete="email"
          >
        </div>

        <div class="form-group" style="margin-bottom: 2rem;">
          <label for="password" class="form-label">Şifrə</label>
          <input 
            type="password" 
            id="password" 
            v-model="password" 
            class="form-input" 
            placeholder="******" 
            required
            autocomplete="current-password"
          >
        </div>

        <button type="submit" class="btn btn-primary" :disabled="loading" style="width: 100%; padding: 0.8rem; font-size: 1rem; cursor: pointer;">
          {{ loading ? 'Giriş edilir...' : 'Giriş Et' }}
        </button>
      </form>

      <div style="margin-top: 1.5rem; text-align: center; font-size: 0.9rem; color: var(--color-text-muted);">
        Hesabınız yoxdur? 
        <NuxtLink to="/register" class="brand-text" style="text-decoration: none; font-weight: 600;">Qeydiyyatdan keçin</NuxtLink>
      </div>
    </div>
  </div>
</template>
