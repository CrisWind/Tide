<script setup lang="ts">
import { useFeedStore } from "../stores/feed";
import type { Article } from "../stores/feed";

defineProps<{
  isVisible: boolean;
  articles: Article[];
  activeArticleId: number | null;
}>();

const store = useFeedStore();
</script>

<template>
  <aside
    :class="
      isVisible
        ? 'w-[30%] min-w-[280px] max-w-[360px] translate-x-0 opacity-100'
        : 'w-0 min-w-0 max-w-0 -translate-x-full opacity-0 pointer-events-none'
    "
    class="flex h-full shrink-0 flex-col overflow-hidden border-r border-[#1f1f1f] bg-[#121212] transition-all duration-300 ease-in-out"
  >
    <header class="flex items-center px-6 pt-12 pb-6">
      <p class="text-xs font-light uppercase tracking-[0.3em] text-[#666666]">
        Tide Stream {{ store.isLoading ? "..." : "[" + store.feedUrls.length + "]" }}
      </p>
      <button
        type="button"
        class="ml-auto text-xs text-gray-600 transition-colors hover:text-white"
        @click="store.clearStream()"
      >
        [ 归零 ]
      </button>
    </header>

    <div
      v-if="store.articles.length === 0 && !store.isLoading"
      class="flex h-64 flex-col items-center justify-center text-sm font-light tracking-wide text-gray-600"
    >
      <p>The stream is quiet.</p>
      <p class="mt-2">Time to build.</p>
    </div>

    <div v-else class="flex-1 overflow-y-auto px-3 pb-6">
      <button
        v-for="article in articles"
        :key="article.id"
        type="button"
        :class="{ 'opacity-40 grayscale': store.readIds.includes(String(article.id)) }"
        @click="store.selectArticle(article.id)"
        class="group flex w-full items-start gap-3 rounded-2xl px-3 py-4 text-left transition-colors duration-200 hover:bg-white/[0.03]"
      >
        <span
          :class="
            article.id === activeArticleId
              ? 'bg-[#d4d4d4]'
              : 'bg-[#555555] group-hover:bg-[#8a8a8a]'
          "
          class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-200"
        ></span>
        <span class="min-w-0 flex-1">
          <span
            :class="
              article.id === activeArticleId ? 'text-[#f1f1f1]' : 'text-[#d4d4d4]'
            "
            class="line-clamp-2 block text-sm font-light leading-6 tracking-[0.02em]"
          >
            {{ article.title }}
          </span>
          <p
            v-if="article.titleZh && article.titleZh.trim()"
            class="mt-1.5 line-clamp-2 text-xs font-light tracking-wide text-gray-500"
          >
            {{ article.titleZh }}
          </p>
          <span class="mt-2 block text-[10px] font-mono tracking-[0.18em] text-[#555555]">
            {{ article.timestamp }}
          </span>
          <span class="mt-2 line-clamp-3 block text-xs font-light leading-5 text-[#7b7b7b]">
            {{ article.excerpt }}
          </span>
        </span>
      </button>
    </div>
  </aside>
</template>
