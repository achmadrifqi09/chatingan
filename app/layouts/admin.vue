<template>
  <div
    class="h-screen overflow-hidden bg-zinc-950 text-white flex flex-col md:flex-row transition-colors duration-300"
  >
    <div
      class="md:hidden flex items-center justify-between p-4 bg-zinc-900 border-b border-zinc-800"
    >
      <h1
        class="text-xl flex gap-1 items-center font-bold bg-gradient-to-r from-lime-400 to-emerald-500 bg-clip-text text-transparent"
      >
        <MessagesSquare
          :size="24"
          color="white"
        />
        Chatingan
      </h1>
      <button
        class="p-2 text-zinc-400"
        @click="mobileMenuOpen = !mobileMenuOpen"
      >
        <Menu
          v-if="!mobileMenuOpen"
          :size="24"
        />
        <X
          v-else
          :size="24"
        />
      </button>
    </div>

    <aside
      class="w-full md:w-64 border-r border-zinc-800 bg-zinc-900/50 backdrop-blur-xl flex flex-col transition-all duration-300 overflow-hidden"
      :class="[mobileMenuOpen ? 'h-auto' : 'h-0 md:h-screen']"
    >
      <div class="p-6 hidden md:block">
        <h1
          class="text-xl flex gap-1 items-center font-bold bg-gradient-to-r from-lime-400 to-emerald-500 bg-clip-text text-transparent"
        >
          <MessagesSquare
            :size="24"
            color="white"
          />
          Chatingan
        </h1>
      </div>

      <nav class="flex-1 px-4 space-y-1 py-4 md:py-0">
        <NuxtLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="flex items-center space-x-3 px-4 py-3 rounded-lg transition-all group"
          :class="[
            route.path.startsWith(item.path)
              ? 'bg-lime-600 text-white shadow-lg shadow-lime-500/20'
              : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200',
          ]"
          @click="mobileMenuOpen = false"
        >
          <component
            :is="item.icon"
            :size="18"
            :stroke-width="2.5"
            :class="[
              route.path.startsWith(item.path)
                ? 'text-white'
                : 'text-zinc-500 group-hover:text-lime-400',
            ]"
          />
          <span class="font-medium">{{ item.label }}</span>
        </NuxtLink>
      </nav>

      <div class="p-4 border-t border-zinc-800">
        <button
          class="w-full flex items-center space-x-3 px-4 py-3 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 rounded-lg transition-all group"
          @click="handleLogout"
        >
          <LogOut
            :size="18"
            class="text-zinc-500 group-hover:text-red-400"
          />
          <span>Keluar</span>
        </button>
      </div>
    </aside>

    <main class="flex-1 flex flex-col min-h-0 overflow-hidden">
      <header
        class="h-16 border-b border-zinc-800 hidden md:flex items-center justify-between px-8 bg-zinc-900/30 backdrop-blur-md shrink-0"
      >
        <h2 class="text-lg font-medium text-zinc-200">
          {{ currentLabel }}
        </h2>
        <div class="flex items-center space-x-4">
          <div class="text-right">
            <p class="text-sm font-bold text-white leading-none">
              {{ user?.name }}
            </p>
          </div>
          <div
            class="w-10 h-10 rounded-xl bg-lime-500/10 border border-lime-500/20 flex items-center justify-center text-lime-400 font-bold shadow-inner"
          >
            {{ user?.name?.[0]?.toUpperCase() }}
          </div>
        </div>
      </header>

      <div class="flex-1 overflow-y-auto overflow-x-hidden min-h-0">
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup>
import {
  LayoutDashboard,
  FolderTree,
  Bot,
  BookOpen,
  Settings,
  LogOut,
  Menu,
  X,
  MessagesSquare,
} from '@lucide/vue';

const route = useRoute();
const mobileMenuOpen = ref(false);

const navItems = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Kategori', path: '/admin/categories', icon: FolderTree },
  { label: 'Agen AI', path: '/admin/agents', icon: Bot },
  { label: 'Basis Pengetahuan', path: '/admin/knowledge-base', icon: BookOpen },
  { label: 'Pengaturan', path: '/admin/settings', icon: Settings },
];

const currentLabel = computed(() => {
  return navItems.find(item => route.path.startsWith(item.path))?.label || 'Admin';
});

const { data: authData } = await useFetch('/api/auth/me');
const user = computed(() => authData.value?.user);

const handleLogout = async () => {
  try {
    await $fetch('/api/auth/logout', { method: 'POST' });
    navigateTo('/admin/login');
  } catch (err) {
    console.error('Logout failed', err);
  }
};
</script>
