<script lang="ts" setup>
  import { inject } from 'vue';
  import { storeToRefs } from 'pinia';
  import { localLogStoreSymbol } from '@/store/injectionSymbols';
  import PaginatedLogCard from '@/components/LogsDisplay/LogCard/PaginatedLogCard.vue';
  const localLogStore = inject(localLogStoreSymbol)!;
  const { getLocalLog, getIsLoadingLocalLog, getIsFetchingMore, getCursor } =
    storeToRefs(localLogStore);
</script>

<template>
  <div v-if="getIsLoadingLocalLog || getLocalLog.length > 0" class="local-log">
    <PaginatedLogCard
      class="local-card"
      :log-entries="getLocalLog"
      :is-loading="getIsLoadingLocalLog"
      :is-fetching-more="getIsFetchingMore"
      :cursor="getCursor"
      :load-more="() => localLogStore.fetchAll(false)"
    />
  </div>
</template>

<style scoped>
  .local-log {
    margin: 2em 5em;
    z-index: 1;
  }

  .local-card {
    max-height: 70vh;
    margin-bottom: 60px;
  }
</style>
