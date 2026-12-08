<template>
  <div style="display: flex; align-items: center; width: 100%">
    <a-input-search
      :value="props.value"
      placeholder="Type what you're looking for:"
      enter-button
      allow-clear
      style="flex-grow: 1"
      @update:value="handleUpdate"
      @search="emit('search', $event)"
    />
  </div>
</template>

<script lang="ts" setup>
  import { onBeforeMount } from 'vue';

  import { useQuery } from '@/utils/hooks';
  import { useSessionStorage } from '@vueuse/core';

  const props = withDefaults(
    defineProps<{
      value?: string;
    }>(),
    {
      value: '',
    },
  );

  const emit = defineEmits<{
    (e: 'update:value', value: string): void;
    (e: 'search', value: string): void;
  }>();

  const searchStorage = useSessionStorage('searchStorage', { searchQuery: '' });
  const { routerSearchQuery, setSearchQuery } = useQuery(['searchQuery']);

  const handleUpdate = (val: string) => {
    searchStorage.value.searchQuery = val;
    emit('update:value', val);
  };

  watch(
    () => props.value,
    (newSearch) => {
      setSearchQuery(newSearch || undefined, 'searchQuery');
    },
  );

  onBeforeMount(() => {
    const routerQuery = routerSearchQuery.value[0];
    if (routerQuery && routerQuery !== 'undefined') {
      searchStorage.value.searchQuery = routerQuery;
      emit('update:value', routerQuery);
    }
  });
</script>
