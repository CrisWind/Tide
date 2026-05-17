<script setup lang="ts">
import { translateText, useFeedStore } from "../stores/feed";

defineProps<{
  isSidebarVisible: boolean;
}>();

const emit = defineEmits<{
  toggle: [];
}>();

const store = useFeedStore();

async function handleContentClick(event: MouseEvent) {
  const target = event.target;

  if (!(target instanceof HTMLElement) || target.tagName.toLowerCase() !== "p") {
    return;
  }

  const existingTranslation = target.nextElementSibling;

  if (existingTranslation?.classList.contains("tide-translation")) {
    existingTranslation.remove();
    return;
  }

  const text = target.innerText.trim();

  if (!text) {
    return;
  }

  const translationBlock = document.createElement("p");
  translationBlock.className =
    "tide-translation text-sm text-gray-500 italic mt-2 mb-4 pl-3 border-l-2 border-gray-700";
  translationBlock.textContent = "Translating...";
  target.insertAdjacentElement("afterend", translationBlock);

  try {
    const translatedText = await translateText(text);

    translationBlock.textContent = translatedText || "Translation failed.";

    if (translatedText && !translatedText.includes("API 限流")) {
      translationBlock.classList.remove("italic", "text-gray-500");
      translationBlock.classList.add("text-gray-400");
    }
  } catch {
    translationBlock.textContent = "Translation failed.";
    translationBlock.classList.remove("italic", "text-gray-500");
    translationBlock.classList.add("text-gray-400");
  }
}
</script>

<template>
  <section class="flex min-w-0 flex-1 flex-col bg-[#0d0d0d]">
    <header class="relative z-10 flex items-center px-6 pt-6 pb-4">
      <button
        type="button"
        class="z-50 font-mono text-xs text-[#555555] transition-colors duration-200 hover:text-[#e0e0e0] pointer-events-auto"
        @click="emit('toggle')"
      >
        {{ isSidebarVisible ? "[ <- ]" : "[ -> ]" }}
      </button>
    </header>

    <div class="flex-1 overflow-y-auto px-8 pb-16 pt-8 sm:px-12 lg:px-20">
      <article v-if="store.currentArticle" class="mx-auto flex max-w-2xl flex-col gap-10">
        <header class="space-y-4">
          <p class="text-[10px] font-mono uppercase tracking-[0.28em] text-[#555555]">
            {{ store.currentArticle.timestamp }}
          </p>
          <h1 class="text-3xl font-light leading-tight tracking-[0.03em] text-[#f1f1f1]">
            {{ store.currentArticle.title }}
          </h1>
        </header>

        <div
          v-html="store.currentArticle.content"
          @click="handleContentClick"
          class="text-sm leading-loose text-[#b3b3b3] [&_a]:text-[#d7d0b8] [&_a]:underline [&_blockquote]:border-l [&_blockquote]:border-[#2e2e2e] [&_blockquote]:pl-4 [&_code]:rounded [&_code]:bg-white/[0.04] [&_code]:px-1.5 [&_code]:py-0.5 [&_h1]:text-2xl [&_h1]:font-light [&_h1]:text-[#f1f1f1] [&_h2]:text-xl [&_h2]:font-light [&_h2]:text-[#f1f1f1] [&_h3]:text-lg [&_h3]:font-light [&_h3]:text-[#f1f1f1] [&_img]:rounded-2xl [&_img]:opacity-95 [&_li]:ml-5 [&_li]:list-disc [&_ol]:space-y-3 [&_p]:my-5 [&_pre]:overflow-x-auto [&_pre]:rounded-2xl [&_pre]:bg-black/30 [&_pre]:p-4 [&_strong]:text-[#ededed] [&_ul]:space-y-3"
        ></div>
        <a
          v-if="store.currentArticle.link"
          :href="store.currentArticle.link"
          target="_blank"
          rel="noreferrer"
          class="mt-12 inline-block text-gray-500 transition-colors hover:text-white"
        >
          [ ↗ Read Original Article ]
        </a>
      </article>
      <div
        v-else
        class="flex h-full min-h-96 flex-col items-center justify-center text-center text-sm font-light tracking-wide text-gray-600"
      >
        <p>The stream is quiet.</p>
        <p class="mt-2">Time to build.</p>
      </div>
    </div>
  </section>
</template>
