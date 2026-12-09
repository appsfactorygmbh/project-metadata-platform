<script lang="ts" setup>
  import { computed, type CSSProperties } from 'vue';
  import dayjs from 'dayjs';

  const props = defineProps<{
    startDate?: Date;
    endDate?: Date;
  }>();

  const emit = defineEmits<{
    (e: 'change', startDate?: Date, endDate?: Date): void;
  }>();

  const rangeValue = computed<[string, string] | undefined>(() =>
    props.startDate && props.endDate
      ? [
          dayjs(props.startDate).format('YYYY-MM-DD'),
          dayjs(props.endDate).format('YYYY-MM-DD'),
        ]
      : undefined,
  );

  const getCurrentStyle = (
    current: { isSame: (other: unknown, unit: string) => boolean },
    today: unknown,
  ): CSSProperties => {
    if (current.isSame(today, 'date')) {
      return {
        border: '1px solid #3e8eef',
        borderRadius: '20%',
      };
    }
    return {};
  };

  function handleChange(
    inputDate: [string, string] | [unknown, unknown] | null | undefined,
  ) {
    if (
      typeof inputDate?.[0] === 'string' &&
      typeof inputDate?.[1] === 'string'
    ) {
      emit(
        'change',
        dayjs(inputDate[0]).startOf('day').toDate(),
        dayjs(inputDate[1]).endOf('day').toDate(),
      );
    } else {
      emit('change', undefined, undefined);
    }
  }
</script>

<template>
  <a-range-picker
    :value="rangeValue"
    value-format="YYYY-MM-DD"
    @update:value="handleChange"
  >
    <template #dateRender="{ current, today }">
      <div
        class="ant-picker-cell-inner"
        :style="getCurrentStyle(current, today)"
      >
        {{ current.date() }}
      </div>
    </template>
  </a-range-picker>
</template>
