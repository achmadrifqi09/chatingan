<template>
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="dialog.show"
      class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <div
        class="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300"
      >
        <div class="p-6 text-center space-y-4">
          <div
            v-if="dialog.type === 'confirm'"
            class="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500 mx-auto border border-amber-500/20"
          >
            <AlertCircle :size="32" />
          </div>
          <div
            v-else
            class="w-16 h-16 bg-lime-500/10 rounded-2xl flex items-center justify-center text-lime-400 mx-auto border border-lime-500/20"
          >
            <Info :size="32" />
          </div>

          <div class="space-y-1">
            <h3 class="text-xl font-bold text-white">
              {{ dialog.title }}
            </h3>
            <p class="text-zinc-400 text-sm leading-relaxed">
              {{ dialog.message }}
            </p>
          </div>
        </div>

        <div
          class="p-4 bg-zinc-950/50 border-t border-zinc-800 flex flex-col sm:flex-row-reverse gap-2"
        >
          <button
            class="flex-1 px-4 py-2.5 bg-lime-600 hover:bg-lime-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-lime-600/20 active:scale-95"
            @click="closeDialog(true)"
          >
            {{ dialog.confirmText }}
          </button>
          <button
            v-if="dialog.type === 'confirm'"
            class="flex-1 px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl font-bold transition-all active:scale-95"
            @click="closeDialog(false)"
          >
            {{ dialog.cancelText }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { AlertCircle, Info } from '@lucide/vue';
const { dialog, closeDialog } = useUi();
</script>
