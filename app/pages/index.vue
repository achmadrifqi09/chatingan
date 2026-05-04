<script setup>
import { ref, onMounted } from 'vue';

const activeFaq = ref(0);

const faqs = [
  {
    question: 'Apakah perlu install di server sendiri?',
    answer:
      'Tidak. Semua berjalan di cloud kami. Kamu tidak perlu memikirkan maintenance server atau infrastruktur backend.',
  },
  {
    question: 'Apakah bisa pakai AI selain OpenAI?',
    answer:
      'Bisa. Kami support multi-provider seperti OpenAI, Claude, Gemini, Groq, dan custom model sesuai kebutuhan bisnismu.',
  },
  {
    question: 'Berapa lama waktu setup-nya?',
    answer:
      'Sangat cepat. Rata-rata user bisa mengonlinekan chatbot kurang dari 10 menit setelah mendaftar.',
  },
  {
    question: 'Apakah bisa diintegrasikan ke mobile app?',
    answer:
      'Bisa. Kamu bisa mengintegrasikannya via WebView atau menggunakan SDK mobile yang kami sediakan.',
  },
];

const toggleFaq = index => {
  activeFaq.value = activeFaq.value === index ? null : index;
};

onMounted(() => {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('opacity-100', 'translate-y-0');
          entry.target.classList.remove('opacity-0', 'translate-y-10');
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll('.reveal-on-scroll').forEach(el => observer.observe(el));
});
</script>

<template>
  <div
    class="bg-zinc-950 text-zinc-100 font-sans selection:bg-lime-500 selection:text-zinc-950 overflow-x-hidden"
  >
    <div class="fixed inset-0 pointer-events-none z-0">
      <div
        class="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-lime-600/10 rounded-full blur-[120px]"
      />
      <div
        class="absolute bottom-[0%] right-[-10%] w-[600px] h-[600px] bg-purple-900/10 rounded-full blur-[100px]"
      />
    </div>

    <nav class="fixed top-0 w-full z-50 border-b border-white/5 bg-zinc-950/80 backdrop-blur-md">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-20">
          <div class="flex items-center gap-2">
            <div
              class="w-8 h-8 bg-lime-500 rounded-lg flex items-center justify-center text-zinc-950 font-bold"
            >
              C
            </div>
            <span class="font-bold text-xl tracking-tight">Chatingan</span>
          </div>
          <div class="hidden md:block">
            <div class="ml-10 flex items-baseline space-x-8 text-sm font-medium text-zinc-400">
              <a href="#features" class="hover:text-lime-400 transition-colors">Fitur</a>
              <a href="#how-it-works" class="hover:text-lime-400 transition-colors">Cara Kerja</a>
              <a href="#pricing" class="hover:text-lime-400 transition-colors">Harga</a>
              <a href="#faq" class="hover:text-lime-400 transition-colors">FAQ</a>
            </div>
          </div>
          <div class="flex items-center gap-4">
            <a
              href="/admin/login"
              class="text-sm font-medium text-zinc-300 hover:text-white hidden sm:block"
              >Login</a
            >
            <a
              href="/admin/login"
              class="px-5 py-2.5 bg-lime-600 hover:bg-lime-500 text-zinc-950 text-sm font-bold rounded-lg transition-all transform hover:scale-105 shadow-[0_0_15px_rgba(101,163,13,0.3)]"
            >
              Mulai Gratis
            </a>
          </div>
        </div>
      </div>
    </nav>

    <main class="relative z-10 pt-20">
      <section class="relative pt-20 pb-32 overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div
            class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-500/10 border border-lime-500/20 text-lime-400 text-xs font-semibold mb-8 animate-pulse"
          >
            <span class="w-2 h-2 rounded-full bg-lime-400" />
            Versi 2.0 Kini Tersedia
          </div>

          <h1
            class="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-400 reveal-on-scroll transition-all duration-700 opacity-0 translate-y-10"
          >
            Customer Support AI <br class="hidden md:block" />
            <span class="text-lime-400">Embed dalam Hitungan Menit</span>
          </h1>

          <p
            class="mt-4 max-w-2xl mx-auto text-xl text-zinc-400 mb-10 reveal-on-scroll transition-all duration-700 delay-100 opacity-0 translate-y-10"
          >
            Bangun chatbot pintar berbasis knowledge base, multi-agent AI, dan auto category
            switching tanpa setup yang ribet.
          </p>

          <div
            class="flex flex-col sm:flex-row justify-center gap-4 mb-20 reveal-on-scroll transition-all duration-700 delay-200 opacity-0 translate-y-10"
          >
            <a
              href="/admin/login"
              class="px-8 py-4 bg-lime-600 hover:bg-lime-500 text-zinc-950 font-bold rounded-xl text-lg transition-transform hover:-translate-y-1 shadow-[0_0_20px_rgba(101,163,13,0.4)]"
            >
              Mulai Gratis
            </a>
            <button
              class="px-8 py-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-semibold rounded-xl text-lg transition-transform hover:-translate-y-1 flex items-center justify-center gap-2"
            >
              <svg
                class="w-5 h-5 text-lime-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                />
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Lihat Demo
            </button>
          </div>

          <div
            class="relative max-w-5xl mx-auto rounded-xl border border-white/10 bg-zinc-900/50 backdrop-blur-sm shadow-2xl overflow-hidden reveal-on-scroll transition-all duration-1000 delay-300 opacity-0 translate-y-10 group"
          >
            <div
              class="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-zinc-900/80"
            >
              <div class="flex gap-2">
                <div class="w-3 h-3 rounded-full bg-red-500/50" />
                <div class="w-3 h-3 rounded-full bg-yellow-500/50" />
                <div class="w-3 h-3 rounded-full bg-green-500/50" />
              </div>
              <div class="text-xs text-zinc-500 font-mono">dashboard.yoursite.com</div>
            </div>
            <div class="flex h-[400px] md:h-[500px]">
              <div class="w-16 md:w-64 border-r border-white/5 hidden md:block bg-zinc-900/30 p-4">
                <div class="h-8 w-24 bg-zinc-800 rounded mb-8 animate-pulse" />
                <div class="space-y-3">
                  <div class="h-4 w-full bg-zinc-800/50 rounded" />
                  <div class="h-4 w-3/4 bg-zinc-800/50 rounded" />
                  <div class="h-4 w-5/6 bg-zinc-800/50 rounded" />
                </div>
              </div>
              <div class="flex-1 p-6 md:p-8 relative">
                <div class="absolute inset-0 p-8 flex flex-col justify-end pointer-events-none">
                  <div
                    class="bg-zinc-800/80 backdrop-blur-md p-4 rounded-tr-2xl rounded-br-2xl rounded-bl-2xl w-max max-w-[80%] mb-4 border border-white/5"
                  >
                    <p class="text-sm text-zinc-300">Ada diskon untuk produk ini?</p>
                  </div>
                  <div
                    class="bg-lime-600/10 p-4 rounded-tl-2xl rounded-bl-2xl rounded-br-2xl w-max max-w-[80%] border border-lime-500/20"
                  >
                    <p class="text-sm text-lime-50">
                      Hai! 😊 Ada dong, saat ini lagi ada diskon 20% untuk produk ini. Silakan dicek
                      ya!
                    </p>
                  </div>
                  <div
                    class="mt-4 h-12 bg-zinc-950 border border-white/10 rounded-lg flex items-center px-4 shadow-lg"
                  >
                    <div class="w-2 h-2 rounded-full bg-zinc-600 animate-bounce" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="py-20 border-y border-white/5 bg-zinc-900/30">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid md:grid-cols-2 gap-12 items-center">
            <div class="space-y-6">
              <h2 class="text-3xl md:text-4xl font-bold text-white">
                Customer Support Kamu Jadi <span class="text-red-400">Bottleneck</span>?
              </h2>
              <p class="text-lg text-zinc-400">
                Support manual tidak akan scale seiring pertumbuhan bisnis. Masalah umum yang sering
                terjadi:
              </p>

              <ul class="space-y-4 mt-6">
                <li class="flex items-start gap-3">
                  <span class="text-red-400 mt-1">✕</span>
                  <span class="text-zinc-300">Customer nunggu terlalu lama untuk jawaban</span>
                </li>
                <li class="flex items-start gap-3">
                  <span class="text-red-400 mt-1">✕</span>
                  <span class="text-zinc-300">Jawaban CS tidak konsisten antar agen</span>
                </li>
                <li class="flex items-start gap-3">
                  <span class="text-red-400 mt-1">✕</span>
                  <span class="text-zinc-300"
                    >Knowledge tersebar di file PDF/Doc yang sulit dikelola</span
                  >
                </li>
                <li class="flex items-start gap-3">
                  <span class="text-red-400 mt-1">✕</span>
                  <span class="text-zinc-300"
                    >Chatbot lama sulit diintegrasikan ke web & mobile</span
                  >
                </li>
              </ul>
            </div>
            <div
              class="relative h-80 w-full bg-zinc-950 rounded-2xl border border-white/5 flex items-center justify-center overflow-hidden"
            >
              <div
                class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjIiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-20"
              />
              <div class="text-center z-10">
                <div class="text-6xl mb-4 animate-bounce">⏳</div>
                <p class="text-zinc-500 font-mono">Waiting for agent...</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="py-24 relative overflow-hidden">
        <div class="max-w-4xl mx-auto px-4 text-center mb-16">
          <h2 class="text-3xl md:text-5xl font-bold mb-6">
            Satu Platform untuk Semua <br class="hidden md:block" />
            <span class="text-lime-400">Kebutuhan Chat Customer</span>
          </h2>
          <p class="text-xl text-zinc-400">
            Kelola chatbot, knowledge base, dan AI agent dalam satu tempat. <br />
            Deploy ke website atau mobile hanya dengan satu script.
          </p>
        </div>

        <div id="features" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div
              class="group relative bg-zinc-900/40 border border-white/5 p-8 rounded-3xl hover:bg-zinc-900/60 hover:border-lime-500/30 transition-all duration-300"
            >
              <div
                class="absolute top-0 right-0 w-32 h-32 bg-lime-600/5 rounded-full blur-2xl -mr-10 -mt-10 transition-all group-hover:bg-lime-600/10"
              />
              <div
                class="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center mb-6 text-lime-400 group-hover:scale-110 transition-transform"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
              </div>
              <h3 class="text-xl font-bold text-white mb-3">Knowledge Base Control</h3>
              <p class="text-zinc-400 leading-relaxed">
                Upload dokumen, URL, atau FAQ. AI menjawab berdasarkan data kamu sendiri tanpa perlu
                retrain model berulang kali.
              </p>
            </div>

            <div
              class="group relative bg-zinc-900/40 border border-white/5 p-8 rounded-3xl hover:bg-zinc-900/60 hover:border-lime-500/30 transition-all duration-300"
            >
              <div
                class="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center mb-6 text-lime-400 group-hover:scale-110 transition-transform"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <h3 class="text-xl font-bold text-white mb-3">Multi AI Agent (Flexible)</h3>
              <p class="text-zinc-400 leading-relaxed">
                Pilih dan ganti AI provider kapan saja. Gunakan OpenAI, Claude, Gemini, Groq, atau
                custom model sesuai budget.
              </p>
            </div>

            <div
              class="group relative bg-zinc-900/40 border border-white/5 p-8 rounded-3xl hover:bg-zinc-900/60 hover:border-lime-500/30 transition-all duration-300"
            >
              <div
                class="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center mb-6 text-lime-400 group-hover:scale-110 transition-transform"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
              </div>
              <h3 class="text-xl font-bold text-white mb-3">Auto Category Switching</h3>
              <p class="text-zinc-400 leading-relaxed">
                AI otomatis memahami topik pembicaraan dan pindah kategori (Sales -> Support) tanpa
                intervensi manual.
              </p>
            </div>

            <div
              class="group relative bg-zinc-900/40 border border-white/5 p-8 rounded-3xl hover:bg-zinc-900/60 hover:border-lime-500/30 transition-all duration-300"
            >
              <div class="flex flex-col md:flex-row items-start gap-8">
                <div
                  class="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center text-lime-400 shrink-0 group-hover:scale-110 transition-transform"
                >
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 class="text-xl font-bold text-white mb-3">Dashboard & Insight</h3>
                  <p class="text-zinc-400 leading-relaxed max-w-2xl">
                    Pantau semua percakapan dalam satu dashboard, lihat performa chatbot secara
                    real-time, dan optimasi berdasarkan data, bukan asumsi.
                  </p>
                </div>
              </div>
            </div>

            <div
              class="group relative bg-zinc-900/40 border border-white/5 p-8 rounded-3xl hover:bg-zinc-900/60 hover:border-lime-500/30 transition-all duration-300"
            >
              <div
                class="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center mb-6 text-lime-400 group-hover:scale-110 transition-transform"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <h3 class="text-xl font-bold text-white mb-3">Super Easy Integration</h3>
              <p class="text-zinc-400 leading-relaxed">
                Cukup tambahkan 1 script ke website kamu. Tidak perlu setup server tambahan. Bisa
                digunakan di web & mobile.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" class="py-20 border-y border-white/5 bg-zinc-900/20">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="text-center mb-16">
            <h2 class="text-3xl font-bold text-white mb-4">Setup dalam 3 Langkah</h2>
          </div>

          <div class="grid md:grid-cols-3 gap-8 relative">
            <div
              class="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-lime-600/50 via-lime-500/50 to-lime-600/50 border-t border-dashed border-zinc-700 -z-10"
            />

            <div class="relative bg-zinc-950 border border-white/10 p-8 rounded-2xl text-center">
              <div
                class="w-24 h-24 mx-auto bg-zinc-900 border-4 border-zinc-950 rounded-full flex items-center justify-center text-2xl font-bold text-lime-500 mb-6 shadow-[0_0_15px_rgba(101,163,13,0.3)]"
              >
                1
              </div>
              <h3 class="text-xl font-bold text-white mb-2">Buat Kategori & KB</h3>
              <p class="text-zinc-400 text-sm">
                Tambahkan topik dan data yang ingin dijadikan sumber jawaban.
              </p>
            </div>

            <div class="relative bg-zinc-950 border border-white/10 p-8 rounded-2xl text-center">
              <div
                class="w-24 h-24 mx-auto bg-zinc-900 border-4 border-zinc-950 rounded-full flex items-center justify-center text-2xl font-bold text-lime-500 mb-6 shadow-[0_0_15px_rgba(101,163,13,0.3)]"
              >
                2
              </div>
              <h3 class="text-xl font-bold text-white mb-2">Pilih AI Agent</h3>
              <p class="text-zinc-400 text-sm">
                Gunakan model AI sesuai kebutuhan bisnismu (GPT-4, Claude, dll).
              </p>
            </div>

            <div class="relative bg-zinc-950 border border-white/10 p-8 rounded-2xl text-center">
              <div
                class="w-24 h-24 mx-auto bg-zinc-900 border-4 border-zinc-950 rounded-full flex items-center justify-center text-2xl font-bold text-lime-500 mb-6 shadow-[0_0_15px_rgba(101,163,13,0.3)]"
              >
                3
              </div>
              <h3 class="text-xl font-bold text-white mb-2">Embed ke Website</h3>
              <p class="text-zinc-400 text-sm">
                Copy-paste script, dan chatbot kamu langsung aktif 24/7.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section class="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid md:grid-cols-2 gap-16">
          <div>
            <h2 class="text-3xl font-bold text-white mb-8">Cocok untuk Berbagai Kebutuhan</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                class="bg-zinc-900/50 p-4 rounded-lg border border-white/5 flex items-center gap-3"
              >
                <span class="text-lime-500">✓</span> Customer support automation
              </div>
              <div
                class="bg-zinc-900/50 p-4 rounded-lg border border-white/5 flex items-center gap-3"
              >
                <span class="text-lime-500">✓</span> FAQ automation
              </div>
              <div
                class="bg-zinc-900/50 p-4 rounded-lg border border-white/5 flex items-center gap-3"
              >
                <span class="text-lime-500">✓</span> Lead qualification
              </div>
              <div
                class="bg-zinc-900/50 p-4 rounded-lg border border-white/5 flex items-center gap-3"
              >
                <span class="text-lime-500">✓</span> Internal knowledge assistant
              </div>
              <div
                class="bg-zinc-900/50 p-4 rounded-lg border border-white/5 flex items-center gap-3 col-span-1 sm:col-span-2"
              >
                <span class="text-lime-500">✓</span> E-commerce support
              </div>
            </div>
          </div>

          <div
            class="bg-gradient-to-br from-zinc-900 to-zinc-950 p-8 rounded-3xl border border-white/5 relative overflow-hidden"
          >
            <div
              class="absolute -right-10 -top-10 w-40 h-40 bg-lime-600/10 blur-3xl rounded-full"
            />

            <h2 class="text-3xl font-bold text-white mb-6">Kenapa Pakai Platform Ini?</h2>
            <ul class="space-y-5">
              <li class="flex gap-4">
                <div
                  class="w-8 h-8 rounded-full bg-lime-500/10 flex items-center justify-center shrink-0 text-lime-500 font-bold"
                >
                  1
                </div>
                <div>
                  <h4 class="text-white font-semibold">Respon lebih cepat (24/7)</h4>
                  <p class="text-sm text-zinc-400">
                    Tidak ada jam buka-tutup, customer selalu dilayani.
                  </p>
                </div>
              </li>
              <li class="flex gap-4">
                <div
                  class="w-8 h-8 rounded-full bg-lime-500/10 flex items-center justify-center shrink-0 text-lime-500 font-bold"
                >
                  2
                </div>
                <div>
                  <h4 class="text-white font-semibold">Mengurangi beban tim support</h4>
                  <p class="text-sm text-zinc-400">
                    AI handle pertanyaan repetitif, tim fokus kasus kompleks.
                  </p>
                </div>
              </li>
              <li class="flex gap-4">
                <div
                  class="w-8 h-8 rounded-full bg-lime-500/10 flex items-center justify-center shrink-0 text-lime-500 font-bold"
                >
                  3
                </div>
                <div>
                  <h4 class="text-white font-semibold">Jawaban Konsisten</h4>
                  <p class="text-sm text-zinc-400">
                    Satu sumber kebenaran dari knowledge base Anda.
                  </p>
                </div>
              </li>
              <li class="flex gap-4">
                <div
                  class="w-8 h-8 rounded-full bg-lime-500/10 flex items-center justify-center shrink-0 text-lime-500 font-bold"
                >
                  4
                </div>
                <div>
                  <h4 class="text-white font-semibold">Bisa scale tanpa nambah tim</h4>
                  <p class="text-sm text-zinc-400">
                    Biaya operasional tetap flat meski traffic naik 10x.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section class="py-20 border-t border-white/5 bg-zinc-900/20">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 class="text-zinc-400 uppercase tracking-widest text-xs font-bold mb-10">
            Dipercaya oleh bisnis modern
          </h3>
          <div
            class="flex flex-wrap justify-center gap-8 md:gap-16 opacity-50 grayscale hover:grayscale-0 transition-all duration-500"
          >
            <div class="h-8 w-32 bg-zinc-700 rounded" />
            <div class="h-8 w-32 bg-zinc-700 rounded" />
            <div class="h-8 w-32 bg-zinc-700 rounded" />
            <div class="h-8 w-32 bg-zinc-700 rounded" />
          </div>

          <div class="mt-16 grid md:grid-cols-2 gap-6 text-left">
            <div class="bg-zinc-950 p-6 rounded-xl border border-white/5">
              <div class="text-lime-500 text-4xl font-serif">"</div>
              <p class="text-zinc-300 italic mb-4">
                Support kami jadi jauh lebih cepat dan efisien. Pertanyaan dasar langsung dihandle
                AI.
              </p>
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 bg-zinc-700 rounded-full" />
                <div class="text-sm">
                  <div class="font-bold text-white">Budi Santoso</div>
                  <div class="text-zinc-500">CTO, TechStartup</div>
                </div>
              </div>
            </div>
            <div class="bg-zinc-950 p-6 rounded-xl border border-white/5">
              <div class="text-lime-500 text-4xl font-serif">"</div>
              <p class="text-zinc-300 italic mb-4">
                Integrasi paling gampang dibanding tools lain. Cuma copy paste script dan jalan.
              </p>
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 bg-zinc-700 rounded-full" />
                <div class="text-sm">
                  <div class="font-bold text-white">Siti Aminah</div>
                  <div class="text-zinc-500">Founder, E-Commerce</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="py-12 border-y border-white/5">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-wrap justify-center gap-8 md:gap-16 text-sm text-zinc-500">
            <div class="flex items-center gap-2">
              <svg
                class="w-5 h-5 text-lime-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
              Data Terenkripsi
            </div>
            <div class="flex items-center gap-2">
              <svg
                class="w-5 h-5 text-lime-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              High Availability
            </div>
            <div class="flex items-center gap-2">
              <svg
                class="w-5 h-5 text-lime-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
              Multi-tenant System
            </div>
            <div class="flex items-center gap-2">
              <svg
                class="w-5 h-5 text-lime-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
                />
              </svg>
              No Credential on Frontend
            </div>
          </div>
        </div>
      </section>

      <section id="faq" class="py-20 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 class="text-3xl font-bold text-center text-white mb-12">Pertanyaan Umum</h2>
        <div class="space-y-4">
          <div
            v-for="(faq, index) in faqs"
            :key="index"
            class="bg-zinc-900 border border-white/5 rounded-xl overflow-hidden transition-all duration-300"
            :class="{ 'ring-1 ring-lime-500/50': activeFaq === index }"
          >
            <button
              class="w-full px-6 py-4 flex items-center justify-between text-left focus:outline-none"
              @click="toggleFaq(index)"
            >
              <span
                class="font-medium text-white"
                :class="{ 'text-lime-400': activeFaq === index }"
                >{{ faq.question }}</span
              >
              <svg
                class="w-5 h-5 text-zinc-500 transition-transform duration-300"
                :class="{ 'rotate-180 text-lime-400': activeFaq === index }"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
            <div
              class="px-6 overflow-hidden transition-all duration-300 ease-in-out"
              :style="
                activeFaq === index
                  ? 'max-height: 200px; opacity: 1;'
                  : 'max-height: 0; opacity: 0;'
              "
            >
              <p class="pb-4 text-zinc-400 text-sm">
                {{ faq.answer }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section class="py-24 relative overflow-hidden">
        <div class="absolute inset-0 bg-lime-600/5" />
        <div
          class="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent"
        />

        <div class="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <h2 class="text-4xl md:text-5xl font-bold mb-6">Siap Upgrade Customer Support Kamu?</h2>
          <p class="text-xl text-zinc-300 mb-10">
            Mulai gunakan chatbot AI yang fleksibel, scalable, dan mudah diintegrasikan.
          </p>

          <div class="flex flex-col sm:flex-row justify-center gap-4">
            <button
              class="px-8 py-4 bg-lime-600 hover:bg-lime-500 text-zinc-950 font-bold rounded-xl text-lg transition-transform hover:-translate-y-1 shadow-[0_0_25px_rgba(101,163,13,0.5)]"
            >
              Mulai Gratis Sekarang
            </button>
            <button
              class="px-8 py-4 bg-transparent hover:bg-zinc-800 border border-zinc-600 text-white font-semibold rounded-xl text-lg transition-all"
            >
              Coba Demo
            </button>
          </div>
          <p class="mt-6 text-sm text-zinc-500">Tidak diperlukan kartu kredit.</p>
        </div>
      </section>
    </main>

    <footer class="border-t border-white/5 bg-zinc-950 pt-16 pb-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div class="col-span-2 md:col-span-1">
            <div class="flex items-center gap-2 mb-4">
              <div
                class="w-6 h-6 bg-lime-600 rounded-md flex items-center justify-center text-zinc-950 font-bold text-xs"
              >
                C
              </div>
              <span class="font-bold text-lg">Chatingan</span>
            </div>
            <p class="text-sm text-zinc-500">Customer support platform masa depan.</p>
          </div>
          <div>
            <h4 class="font-bold text-white mb-4">Product</h4>
            <ul class="space-y-2 text-sm text-zinc-500">
              <li>
                <a href="#" class="hover:text-lime-400">Features</a>
              </li>
              <li>
                <a href="#" class="hover:text-lime-400">Pricing</a>
              </li>
              <li>
                <a href="#" class="hover:text-lime-400">Documentation</a>
              </li>
            </ul>
          </div>
          <div>
            <h4 class="font-bold text-white mb-4">Company</h4>
            <ul class="space-y-2 text-sm text-zinc-500">
              <li>
                <a href="#" class="hover:text-lime-400">About</a>
              </li>
              <li>
                <a href="#" class="hover:text-lime-400">Blog</a>
              </li>
              <li>
                <a href="#" class="hover:text-lime-400">Contact</a>
              </li>
            </ul>
          </div>
          <div>
            <h4 class="font-bold text-white mb-4">Legal</h4>
            <ul class="space-y-2 text-sm text-zinc-500">
              <li>
                <a href="#" class="hover:text-lime-400">Privacy Policy</a>
              </li>
              <li>
                <a href="#" class="hover:text-lime-400">Terms of Service</a>
              </li>
            </ul>
          </div>
        </div>
        <div
          class="border-t border-white/5 pt-8 flex flex-col md:flex-row justify-between items-center gap-4"
        >
          <p class="text-sm text-zinc-600">© 2026 ChatBot Platform. All rights reserved.</p>
          <div class="flex gap-4">
            <a href="#" class="text-zinc-600 hover:text-white"
              ><svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path
                  d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"
                /></svg
            ></a>
            <a href="#" class="text-zinc-600 hover:text-white"
              ><svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path
                  d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"
                /></svg
            ></a>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<style scoped></style>
