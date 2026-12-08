<script
  setup
  lang="ts"
  generic="T, V extends string | number = string | number"
>
  import type { Rule } from 'ant-design-vue/es/form';
  import PaginatedSelect from '@/components/Select/PaginatedSelect.vue';
  import type {
    PaginatedFetchParams,
    PaginatedPageResult,
    PaginatedSelectOption,
  } from '@/utils/hooks/usePaginatedSelect';

  const props = defineProps<{
    value?: V | V[] | null;
    attributeName: string;
    placeholder?: string;
    rules?: Rule[];
    mode?: 'multiple' | 'tags';
    fetchPage: (
      params?: PaginatedFetchParams,
    ) => Promise<PaginatedPageResult<T>>;
    mapOption: (item: T) => PaginatedSelectOption<V>;
    initialOptions?: PaginatedSelectOption<V>[];
    extraOptions?: PaginatedSelectOption<V>[];
  }>();

  const emit = defineEmits<{
    (e: 'update:value', value: V | V[] | null | undefined): void;
  }>();
</script>

<template>
  <a-form-item
    :name="props.attributeName"
    :rules="props.rules"
    class="formItem"
  >
    <PaginatedSelect
      :value="props.value"
      :mode="props.mode"
      :placeholder="props.placeholder"
      :fetch-page="props.fetchPage"
      :map-option="props.mapOption"
      :initial-options="props.initialOptions"
      :extra-options="props.extraOptions"
      style="min-width: 210px"
      @update:value="emit('update:value', $event)"
    />
  </a-form-item>
</template>

<style scoped>
  .formItem {
    margin-bottom: 0;
  }
</style>
