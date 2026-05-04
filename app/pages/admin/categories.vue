<template>
  <div class="p-4 md:p-8 space-y-6">
    <div class="flex justify-between items-center">
      <h3 class="text-2xl font-bold text-white">
        Kategori
      </h3>
      <button
        class="px-4 py-2 bg-lime-600 hover:bg-lime-700 text-white rounded-lg shadow-lg shadow-lime-500/20 transition-all font-bold flex items-center space-x-2"
        @click="openAddModal"
      >
        <Plus :size="18" />
        <span>Tambah Kategori</span>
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
        <span>Memuat kategori...</span>
      </p>
    </div>

    <div
      v-else-if="categories && categories.length"
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      <div
        v-for="category in categories"
        :key="category.id"
        class="p-6 bg-zinc-900 border border-zinc-800 rounded-2xl hover:border-zinc-700 transition-all group relative overflow-hidden shadow-sm"
      >
        <div
          class="absolute top-0 left-0 w-1 h-full"
          :style="{ backgroundColor: category.color || '#84cc16' }"
        />
        <div class="flex justify-between items-start">
          <div class="space-y-1">
            <h4 class="text-lg font-bold text-white">
              {{ category.name }}
            </h4>
            <p class="text-xs text-zinc-400 font-mono flex items-center space-x-1">
              <Link :size="10" />
              <span>/{{ category.slug }}</span>
            </p>
          </div>
          <div
            class="p-2 bg-zinc-950 rounded-lg text-zinc-400 group-hover:text-lime-400 transition-colors border border-zinc-800"
          >
            <FolderTree :size="20" />
          </div>
        </div>
        <p class="mt-4 text-sm text-zinc-400 line-clamp-2 leading-relaxed h-10">
          {{ category.description || 'Tidak ada deskripsi.' }}
        </p>
        <div class="mt-4 flex items-center space-x-2">
          <div class="p-1 bg-zinc-950 rounded border border-zinc-800 text-zinc-500">
            <Cpu :size="12" />
          </div>
          <span class="text-[10px] uppercase font-bold text-zinc-600 tracking-wider">AGEN AI</span>
          <span
            v-if="category.agentId"
            class="text-[10px] font-mono text-lime-400 font-bold"
          >{{
            getAgentName(category.agentId)
          }}</span>
          <span
            v-else
            class="text-[10px] font-mono text-amber-500 font-bold"
          >Belum Diatur</span>
        </div>
        <div
          class="mt-6 flex items-center justify-between text-xs text-zinc-500 border-t border-zinc-800/50 pt-4"
        >
          <span class="flex items-center">
            <div
              class="w-1.5 h-1.5 bg-lime-500 rounded-full mr-2 shadow-[0_0_8px_rgba(132,204,22,0.5)]"
            />
            Aktif
          </span>
          <div class="flex space-x-3">
            <button
              class="hover:text-lime-400 transition-colors font-medium flex items-center space-x-1"
              @click="openEditModal(category)"
            >
              <Pencil :size="14" />
              <span>Ubah</span>
            </button>
            <button
              class="hover:text-red-400 transition-colors font-medium flex items-center space-x-1"
              @click="handleDelete(category.id)"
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
        <Inbox :size="32" />
      </div>
      <p class="text-zinc-500">
        Belum ada kategori. Mulai dengan menambah kategori pertama!
      </p>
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
            {{ editingId ? 'Ubah Kategori' : 'Tambah Kategori Baru' }}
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
          @submit.prevent="handleSaveCategory"
        >
          <div class="space-y-2">
            <label class="text-sm font-medium text-zinc-300 flex items-center space-x-2">
              <Type :size="14" />
              <span>Nama</span>
            </label>
            <input
              v-model="form.name"
              type="text"
              class="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white focus:ring-1 focus:ring-lime-500/50 outline-none"
              required
            >
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-zinc-300 flex items-center space-x-2">
              <Link :size="14" />
              <span>Slug</span>
            </label>
            <input
              v-model="form.slug"
              type="text"
              class="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white focus:ring-1 focus:ring-lime-500/50 outline-none"
              required
            >
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-zinc-300 flex items-center space-x-2">
              <Bot :size="14" />
              <span>Agen AI</span>
            </label>
            <select
              v-model="form.agentId"
              class="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white appearance-none focus:ring-1 focus:ring-lime-500/50 outline-none"
              required
            >
              <option
                value=""
                disabled
              >
                Pilih agen
              </option>
              <option
                v-for="agent in agents"
                :key="agent.id"
                :value="agent.id"
              >
                {{ agent.name }} ({{ agent.provider }})
              </option>
            </select>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium text-zinc-300 flex items-center space-x-2">
              <AlignLeft :size="14" />
              <span>Deskripsi</span>
            </label>
            <textarea
              v-model="form.description"
              class="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white focus:ring-1 focus:ring-lime-500/50 outline-none"
              rows="3"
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
              :disabled="submitting || !form.agentId"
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
              <span>{{ submitting ? 'Menyimpan...' : 'Simpan Kategori' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  Plus,
  Loader2,
  FolderTree,
  Link,
  Cpu,
  Pencil,
  Trash2,
  Inbox,
  X,
  Type,
  Bot,
  AlignLeft,
  Save,
} from '@lucide/vue';

definePageMeta({
  layout: 'admin',
});

const { showAlert, showConfirm } = useUi();
const { data: categories, pending, refresh } = await useFetch('/api/categories');
const { data: agents } = await useFetch('/api/agents');

const showModal = ref(false);
const submitting = ref(false);
const editingId = ref(null);

const form = reactive({
  name: '',
  slug: '',
  description: '',
  agentId: '',
  color: '#84cc16',
  icon: 'layout',
});

const getAgentName = id => {
  return agents.value?.find(a => a.id === id)?.name || 'Agen Tidak Diketahui';
};

const openAddModal = () => {
  editingId.value = null;
  form.name = '';
  form.slug = '';
  form.description = '';
  form.agentId = agents.value?.length ? agents.value[0].id : '';
  showModal.value = true;
};

const openEditModal = category => {
  editingId.value = category.id;
  form.name = category.name;
  form.slug = category.slug;
  form.description = category.description;
  form.agentId = category.agentId || '';
  showModal.value = true;
};

const handleSaveCategory = async () => {
  submitting.value = true;
  try {
    if (editingId.value) {
      await $fetch(`/api/categories/${editingId.value}`, {
        method: 'PUT',
        body: form,
      });
    } else {
      await $fetch('/api/categories', {
        method: 'POST',
        body: form,
      });
    }
    await refresh();
    showModal.value = false;
    showAlert('Berhasil', 'Kategori berhasil disimpan.');
  } catch (err) {
    showAlert('Gagal', err.data?.statusMessage || 'Gagal menyimpan kategori');
  } finally {
    submitting.value = false;
  }
};

const handleDelete = async id => {
  const confirmed = await showConfirm(
    'Hapus Kategori',
    'Apakah Anda yakin ingin menghapus kategori ini? Tindakan ini tidak dapat dibatalkan.'
  );

  if (!confirmed) return;

  try {
    await $fetch(`/api/categories/${id}`, { method: 'DELETE' });
    await refresh();
    showAlert('Berhasil', 'Kategori telah dihapus.');
  } catch (err) {
    showAlert('Gagal', err.data?.statusMessage || 'Gagal menghapus kategori');
  }
};

watch(
  () => form.name,
  val => {
    if (!editingId.value) {
      form.slug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }
  }
);
</script>
