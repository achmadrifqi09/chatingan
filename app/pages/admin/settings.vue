<template>
  <div class="p-4 md:p-8 space-y-6 max-w-4xl mx-auto">
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
      <div>
        <h3 class="text-2xl font-bold text-white">
          Pengaturan Aplikasi
        </h3>
        <p class="text-zinc-500 text-sm mt-1">
          Kelola identitas aplikasi dan konfigurasi widget obrolan Anda.
        </p>
      </div>
      <button
        class="w-full sm:w-auto px-6 py-2.5 bg-lime-600 hover:bg-lime-700 text-white rounded-xl shadow-lg shadow-lime-500/20 transition-all font-bold flex items-center justify-center space-x-2 disabled:opacity-50 shrink-0"
        :disabled="submitting || pending"
        @click="handleSave"
      >
        <Save
          v-if="!submitting"
          :size="18"
        />
        <Loader2
          v-else
          class="animate-spin"
          :size="18"
        />
        <span>{{ submitting ? 'Menyimpan...' : 'Simpan Perubahan' }}</span>
      </button>
    </div>

    <div
      v-if="pending"
      class="text-center py-20"
    >
      <p class="text-lime-400 animate-pulse flex items-center justify-center space-x-2">
        <Loader2
          class="animate-spin"
          :size="20"
        />
        <span>Memuat pengaturan...</span>
      </p>
    </div>

    <div
      v-else
      class="space-y-10"
    >
      <section class="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        <div class="space-y-2">
          <h4 class="text-lg font-bold text-white flex items-center space-x-2">
            <Building2
              :size="20"
              class="text-lime-400"
            />
            <span>Identitas</span>
          </h4>
          <p class="text-xs text-zinc-500 leading-relaxed max-w-sm">
            Nama organisasi ini akan muncul di seluruh dasbor admin dan widget obrolan publik.
          </p>
        </div>
        <div
          class="md:col-span-2 p-6 bg-zinc-900 border border-zinc-800 rounded-3xl space-y-4 shadow-sm"
        >
          <div class="space-y-2">
            <label class="text-sm font-medium text-zinc-300">Nama Organisasi / Tenant</label>
            <input
              v-model="form.name"
              type="text"
              class="w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-white focus:ring-2 focus:ring-lime-500/50 outline-none transition-all placeholder-zinc-700"
              placeholder="Contoh: Perusahaan ABC"
            >
          </div>
        </div>
      </section>

      <section class="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        <div class="space-y-2">
          <h4 class="text-lg font-bold text-white flex items-center space-x-2">
            <MessageSquare
              :size="20"
              class="text-lime-400"
            />
            <span>Widget Obrolan</span>
          </h4>
          <p class="text-xs text-zinc-500 leading-relaxed max-w-sm">
            Sesuaikan tampilan dan pesan pembuka pada asisten AI yang muncul untuk pelanggan Anda.
          </p>
        </div>
        <div
          class="md:col-span-2 p-6 bg-zinc-900 border border-zinc-800 rounded-3xl space-y-6 shadow-sm"
        >
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div class="space-y-2">
              <label class="text-sm font-medium text-zinc-300">Nama Bot</label>
              <input
                v-model="form.settings.botName"
                type="text"
                class="w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-white focus:ring-2 focus:ring-lime-500/50 outline-none transition-all placeholder-zinc-700"
                placeholder="Asisten AI"
              >
            </div>
            <div class="space-y-2">
              <label class="text-sm font-medium text-zinc-300">Warna Utama</label>
              <div class="flex items-center space-x-3">
                <input
                  v-model="form.settings.primaryColor"
                  type="color"
                  class="w-12 h-12 bg-transparent border-none cursor-pointer shrink-0"
                >
                <input
                  v-model="form.settings.primaryColor"
                  type="text"
                  class="flex-1 min-w-0 w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-white font-mono uppercase text-xs focus:ring-2 focus:ring-lime-500/50 outline-none transition-all"
                >
              </div>
            </div>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-zinc-300">Pesan Selamat Datang</label>
            <textarea
              v-model="form.settings.welcomeMessage"
              rows="3"
              class="w-full px-4 py-3 bg-zinc-950 border border-zinc-800 rounded-xl text-white focus:ring-2 focus:ring-lime-500/50 outline-none transition-all resize-none placeholder-zinc-700"
              placeholder="Pilih topik untuk mulai mengobrol..."
            />
          </div>
        </div>
      </section>

      <section class="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        <div class="space-y-2">
          <h4 class="text-lg font-bold text-white flex items-center space-x-2">
            <Eye
              :size="20"
              class="text-lime-400"
            />
            <span>Pratinjau</span>
          </h4>
          <p class="text-xs text-zinc-500 leading-relaxed max-w-sm">
            Tampilan cepat asisten AI Anda berdasarkan pengaturan yang baru saja diubah.
          </p>
        </div>
        <div
          class="md:col-span-2 p-6 bg-zinc-900 border border-zinc-800 rounded-3xl shadow-sm flex justify-center items-center"
        >
          <div
            class="w-full max-w-[320px] bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl"
          >
            <div class="p-3 bg-zinc-900 border-b border-zinc-800 flex items-center space-x-2">
              <div
                class="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                :style="{ backgroundColor: form.settings.primaryColor }"
              >
                <Bot :size="20" />
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-xs font-bold text-white truncate">
                  {{ form.settings.botName || 'Asisten AI' }}
                </p>
                <div class="flex items-center space-x-1">
                  <div class="w-1.5 h-1.5 bg-lime-500 rounded-full animate-pulse" />
                  <span class="text-[8px] text-zinc-500 uppercase tracking-widest font-bold">Online</span>
                </div>
              </div>
            </div>
            <div class="p-4 h-48 bg-zinc-950 flex flex-col justify-end space-y-4">
              <div
                class="max-w-[85%] p-3 bg-zinc-900 text-zinc-300 rounded-2xl rounded-tl-none text-[10px] leading-relaxed shadow-sm border border-zinc-800/50"
              >
                {{ form.settings.welcomeMessage || 'Halo! Ada yang bisa saya bantu?' }}
              </div>
            </div>
            <div class="p-3 border-t border-zinc-800 bg-zinc-900/50">
              <div class="w-full h-8 bg-zinc-950 border border-zinc-800 rounded-full" />
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { Save, Loader2, Building2, MessageSquare, Eye, Bot } from '@lucide/vue';

definePageMeta({
  layout: 'admin',
});

const { showAlert } = useUi();
const { data, pending, refresh } = await useFetch('/api/admin/settings');

const submitting = ref(false);
const form = reactive({
  name: '',
  settings: {
    botName: '',
    welcomeMessage: '',
    primaryColor: '#84cc16',
  },
});

watch(
  data,
  val => {
    if (val) {
      form.name = val.name;
      form.settings = { ...val.settings };
    }
  },
  { immediate: true }
);

const handleSave = async () => {
  submitting.value = true;
  try {
    await $fetch('/api/admin/settings', {
      method: 'PUT',
      body: form,
    });
    await refresh();
    showAlert('Berhasil', 'Pengaturan telah diperbarui.');
  } catch (err) {
    showAlert('Gagal', err.data?.statusMessage || 'Gagal memSimpan');
  } finally {
    submitting.value = false;
  }
};
</script>
