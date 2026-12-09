<script
  setup
  lang="ts"
  generic="T, V extends string | number = string | number"
>
  import {
    usePaginatedSelect,
    type PaginatedFetchParams,
    type PaginatedPageResult,
    type PaginatedSelectOption,
  } from '@/utils/hooks/usePaginatedSelect';
  import type { SelectValue } from 'ant-design-vue/es/select';

  const props = withDefaults(
    defineProps<{
      value?: V | V[] | null;
      fetchPage: (
        params?: PaginatedFetchParams,
      ) => Promise<PaginatedPageResult<T>>;
      mapOption: (item: T) => PaginatedSelectOption<V>;
      mode?: 'multiple' | 'tags';
      placeholder?: string;
      disabled?: boolean;
      allowClear?: boolean;
      limit?: number;
      fetchOnMount?: boolean;
      initialOptions?: PaginatedSelectOption<V>[];
      extraOptions?: PaginatedSelectOption<V>[];
    }>(),
    {
      value: undefined,
      mode: undefined,
      placeholder: 'Select...',
      disabled: false,
      allowClear: true,
      limit: undefined,
      fetchOnMount: false,
      initialOptions: () => [],
      extraOptions: () => [],
    },
  );

  const emit = defineEmits<{
    (e: 'update:value', value: V | V[] | null | undefined): void;
  }>();

  const {
    options,
    isLoading,
    isFetchingMore,
    onSearch,
    onDropdownVisibleChange,
    onPopupScroll,
    searchQuery,
    resetSearch,
  } = usePaginatedSelect<T, V>({
    fetchPage: props.fetchPage,
    mapOption: props.mapOption,
    limit: props.limit,
    fetchOnMount: props.fetchOnMount,
    initialOptions: computed(() => props.initialOptions),
    extraOptions: computed(() => props.extraOptions),
  });

  const handleChange = (val: SelectValue) => {
    emit('update:value', val as V | V[] | null | undefined);
    void resetSearch();
  };
</script>
<template>
  <a-select
    :value="props.value as SelectValue"
    :search-value="searchQuery"
    :mode="props.mode"
    :placeholder="props.placeholder"
    :disabled="props.disabled"
    :allow-clear="props.allowClear"
    :options="options"
    :loading="isLoading"
    :filter-option="false"
    :virtual="false"
    show-search
    class="paginated-select"
    @update:value="handleChange"
    @search="onSearch"
    @dropdown-visible-change="onDropdownVisibleChange"
    @popup-scroll="onPopupScroll"
  >
    <template v-if="isLoading" #notFoundContent>
      <div style="display: flex; justify-content: center; padding: 8px">
        <a-spin size="small" />
      </div>
    </template>
    <template v-if="$slots.suffixIcon" #suffixIcon>
      <slot name="suffixIcon" />
    </template>
    <template #dropdownRender="{ menuNode }">
      <component :is="menuNode" />
      <div
        v-show="isFetchingMore"
        style="display: flex; justify-content: center; padding: 6px 0"
      >
        <a-spin size="small" />
      </div>
    </template>
  </a-select>
</template>

<style>
  .ant-select-dropdown .rc-virtual-list-holder {
    scroll-behavior: auto !important;
  }
</style>
