<template>
  <div class="flex flex-col h-full bg-zinc-950 transition-colors duration-300 overflow-hidden">
    <header
      class="h-16 border-b border-zinc-800 bg-zinc-900 flex items-center justify-between px-4 lg:px-6 shrink-0 z-10 shadow-sm"
    >
      <div class="flex items-center space-x-2 lg:space-x-4">
        <NuxtLink
          to="/admin/knowledge-base"
          class="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
        >
          <ChevronLeft :size="24" />
        </NuxtLink>
        <h3 class="text-sm lg:text-lg font-bold text-white truncate max-w-[150px] lg:max-w-none">
          Tambah Pengetahuan
        </h3>
      </div>
      <div class="flex items-center space-x-2 lg:space-x-3">
        <button
          class="p-2 text-zinc-400 hover:text-white transition-colors lg:mr-2"
          :title="showSidebar ? 'Sembunyikan Pengaturan' : 'Tampilkan Pengaturan'"
          @click="showSidebar = !showSidebar"
        >
          <Settings2 :size="20" />
        </button>
        <button
          class="hidden sm:block px-4 py-2 text-zinc-400 hover:text-white transition-colors text-sm"
          @click="router.push('/admin/knowledge-base')"
        >
          Batal
        </button>
        <button
          class="px-4 lg:px-6 py-2 bg-lime-600 hover:bg-lime-700 text-white rounded-lg shadow-lg shadow-lime-500/20 transition-all flex items-center space-x-2 disabled:opacity-50 text-sm font-bold"
          :disabled="submitting"
          @click="handleSave"
        >
          <Loader2
            v-if="submitting"
            class="animate-spin"
            :size="18"
          />
          <Save
            v-else
            :size="18"
          />
          <span v-if="submitting">Menyimpan...</span>
          <span v-else>Simpan & Indeks</span>
        </button>
      </div>
    </header>

    <div class="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
      <div
        class="flex-1 flex flex-col min-w-0 bg-zinc-950 overflow-y-auto transition-all duration-300"
      >
        <div class="p-4 lg:p-8 pb-0">
          <input
            v-model="form.title"
            type="text"
            placeholder="Judul Dokumen"
            class="w-full bg-transparent border-none text-2xl lg:text-4xl font-bold text-white placeholder-zinc-800 focus:ring-0 px-0"
            required
          >
          <div class="h-px bg-zinc-800 my-4 lg:my-6" />
        </div>

        <div class="flex-1 flex flex-col min-h-[400px] lg:min-h-0">
          <div
            v-if="form.sourceType === 'text'"
            class="flex-1 relative flex flex-col"
          >
            <div
              class="absolute top-2 right-4 text-[10px] text-zinc-700 uppercase font-bold tracking-widest pointer-events-none flex items-center space-x-1"
            >
              <Code2 :size="10" />
              <span>Mendukung Markdown</span>
            </div>
            <textarea
              v-model="form.rawContent"
              class="flex-1 w-full p-4 lg:p-8 bg-transparent border-none text-zinc-300 font-mono resize-none focus:ring-0 text-sm lg:text-base leading-relaxed"
              placeholder="Mulai ketik pengetahuan Anda di sini..."
            />
          </div>

          <div
            v-else-if="form.sourceType === 'url'"
            class="flex-1 flex flex-col items-center justify-center p-6 lg:p-12 text-center space-y-6"
          >
            <div
              class="w-16 h-16 lg:w-20 lg:h-20 rounded-2xl lg:rounded-3xl bg-lime-500/10 flex items-center justify-center text-lime-400 shadow-inner border border-lime-500/20"
            >
              <Globe :size="40" />
            </div>
            <div class="max-w-md space-y-2">
              <h4 class="text-lg lg:text-xl font-bold text-white">
                Scraping URL Web
              </h4>
              <p class="text-zinc-400 text-xs lg:text-sm">
                Masukkan URL situs web. Sistem kami akan mengambil konten teks yang terlihat dan
                mengindeksnya untuk AI Anda.
              </p>
            </div>
            <div class="w-full max-w-lg relative group">
              <div
                class="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 group-focus-within:text-lime-400 transition-colors"
              >
                <Link2 :size="20" />
              </div>
              <input
                v-model="form.sourceUrl"
                type="url"
                placeholder="https://contoh.com/bantuan"
                class="w-full pl-12 pr-6 py-3 lg:py-4 bg-zinc-900 border border-zinc-800 rounded-xl lg:rounded-2xl text-white text-base lg:text-lg focus:ring-2 focus:ring-lime-500/50 outline-none transition-all"
                required
              >
            </div>
          </div>

          <div
            v-else-if="form.sourceType === 'faq'"
            class="flex-1 flex flex-col items-center justify-center text-zinc-500 p-8 text-center space-y-4"
          >
            <div class="p-4 bg-zinc-900 rounded-2xl border border-zinc-800">
              <HelpCircle :size="32" />
            </div>
            <p>Fitur FAQ segera hadir. Silakan gunakan Teks Biasa untuk saat ini.</p>
          </div>
        </div>
      </div>

      <transition
        enter-active-class="transition-opacity duration-300"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-200"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <aside
          v-if="showSidebar"
          class="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-zinc-800 bg-zinc-900/50 p-4 lg:p-6 space-y-6 lg:space-y-8 shrink-0 overflow-y-auto overflow-x-hidden z-20"
        >
          <div class="space-y-6">
            <div class="flex items-center justify-between">
              <label
                class="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center space-x-2"
              >
                <Settings2 :size="12" />
                <span>Konfigurasi</span>
              </label>
              <button
                class="lg:hidden text-zinc-500 hover:text-white"
                @click="showSidebar = false"
              >
                <X :size="20" />
              </button>
            </div>

            <div class="space-y-3">
              <label
                class="text-xs lg:text-sm font-medium text-zinc-300 flex items-center space-x-2"
              >
                <FolderTree :size="14" />
                <span>Kategori</span>
              </label>
              <select
                v-model="form.categoryId"
                class="w-full px-4 py-2 bg-zinc-950 border border-zinc-800 rounded-lg text-white appearance-none focus:ring-1 focus:ring-lime-500 transition-all text-sm"
                required
              >
                <option
                  v-for="cat in categories"
                  :key="cat.id"
                  :value="cat.id"
                >
                  {{ cat.name }}
                </option>
              </select>
            </div>
          </div>

          <div class="p-4 bg-zinc-950 rounded-xl lg:rounded-2xl border border-zinc-800 space-y-3">
            <h5
              class="text-[10px] font-bold text-zinc-300 flex items-center uppercase tracking-wider"
            >
              <Lightbulb
                :size="14"
                class="mr-2 text-lime-400"
              />
              <span>Tips Pro</span>
            </h5>
            <p class="text-[11px] text-zinc-500 leading-relaxed">
              Pengetahuan berkualitas menghasilkan jawaban AI yang lebih baik. Jadilah jelas,
              ringkas, dan gunakan format markdown untuk membantu AI memahami data Anda.
            </p>
          </div>
        </aside>
      </transition>
    </div>
  </div>
</template>

<script setup>
import {
  ChevronLeft,
  Settings2,
  Loader2,
  Save,
  Code2,
  Globe,
  Link2,
  HelpCircle,
  X,
  FolderTree,
  Lightbulb,
} from '@lucide/vue';

const router = useRouter();
const { showAlert } = useUi();

definePageMeta({
  layout: 'admin',
});

const { data: categories } = await useFetch('/api/categories');

const submitting = ref(false);
const showSidebar = ref(true);

const form = reactive({
  title: '',
  sourceType: 'text',
  rawContent: '',
  sourceUrl: '',
  categoryId: '',
});

watch(
  categories,
  cats => {
    if (cats?.length && !form.categoryId) {
      form.categoryId = cats[0].id;
    }
  },
  { immediate: true }
);

const handleSave = async () => {
  if (!form.title) return showAlert('Peringatan', 'Harap masukkan judul dokumen.');
  if (form.sourceType === 'text' && !form.rawContent)
    return showAlert('Peringatan', 'Harap masukkan konten pengetahuan.');
  if (form.sourceType === 'url' && !form.sourceUrl)
    return showAlert('Peringatan', 'Harap masukkan URL sumber.');
  if (!form.categoryId) return showAlert('Peringatan', 'Harap pilih kategori.');

  submitting.value = true;
  try {
    await $fetch('/api/knowledge-base', {
      method: 'POST',
      body: form,
    });
    router.push('/admin/knowledge-base');


  } catch (err) {
    showAlert('Gagal', err.data?.statusMessage || 'Gagal menyimpan dokumen');
  } finally {
    submitting.value = false;
  }
};
</script>
