<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue';
  import type { LogEntryModel } from '@/models/Log';
  import { useThemeToken, useCursorPagination } from '@/utils/hooks';

  const props = defineProps<{
    logEntries: LogEntryModel[];
    isLoading: boolean;
    isFetchingMore: boolean;
    cursor: string | null;
    loadMore: () => Promise<void>;
  }>();

  const token = useThemeToken();
  const scrollRef = ref<HTMLElement | null>(null);

  const { fillContainer } = useCursorPagination({
    containerRef: scrollRef,
    cursor: computed(() => props.cursor),
    isLoading: computed(() => props.isLoading),
    isFetchingMore: computed(() => props.isFetchingMore),
    loadMore: () => props.loadMore(),
    distance: 100,
  });

  watch(
    () => props.isLoading,
    (loading) => {
      if (!loading) fillContainer();
    },
  );

  onMounted(() => {
    fillContainer();
  });
</script>
<template>
  <div ref="scrollRef" class="log-card">
    <div v-if="isLoading" class="center-state">
      <a-spin />
    </div>
    <template v-else-if="logEntries.length > 0">
      <LogTimeline :log-entries="logEntries" />
      <div v-if="isFetchingMore" class="load-more-spinner">
        <a-spin size="small" />
      </div>
    </template>
    <div v-else class="center-state">
      <a-empty description="No results found" />
    </div>
  </div>
</template>

<style scoped>
  .log-card {
    background-color: v-bind('token.colorBgElevated');
    border-radius: 15px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    padding: 1.5em;
    overflow-y: auto;
    word-break: break-word;
  }

  .center-state {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 200px;
    height: 100%;
  }

  .load-more-spinner {
    display: flex;
    justify-content: center;
    padding: 12px 0;
  }
</style>
