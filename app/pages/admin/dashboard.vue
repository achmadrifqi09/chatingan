<template>
  <div class="p-4 md:p-8 space-y-6">
    <div
      v-if="pending"
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
    >
      <div
        v-for="i in 4"
        :key="i"
        class="p-6 bg-zinc-900 border border-zinc-800 rounded-2xl animate-pulse"
      >
        <div class="h-4 w-24 bg-zinc-800 rounded mb-4" />
        <div class="h-8 w-16 bg-zinc-800 rounded" />
      </div>
    </div>

    <div
      v-else
      class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
    >
      <div
        v-for="stat in statsWithIcons"
        :key="stat.label"
        class="p-6 bg-zinc-900 border border-zinc-800 rounded-2xl space-y-4 hover:border-lime-500/50 transition-all shadow-sm group"
      >
        <div class="flex justify-between items-start">
          <p class="text-sm text-zinc-400 font-medium">
            {{ translateStat(stat.label) }}
          </p>
          <div
            class="p-2 bg-zinc-950 rounded-lg text-zinc-500 group-hover:text-lime-400 transition-colors border border-zinc-800"
          >
            <component
              :is="stat.icon"
              :size="20"
            />
          </div>
        </div>
        <p class="text-3xl font-bold text-white tracking-tight">
          {{ stat.value }}
        </p>
      </div>
    </div>

    <div
      class="p-8 bg-zinc-900 border border-zinc-800 rounded-3xl h-96 flex flex-col items-center justify-center space-y-6 shadow-inner relative overflow-hidden"
    >
      <div
        class="absolute inset-0 bg-gradient-to-b from-lime-500/5 to-transparent pointer-events-none"
      />
      <div
        class="w-20 h-20 rounded-3xl bg-lime-500/10 flex items-center justify-center text-lime-400 shadow-lg shadow-lime-500/5 border border-lime-500/20 z-10"
      >
        <TrendingUp :size="40" />
      </div>
      <div class="text-center z-10 max-w-sm">
        <h4 class="text-xl font-bold text-white mb-2">
          Wawasan Aktivitas
        </h4>
        <p class="text-zinc-500 text-sm leading-relaxed">
          Sistem kami sedang memproses analitik mendalam. Grafik waktu nyata dan data konversi akan
          muncul di sini segera.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Users, MessageSquare, Bot, Layers, TrendingUp } from '@lucide/vue';

definePageMeta({
  layout: 'admin',
});

const { data: stats, pending } = await useFetch('/api/dashboard/stats');

const iconMap = {
  'Total Users': Users,
  Conversations: MessageSquare,
  'Active Agents': Bot,
  Categories: Layers,
};

const translateStat = label => {
  const translations = {
    'Total Users': 'Total Pengguna',
    Conversations: 'Percakapan',
    'Active Agents': 'Agen Aktif',
    Categories: 'Kategori',
  };
  return translations[label] || label;
};

const statsWithIcons = computed(() => {
  if (!stats.value) return [];
  return stats.value.map(s => ({
    ...s,
    icon: iconMap[s.label] || Layers,
  }));
});
</script>
