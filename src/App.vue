<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import Reader from "./components/Reader.vue";
import Sidebar from "./components/Sidebar.vue";
import { useFeedStore } from "./stores/feed";

const isSidebarVisible = ref(true);
const feedStore = useFeedStore();
const articles = computed(() => feedStore.articles);

function toggleSidebar() {
  isSidebarVisible.value = !isSidebarVisible.value;
}

onMounted(() => {
  void feedStore.fetchFeedList();
});
</script>

<template>
  <main class="relative h-screen w-screen overflow-hidden bg-[#0d0d0d] text-[#e0e0e0] select-none">
    <div
      data-tauri-drag-region
      class="pointer-events-none absolute top-0 left-0 z-40 h-8 w-full"
    ></div>

    <div class="flex h-full w-full">
      <Sidebar
        :is-visible="isSidebarVisible"
        :articles="articles"
        :active-article-id="feedStore.currentArticle?.id ?? null"
      />
      <Reader :is-sidebar-visible="isSidebarVisible" @toggle="toggleSidebar" />
    </div>
  </main>
</template>
