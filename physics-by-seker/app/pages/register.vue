<script setup lang="ts">
const username = ref('');
const email = ref('');
const password = ref('');
const errorMsg = ref('');
const successMsg = ref('');
const loading = ref(false);

const currentUser = useState<any>('user');

const handleRegister = async () => {
  errorMsg.value = '';
  successMsg.value = '';

  if (!username.value.trim() || !email.value.trim() || !password.value) {
    errorMsg.value = 'Bütün xanaları doldurun.';
    return;
  }

  if (password.value.length < 6) {
    errorMsg.value = 'Şifrə ən azı 6 simvoldan ibarət olmalıdır.';
    return;
  }

  loading.value = true;
  try {
    const data: any = await $fetch('/api/auth/register', {
      method: 'POST',
      body: {
        username: username.value.trim(),
        email: email.value.trim(),
        password: password.value
      }
    });

    successMsg.value = data.message;
    currentUser.value = data.user;

    setTimeout(() => {
      navigateTo('/profile');
    }, 1000);

  } catch (err: any) {
    errorMsg.value = err.data?.statusMessage || err.data?.message || 'Qeydiyyat zamanı xəta yarandı.';
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div style="max-width: 450px; margin: 3rem auto; padding: 1rem;">
    <div class="glass-panel" style="padding: 2.5rem; border: 1px solid var(--border-color);">
      <h2 style="font-size: 1.8rem; text-align: center; margin-bottom: 2rem; color: #fff;">Yeni Hesab Yarat</h2>
      
      <!-- Alert boxes -->
      <div v-if="errorMsg" class="alert-box alert-danger" style="display: block; margin-bottom: 1.5rem;">
        {{ errorMsg }}
      </div>
      <div v-if="successMsg" class="alert-box alert-success" style="display: block; margin-bottom: 1.5rem;">
        {{ successMsg }}
      </div>

      <form @submit.prevent="handleRegister" class="admin-form">
        <div class="form-group">
          <label for="username" class="form-label">İstifadəçi Adı</label>
          <input 
            type="text" 
            id="username" 
            v-model="username" 
            class="form-input" 
            placeholder="sekerbayramzade" 
            required
            autocomplete="username"
          >
        </div>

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
          <label for="password" class="form-label">Şifrə (ən azı 6 simvol)</label>
          <input 
            type="password" 
            id="password" 
            v-model="password" 
            class="form-input" 
            placeholder="******" 
            required
            autocomplete="new-password"
          >
        </div>

        <button type="submit" class="btn btn-primary" :disabled="loading" style="width: 100%; padding: 0.8rem; font-size: 1rem; cursor: pointer;">
          {{ loading ? 'Qeydiyyat tamamlanır...' : 'Qeydiyyatı Tamamla' }}
        </button>
      </form>

      <div style="margin-top: 1.5rem; text-align: center; font-size: 0.9rem; color: var(--color-text-muted);">
        Artıq hesabınız var? 
        <NuxtLink to="/login" class="brand-text" style="text-decoration: none; font-weight: 600;">Giriş edin</NuxtLink>
      </div>
    </div>
  </div>
</template>
