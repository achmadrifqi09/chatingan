<template>
  <div class="p-4 md:p-8 space-y-6">
    <div class="flex justify-between items-center">
      <h3 class="text-2xl font-bold text-white">
        Agen AI
      </h3>
      <button
        class="px-4 py-2 bg-lime-600 hover:bg-lime-700 text-white rounded-lg shadow-lg shadow-lime-500/20 transition-all font-bold flex items-center space-x-2"
        @click="openAddModal"
      >
        <Settings2 :size="18" />
        <span>Konfigurasi Agen</span>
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
        <span>Memuat agen...</span>
      </p>
    </div>

    <div
      v-else-if="agents && agents.length"
      class="grid grid-cols-1 md:grid-cols-2 gap-6"
    >
      <div
        v-for="agent in agents"
        :key="agent.id"
        class="p-6 bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col sm:flex-row items-start sm:space-x-6 hover:border-zinc-700 transition-all group shadow-sm"
      >
        <div
          class="w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-br from-lime-500/20 to-emerald-500/20 border border-lime-500/20 flex items-center justify-center text-lime-400 mb-4 sm:mb-0 shadow-inner"
        >
          <Bot :size="32" />
        </div>
        <div class="flex-1 min-w-0 space-y-3 w-full">
          <div class="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 sm:gap-0">
            <div class="min-w-0">
              <h4 class="text-lg font-bold text-white truncate">
                {{ agent.name }}
              </h4>
              <p class="text-xs font-mono text-zinc-500 uppercase tracking-widest mt-1 flex items-center space-x-2">
                <Cpu
                  :size="10"
                  class="shrink-0"
                />
                <span class="truncate">{{ agent.provider }} • {{ agent.model }}</span>
              </p>
            </div>
            <span
              class="px-2 py-1 bg-lime-500/10 text-lime-500 text-[10px] font-bold rounded uppercase flex items-center space-x-1 shrink-0 w-fit"
            >
              <div class="w-1 h-1 bg-lime-500 rounded-full animate-pulse" />
              <span>Aktif</span>
            </span>
          </div>
          <p class="text-sm text-zinc-400 line-clamp-2 leading-relaxed">
            {{ agent.description || 'Tidak ada deskripsi.' }}
          </p>
          <div class="pt-4 flex flex-wrap gap-3 border-t border-zinc-800/50 mt-4">
            <button
              class="text-xs text-lime-400 hover:text-lime-300 transition-colors flex items-center font-bold space-x-1"
              :disabled="testingId === agent.id"
              @click="handleTestConnection(agent)"
            >
              <Loader2
                v-if="testingId === agent.id"
                class="animate-spin"
                :size="14"
              />
              <Zap
                v-else
                :size="14"
              />
              <span>Tes Koneksi</span>
            </button>
            <button
              class="text-xs text-amber-400 hover:text-amber-300 transition-colors font-bold flex items-center space-x-1"
              @click="openEditModal(agent)"
            >
              <Pencil :size="14" />
              <span>Ubah</span>
            </button>
            <button
              class="text-xs text-red-400 hover:text-red-300 transition-colors font-bold flex items-center space-x-1"
              @click="handleDelete(agent.id)"
            >
              <Trash2 :size="14" />
              <span>Hapus</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div
      v-else
      class="text-center py-20 bg-zinc-900/50 border border-dashed border-zinc-800 rounded-3xl"
    >
      <div
        class="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center text-zinc-600 mx-auto mb-4 border border-zinc-800"
      >
        <Bot :size="32" />
      </div>
      <p class="text-zinc-500">
        Belum ada agen yang dikonfigurasi. Tambahkan satu untuk menjalankan obrolan Anda!
      </p>
    </div>
  </div>

  <div
    v-if="showModal"
    class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
  >
    <div
      class="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-8 max-h-[90vh] overflow-y-auto"
    >
      <div class="flex items-center justify-between mb-6">
        <h4 class="text-xl font-bold text-white">
          {{ editingId ? 'Ubah Agen AI' : 'Konfigurasi Agen AI' }}
        </h4>
        <button
          class="text-zinc-500 hover:text-white transition-colors"
          @click="showModal = false"
        >
          <X :size="20" />
        </button>
      </div>
      <form
        class="space-y-4"
        @submit.prevent="handleSaveAgent"
      >
        <div class="space-y-2">
          <label class="text-sm font-medium text-zinc-300 flex items-center space-x-2">
            <User :size="14" />
            <span>Nama Tampilan</span>
          </label>
          <input
            v-model="form.name"
            type="text"
            placeholder="misal: GPT-4o Support"
            class="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white focus:ring-1 focus:ring-lime-500/50 outline-none"
            required
          >
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="space-y-2">
            <label class="text-sm font-medium text-zinc-300 flex items-center space-x-2">
              <Server :size="14" />
              <span>Penyedia</span>
            </label>
            <select
              v-model="form.provider"
              class="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white appearance-none focus:ring-1 focus:ring-lime-500/50 outline-none"
            >
              <option value="openai">
                OpenAI
              </option>
              <option value="anthropic">
                Anthropic
              </option>
              <option value="google">
                Google Gemini
              </option>
              <option value="groq">
                Groq
              </option>
            </select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-zinc-300 flex items-center space-x-2">
              <Cpu :size="14" />
              <span>Model</span>
            </label>
            <input
              v-model="form.model"
              type="text"
              placeholder="gpt-4o-mini"
              class="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white focus:ring-1 focus:ring-lime-500/50 outline-none"
              required
            >
          </div>
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium text-zinc-300 flex items-center space-x-2">
            <KeyRound :size="14" />
            <span>API Key</span>
          </label>
          <input
            v-model="form.credentials.apiKey"
            type="password"
            placeholder="sk-..."
            class="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white focus:ring-1 focus:ring-lime-500/50 outline-none"
            :required="!editingId"
          >
          <p
            v-if="editingId"
            class="text-[10px] text-zinc-500 flex items-center space-x-1"
          >
            <Shield :size="10" />
            <span>Biarkan kosong untuk tetap menggunakan API key saat ini (disamarkan sebagai
              ••••••)</span>
          </p>
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium text-zinc-300 flex items-center space-x-2">
            <AlignLeft :size="14" />
            <span>Deskripsi</span>
          </label>
          <textarea
            v-model="form.description"
            class="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white focus:ring-1 focus:ring-lime-500/50 outline-none"
            rows="2"
          />
        </div>

        <div class="flex justify-end space-x-3 mt-8">
          <button
            type="button"
            class="px-4 py-2 text-zinc-400 hover:text-white transition-colors"
            @click="showModal = false"
          >
            Batal
          </button>
          <button
            type="submit"
            :disabled="submitting"
            class="px-6 py-2 bg-lime-600 hover:bg-lime-700 text-white rounded-lg shadow-lg disabled:opacity-50 font-bold flex items-center space-x-2"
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
            <span>{{ submitting ? 'Menyimpan...' : 'Simpan Agen' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import {
  Settings2,
  Loader2,
  Bot,
  Cpu,
  Zap,
  Pencil,
  Trash2,
  X,
  User,
  Server,
  KeyRound,
  Shield,
  AlignLeft,
  Save,
} from '@lucide/vue';

definePageMeta({
  layout: 'admin',
});

const { showAlert, showConfirm } = useUi();
const { data: agents, pending, refresh } = await useFetch('/api/agents');
const showModal = ref(false);
const submitting = ref(false);
const editingId = ref(null);
const testingId = ref(null);

const form = reactive({
  name: '',
  provider: 'openai',
  model: 'gpt-4o-mini',
  credentials: { apiKey: '' },
  description: '',
  langchainConfig: { temperature: 0.7, maxTokens: 1000 },
});

const openAddModal = () => {
  editingId.value = null;
  form.name = '';
  form.provider = 'openai';
  form.model = 'gpt-4o-mini';
  form.credentials.apiKey = '';
  form.description = '';
  showModal.value = true;
};

const openEditModal = async agent => {
  editingId.value = agent.id;

  try {
    const details = await $fetch(`/api/agents/${agent.id}`);
    form.name = details.name;
    form.provider = details.provider;
    form.model = details.model;
    form.description = details.description;
    form.langchainConfig = details.langchainConfig || { temperature: 0.7, maxTokens: 1000 };
    form.credentials.apiKey = '••••••••••••••••';
    showModal.value = true;
  } catch {
    showAlert('Gagal', 'Gagal memuat detail agen');
  }
};

const handleSaveAgent = async () => {
  submitting.value = true;
  try {
    if (editingId.value) {
      await $fetch(`/api/agents/${editingId.value}`, {
        method: 'PUT',
        body: form,
      });
    } else {
      await $fetch('/api/agents', {
        method: 'POST',
        body: form,
      });
    }
    await refresh();
    showModal.value = false;
    showAlert('Berhasil', 'Agen berhasil disimpan.');
  } catch (err) {
    showAlert('Gagal', err.data?.statusMessage || 'Gagal menyimpan agen');
  } finally {
    submitting.value = false;
  }
};

const handleTestConnection = async agent => {
  testingId.value = agent.id;
  try {
    const res = await $fetch('/api/agents/test', {
      method: 'POST',
      body: {
        agentId: agent.id,
        provider: agent.provider,
        model: agent.model,
        credentials: { apiKey: agent.id },
      },
    });
    showAlert('Koneksi Berhasil', res.message);
  } catch (err) {
    showAlert('Koneksi Gagal', err.data?.statusMessage || 'Tes koneksi gagal');
  } finally {
    testingId.value = null;
  }
};

const handleDelete = async id => {
  const confirmed = await showConfirm(
    'Hapus Agen',
    'Apakah Anda yakin ingin menghapus agen ini? Menghapus agen akan berdampak pada kategori yang terhubung.'
  );

  if (!confirmed) return;

  try {
    await $fetch(`/api/agents/${id}`, { method: 'DELETE' });
    await refresh();
    showAlert('Berhasil', 'Agen telah dihapus.');
  } catch (err) {
    showAlert('Gagal', err.data?.statusMessage || 'Gagal menghapus agen');
  }
};
</script>
