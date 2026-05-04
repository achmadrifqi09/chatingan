<template>
  <div class="p-4 md:p-8 space-y-6">
    <div class="flex justify-between items-center">
      <h3 class="text-2xl font-bold text-white">
        Basis Pengetahuan
      </h3>
      <NuxtLink
        to="/admin/knowledge-base/new"
        class="px-4 py-2 bg-lime-600 hover:bg-lime-700 text-white rounded-lg shadow-lg shadow-lime-500/20 transition-all font-bold flex items-center space-x-2"
      >
        <Plus :size="18" />
        <span>Tambah Dokumen</span>
      </NuxtLink>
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
        <span>Memuat dokumen...</span>
      </p>
    </div>

    <div
      v-if="documents && documents.length"
      class="hidden md:block bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-sm flex-1 min-h-0 flex flex-col"
    >
      <div class="overflow-auto flex-1 h-[calc(100vh-14rem)]">
        <table class="w-full text-left border-collapse whitespace-nowrap">
          <thead class="sticky top-0 z-10 bg-zinc-950/90 backdrop-blur-sm">
            <tr class="border-b border-zinc-800">
              <th class="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                Judul Dokumen
              </th>
              <th class="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                Tipe
              </th>
              <th class="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">
                Status
              </th>
              <th class="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-zinc-800">
            <tr
              v-for="doc in documents"
              :key="doc.id"
              class="hover:bg-zinc-800/30 transition-colors group"
            >
              <td class="px-6 py-4">
                <div class="flex items-center space-x-3">
                  <div
                    class="p-2 bg-zinc-950 rounded border border-zinc-800 text-zinc-500 group-hover:text-lime-400 transition-colors shrink-0"
                  >
                    <FileText
                      v-if="doc.sourceType === 'text'"
                      :size="16"
                    />
                    <Globe
                      v-else-if="doc.sourceType === 'url'"
                      :size="16"
                    />
                    <HelpCircle
                      v-else
                      :size="16"
                    />
                  </div>
                  <div class="min-w-0">
                    <div class="font-medium text-zinc-200 truncate max-w-[200px] lg:max-w-[300px]">
                      {{ doc.title }}
                    </div>
                    <div
                      class="text-[10px] text-zinc-500 flex items-center space-x-1 uppercase tracking-wider mt-0.5"
                    >
                      <Calendar :size="10" />
                      <span>{{ new Date(doc.createdAt).toLocaleDateString() }}</span>
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4">
                <span
                  class="px-2 py-1 bg-zinc-800 text-zinc-300 text-[10px] font-bold rounded uppercase flex items-center w-fit space-x-1 border border-zinc-700"
                >
                  <FileCode :size="10" />
                  <span>{{ doc.sourceType }}</span>
                </span>
              </td>
              <td class="px-6 py-4">
                <div class="flex flex-col">
                  <div class="flex items-center space-x-2">
                    <div
                      class="w-2 h-2 rounded-full shrink-0"
                      :class="{
                        'bg-yellow-500 animate-pulse shadow-[0_0_8px_rgba(234,179,8,0.5)]':
                          doc.status === 'indexing' || doc.status === 'pending',
                        'bg-lime-500 shadow-[0_0_8px_rgba(132,204,22,0.5)]': doc.status === 'indexed',
                        'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]': doc.status === 'error',
                      }"
                    />
                    <span
                      class="text-xs font-bold uppercase tracking-widest"
                      :class="{
                        'text-yellow-500': doc.status === 'indexing' || doc.status === 'pending',
                        'text-lime-500': doc.status === 'indexed',
                        'text-red-500': doc.status === 'error',
                      }"
                    >{{ doc.status }}</span>
                  </div>
                  <p
                    v-if="doc.status === 'error' && doc.errorMessage"
                    class="text-[10px] text-red-400 mt-1 max-w-[200px] truncate italic"
                    :title="doc.errorMessage"
                  >
                    {{ doc.errorMessage }}
                  </p>
                </div>
              </td>
              <td class="px-6 py-4 text-right space-x-3 text-sm font-medium">
                <button
                  v-if="doc.status === 'error'"
                  class="text-lime-400 hover:text-lime-300 transition-colors inline-flex items-center space-x-1"
                  @click="handleRetry(doc.id)"
                >
                  <RefreshCw :size="14" />
                  <span>Coba Lagi</span>
                </button>
                <NuxtLink
                  :to="`/admin/knowledge-base/${doc.id}`"
                  class="text-amber-400 hover:text-amber-300 transition-colors inline-flex items-center space-x-1"
                >
                  <Pencil :size="14" />
                  <span>Ubah</span>
                </NuxtLink>
                <button
                  class="text-red-400 hover:text-red-300 transition-colors inline-flex items-center space-x-1"
                  @click="handleDelete(doc.id)"
                >
                  <Trash2 :size="14" />
                  <span>Hapus</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div
      v-if="documents && documents.length"
      class="md:hidden space-y-4"
    >
      <div
        v-for="doc in documents"
        :key="doc.id"
        class="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-3 shadow-sm"
      >
        <div class="flex justify-between items-start">
          <div class="flex items-center space-x-3">
            <div class="p-2 bg-zinc-950 rounded-lg text-zinc-500 border border-zinc-800">
              <FileText
                v-if="doc.sourceType === 'text'"
                :size="16"
              />
              <Globe
                v-else-if="doc.sourceType === 'url'"
                :size="16"
              />
              <HelpCircle
                v-else
                :size="16"
              />
            </div>
            <div>
              <h4 class="font-bold text-zinc-200">
                {{ doc.title }}
              </h4>
              <p
                class="text-[10px] text-zinc-500 uppercase font-bold tracking-widest mt-0.5 flex items-center space-x-1"
              >
                <Calendar :size="10" />
                <span>{{ new Date(doc.createdAt).toLocaleDateString() }}</span>
              </p>
            </div>
          </div>
          <span
            class="px-2 py-1 bg-zinc-800 text-zinc-300 text-[10px] font-bold rounded uppercase border border-zinc-700"
          >{{ doc.sourceType }}</span>
        </div>
        <div class="flex items-center justify-between border-t border-zinc-800/50 pt-3">
          <div class="flex items-center space-x-2">
            <div
              class="w-1.5 h-1.5 rounded-full"
              :class="{
                'bg-yellow-500 animate-pulse':
                  doc.status === 'indexing' || doc.status === 'pending',
                'bg-lime-500': doc.status === 'indexed',
                'bg-red-500': doc.status === 'error',
              }"
            />
            <span
              class="text-[10px] uppercase font-bold tracking-widest"
              :class="{
                'text-yellow-500': doc.status === 'indexing' || doc.status === 'pending',
                'text-lime-500': doc.status === 'indexed',
                'text-red-500': doc.status === 'error',
              }"
            >{{ doc.status }}</span>
          </div>
          <div class="flex space-x-4">
            <button
              v-if="doc.status === 'error'"
              class="text-xs text-lime-400 font-bold flex items-center space-x-1"
              @click="handleRetry(doc.id)"
            >
              <RefreshCw :size="12" />
              <span>Coba Lagi</span>
            </button>
            <NuxtLink
              :to="`/admin/knowledge-base/${doc.id}`"
              class="text-xs text-amber-400 font-bold flex items-center space-x-1"
            >
              <Pencil :size="12" />
              <span>Ubah</span>
            </NuxtLink>
            <button
              class="text-xs text-red-400 font-bold flex items-center space-x-1"
              @click="handleDelete(doc.id)"
            >
              <Trash2 :size="12" />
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
        <BookOpen :size="32" />
      </div>
      <p class="text-zinc-500">
        Belum ada dokumen. Mulai dengan menambah sumber pengetahuan pertama Anda!
      </p>
    </div>
  </div>
</template>

<script setup>
import {
  Plus,
  Loader2,
  FileText,
  Globe,
  HelpCircle,
  Calendar,
  FileCode,
  RefreshCw,
  Pencil,
  Trash2,
  BookOpen,
} from '@lucide/vue';

definePageMeta({
  layout: 'admin',
});

const { showAlert, showConfirm } = useUi();
const { data: documents, pending, refresh } = await useFetch('/api/knowledge-base');

const handleRetry = async id => {
  try {
    await $fetch(`/api/knowledge-base/${id}/retry`, { method: 'POST' });
    await refresh();
    showAlert('Berhasil', 'Proses pengindeksan ulang dimulai.');
  } catch (err) {
    showAlert('Gagal', err.data?.statusMessage || 'Gagal memulai ulang pengindeksan');
  }
};

const handleDelete = async id => {
  const confirmed = await showConfirm(
    'Hapus Dokumen',
    'Apakah Anda yakin ingin menghapus dokumen ini dari basis pengetahuan?'
  );

  if (!confirmed) return;

  try {
    await $fetch(`/api/knowledge-base/${id}`, { method: 'DELETE' });
    await refresh();
    showAlert('Berhasil', 'Dokumen telah dihapus.');
  } catch (err) {
    showAlert('Gagal', err.data?.statusMessage || 'Gagal menghapus dokumen');
  }
};

let pollTimer = null;
watch(
  documents,
  docs => {
    const needsPolling = docs?.some(d => d.status === 'indexing' || d.status === 'pending');
    if (needsPolling && !pollTimer) {
      pollTimer = setInterval(refresh, 3000);
    } else if (!needsPolling && pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  },
  { immediate: true }
);

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer);
});
</script>
