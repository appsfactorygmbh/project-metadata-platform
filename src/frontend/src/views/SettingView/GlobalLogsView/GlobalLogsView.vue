<script setup lang="ts">
  import { logsStoreSymbol } from '@/store/injectionSymbols';
  import { inject } from 'vue';
  import { storeToRefs } from 'pinia';
  import { watchDebounced } from '@vueuse/core';
  import { SearchOutlined } from '@ant-design/icons-vue';

  const logsStore = inject(logsStoreSymbol)!;
  const {
    getGlobalLogs,
    getIsLoadingGlobalLogs,
    getIsFetchingMore,
    getCursor,
    getSearchQuery,
    getStartDate,
    getEndDate,
  } = storeToRefs(logsStore);

  const searchQuery = computed({
    get: () => getSearchQuery.value,
    set: (val: string) => logsStore.setSearchQuery(val),
  });

  watchDebounced(
    searchQuery,
    async () => {
      await logsStore.fetchAll(true);
    },
    { debounce: 300 },
  );

  const onDateRangeChange = async (startDate?: Date, endDate?: Date) => {
    logsStore.setDateRange(startDate, endDate);
    await logsStore.fetchAll(true);
  };

  onMounted(async () => {
    await logsStore.fetchAll(true);
  });
</script>

<template>
  <div class="container">
    <a-space class="filters" direction="horizontal" :size="12">
      <a-input
        v-model:value="searchQuery"
        placeholder="Search global logs"
        class="input"
        allow-clear
      >
        <template #prefix><SearchOutlined /></template>
      </a-input>
      <LogTimeFilter
        :start-date="getStartDate"
        :end-date="getEndDate"
        @change="onDateRangeChange"
      />
    </a-space>
    <PaginatedLogCard
      class="global-card"
      :log-entries="getGlobalLogs"
      :is-loading="getIsLoadingGlobalLogs"
      :is-fetching-more="getIsFetchingMore"
      :cursor="getCursor"
      :load-more="() => logsStore.fetchAll(false)"
    />
  </div>
</template>

<style scoped>
  .container {
    height: 100vh;
    display: flex;
    flex-direction: column;
  }

  .input {
    width: 30em;
  }

  .filters {
    margin-bottom: 15px;
  }

  .global-card {
    flex: 1;
    min-height: 0;
    margin-bottom: 60px;
  }
</style>
