<template>
  <div class="min-h-screen flex items-center justify-center bg-zinc-950 p-4">
    <div class="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl p-8 space-y-8">
      <div class="text-center space-y-3">
        <div class="w-16 h-16 bg-lime-500/10 rounded-2xl flex items-center justify-center text-lime-400 mx-auto border border-lime-500/20 shadow-inner">
          <Bot :size="32" />
        </div>
        <h1 class="text-3xl font-bold text-white tracking-tight">
          Selamat Datang
        </h1>
        <p class="text-zinc-500 text-sm">
          Masuk untuk mengelola asisten AI Anda
        </p>
      </div>

      <form
        class="space-y-5"
        @submit.prevent="handleLogin"
      >
        <div class="space-y-2">
          <label
            class="text-sm font-medium text-zinc-400 ml-1"
            for="email"
          >Alamat Email</label>
          <div class="relative group">
            <div class="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-lime-500 transition-colors">
              <Mail :size="18" />
            </div>
            <input
              id="email"
              v-model="form.email"
              type="email"
              placeholder="admin@contoh.com"
              class="w-full pl-12 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-lime-500/30 focus:border-lime-500/50 transition-all placeholder-zinc-700 shadow-inner"
              required
            >
          </div>
        </div>

        <div class="space-y-2">
          <label
            class="text-sm font-medium text-zinc-400 ml-1"
            for="password"
          >Kata Sandi</label>
          <div class="relative group">
            <div class="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-lime-500 transition-colors">
              <Lock :size="18" />
            </div>
            <input
              id="password"
              v-model="form.password"
              type="password"
              placeholder="••••••••"
              class="w-full pl-12 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-lime-500/30 focus:border-lime-500/50 transition-all placeholder-zinc-700 shadow-inner"
              required
            >
          </div>
        </div>

        <div
          v-if="error"
          class="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs flex items-start space-x-2 animate-in fade-in slide-in-from-top-2"
        >
          <AlertCircle
            :size="16"
            class="shrink-0 mt-0.5"
          />
          <span>{{ error }}</span>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3.5 px-4 bg-lime-600 hover:bg-lime-500 disabled:opacity-30 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg shadow-lime-600/20 transition-all active:scale-[0.98] flex items-center justify-center space-x-2"
        >
          <Loader2
            v-if="loading"
            class="animate-spin"
            :size="20"
          />
          <span>{{ loading ? 'Masuk...' : 'Masuk Sekarang' }}</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { Bot, Mail, Lock, AlertCircle, Loader2 } from '@lucide/vue';

const form = reactive({
  email: '',
  password: ''
});

const loading = ref(false);
const error = ref('');

const handleLogin = async () => {
  loading.value = true;
  error.value = '';

  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: form
    });

    navigateTo('/admin/dashboard');
  } catch (err) {
    error.value = err.data?.statusMessage || 'Terjadi kesalahan saat masuk. Silakan coba lagi.';
  } finally {
    loading.value = false;
  }
};
</script>
