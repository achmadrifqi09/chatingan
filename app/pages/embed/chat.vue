<template>
  <div
    class="h-screen w-full flex flex-col bg-zinc-950 text-white font-sans overflow-hidden border border-zinc-800/50 rounded-2xl shadow-2xl"
    :style="{ '--p-color': tenant?.settings?.primaryColor || '#84cc16' }"
  >
    <header
      class="p-4 bg-zinc-900/80 backdrop-blur-md border-b border-zinc-800 flex items-center justify-between shadow-lg z-20 shrink-0"
    >
      <div class="flex items-center space-x-3">
        <div
          class="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg border"
          :style="{ 
            backgroundColor: 'var(--p-color)',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            borderColor: 'rgba(255,255,255,0.1)'
          }"
        >
          <Bot :size="24" />
        </div>
        <div>
          <h4 class="font-bold text-sm leading-none text-white">
            {{ tenant?.settings?.botName || 'Asisten' }}
          </h4>
          <p class="text-[10px] text-zinc-400 mt-1.5 flex items-center">
            <span
              class="w-1.5 h-1.5 rounded-full mr-1.5"
              :class="isStreaming ? 'animate-pulse' : ''"
              :style="{ backgroundColor: 'var(--p-color)', boxShadow: '0 0 8px var(--p-color)' }"
            />
            {{ isStreaming ? 'Mengetik...' : 'Online' }}
          </p>
        </div>
      </div>
      <button
        class="p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg transition-all"
        title="Mulai Ulang Percakapan"
        @click="resetConversation"
      >
        <RotateCcw :size="16" />
      </button>
    </header>

    <div
      ref="scrollBox"
      class="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-zinc-900/20 to-transparent"
    >
      <div
        v-if="!conversationId"
        class="space-y-6 py-6 animate-in fade-in slide-in-from-bottom-4 duration-500"
      >
        <div class="text-center space-y-3">
          <div 
            class="w-16 h-16 rounded-3xl flex items-center justify-center mx-auto border shadow-inner"
            :style="{ 
              backgroundColor: 'color-mix(in srgb, var(--p-color) 10%, transparent)',
              color: 'var(--p-color)',
              borderColor: 'color-mix(in srgb, var(--p-color) 20%, transparent)'
            }"
          >
            <Sparkles :size="32" />
          </div>
          <h3 class="text-xl font-bold text-white">
            Halo! 👋
          </h3>
          <p class="text-sm text-zinc-400 px-8">
            {{
              tenant?.settings?.welcomeMessage ||
                'Pilih topik untuk mulai mengobrol dengan asisten AI kami.'
            }}
          </p>
        </div>
        <div class="grid grid-cols-1 gap-3 px-2">
          <button
            v-for="cat in categories"
            :key="cat.id"
            class="flex items-start p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl hover:bg-zinc-800 transition-all text-left group shadow-sm"
            :style="{ '--hover-border': 'var(--p-color)' }"
            @click="startChat(cat.id)"
            @mouseenter="$el.style.borderColor = 'var(--p-color)'"
            @mouseleave="$el.style.borderColor = 'rgb(39 39 42)'"
          >
            <div
              class="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center mr-4 group-hover:scale-110 transition-all shadow-inner"
              :style="{ '--group-hover-text': 'var(--p-color)' }"
            >
              <FolderTree
                :size="20"
                class="group-hover:text-[var(--p-color)]"
              />
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-bold text-sm text-white group-hover:text-[var(--p-color)] transition-colors">
                {{ cat.name }}
              </p>
              <p class="text-xs text-zinc-500 mt-1 line-clamp-2 leading-relaxed">
                {{ cat.description || 'Ajukan pertanyaan tentang ' + cat.name }}
              </p>
            </div>
            <ChevronRight
              :size="16"
              class="mt-1 text-zinc-700 group-hover:text-[var(--p-color)] transition-colors"
            />
          </button>
        </div>
      </div>

      <template v-else>
        <div
          v-for="msg in messages"
          :key="msg.id"
          class="flex flex-col"
          :class="[msg.role === 'user' ? 'items-end' : 'items-start']"
        >
          <div
            class="max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed"
            :class="[
              msg.role === 'user'
                ? 'text-white rounded-tr-none shadow-lg'
                : 'bg-zinc-900 text-zinc-200 border border-zinc-800 rounded-tl-none shadow-sm',
            ]"
            :style="msg.role === 'user' ? { backgroundColor: 'var(--p-color)' } : {}"
          >
            {{ msg.content }}
          </div>
          <span class="text-[9px] font-bold text-zinc-600 mt-1.5 px-1 uppercase tracking-tighter">
            {{ msg.role === 'user' ? 'Anda' : tenant?.settings?.botName || 'AI' }} •
            {{
              new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }}
          </span>
        </div>

        <div
          v-if="isStreaming"
          class="flex flex-col items-start"
        >
          <div
            class="max-w-[85%] p-3.5 bg-zinc-900 text-zinc-200 border border-zinc-800 rounded-2xl rounded-tl-none text-sm shadow-sm"
          >
            {{ currentResponse }}
            <span
              class="inline-block w-1.5 h-4 ml-1 animate-pulse vertical-middle rounded-full"
              :style="{ backgroundColor: 'var(--p-color)' }"
            />
          </div>
        </div>
      </template>
    </div>

    <div
      v-if="conversationId"
      class="p-4 bg-zinc-900/50 border-t border-zinc-800 backdrop-blur-md shrink-0"
    >
      <form
        class="relative"
        @submit.prevent="sendMessage"
      >
        <input
          v-model="userInput"
          type="text"
          placeholder="Tanya apa saja..."
          class="w-full bg-zinc-950 border border-zinc-800 rounded-2xl py-3.5 pl-5 pr-14 text-sm text-white focus:outline-none focus:ring-2 transition-all placeholder-zinc-600 shadow-inner"
          :style="{ '--tw-ring-color': 'color-mix(in srgb, var(--p-color) 30%, transparent)' }"
          :disabled="isStreaming"
          @focus="$el.style.borderColor = 'var(--p-color)'"
          @blur="$el.style.borderColor = 'rgb(39 39 42)'"
        >
        <button
          type="submit"
          class="absolute right-2 top-2 w-10 h-10 rounded-xl flex items-center justify-center text-white disabled:opacity-30 transition-all active:scale-95 shadow-lg"
          :style="{ backgroundColor: 'var(--p-color)' }"
          :disabled="!userInput.trim() || isStreaming"
        >
          <Send :size="20" />
        </button>
      </form>
      <p class="text-[9px] text-center text-zinc-600 mt-3 uppercase tracking-widest font-bold">
        Didukung oleh {{ tenant?.name || 'Chatingan AI' }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { Bot, RotateCcw, Sparkles, FolderTree, ChevronRight, Send } from '@lucide/vue';

const route = useRoute();
const embedToken = route.query.token;

const tenant = ref(null);
const categories = ref([]);
const userInput = ref('');
const isStreaming = ref(false);
const currentResponse = ref('');
const scrollBox = ref(null);
const messages = ref([]);

const conversationId = useCookie('chat_conv_id', { maxAge: 60 * 60 * 24 * 7 }); // 7 days
const sessionToken = useCookie('chat_sess_token', { maxAge: 60 * 60 * 24 * 7 });

const scrollToBottom = () => {
  nextTick(() => {
    if (scrollBox.value) {
      scrollBox.value.scrollTop = scrollBox.value.scrollHeight;
    }
  });
};

const fetchConfig = async () => {
  try {
    const data = await $fetch('/api/embed/init', { query: { token: embedToken } });
    tenant.value = data.tenant;
    categories.value = data.categories;

    if (conversationId.value && sessionToken.value) {
      const history = await $fetch('/api/chat/history', {
        query: {
          conversationId: conversationId.value,
          sessionToken: sessionToken.value,
        },
      });
      messages.value = history.messages;
      scrollToBottom();
    }
  } catch (err) {
    console.error('Failed to init widget', err);

    if (err.statusCode === 403) {
      resetConversation();
    }
  }
};

const startChat = async categoryId => {
  try {
    const data = await $fetch('/api/chat/start', {
      method: 'POST',
      body: { embedToken, categoryId },
    });
    conversationId.value = data.conversationId;
    sessionToken.value = data.sessionToken;
    messages.value = [
      {
        id: 'welcome',
        role: 'assistant',
        content: data.welcomeMessage,
        createdAt: new Date().toISOString(),
      },
    ];
    scrollToBottom();
  } catch (err) {
    console.error('Failed to start chat', err);
  }
};

const sendMessage = async () => {
  if (!userInput.value.trim() || isStreaming.value) return;

  const content = userInput.value;
  userInput.value = '';

  messages.value.push({
    id: Date.now().toString(),
    role: 'user',
    content,
    createdAt: new Date().toISOString(),
  });
  scrollToBottom();

  try {
    await $fetch('/api/chat/message', {
      method: 'POST',
      body: {
        sessionToken: sessionToken.value,
        conversationId: conversationId.value,
        content,
      },
    });

    isStreaming.value = true;
    currentResponse.value = '';

    const eventSource = new EventSource(
      `/api/chat/stream/${conversationId.value}?sessionToken=${sessionToken.value}`
    );

    eventSource.onmessage = event => {
      const data = JSON.parse(event.data);
      if (data.type === 'chunk') {
        currentResponse.value += data.content;
        scrollToBottom();
      } else if (data.type === 'done') {
        eventSource.close();
        messages.value.push({
          id: Date.now().toString(),
          role: 'assistant',
          content: currentResponse.value,
          createdAt: new Date().toISOString(),
        });
        isStreaming.value = false;
        currentResponse.value = '';
        scrollToBottom();
      } else if (data.type === 'error') {
        eventSource.close();
        isStreaming.value = false;



        alert('Kesalahan obrolan: ' + data.message);
      }
    };

    eventSource.onerror = err => {
      console.error('SSE Error', err);
      eventSource.close();
      isStreaming.value = false;
    };
  } catch (err) {
    console.error('Failed to send message', err);
    isStreaming.value = false;
  }
};

const resetConversation = () => {
  conversationId.value = null;
  sessionToken.value = null;
  messages.value = [];
};

onMounted(fetchConfig);
</script>

<style>
/* Custom scrollbar */
::-webkit-scrollbar {
  width: 5px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
}
::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.1);
}
</style>
