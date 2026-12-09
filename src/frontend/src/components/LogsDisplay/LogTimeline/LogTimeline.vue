<script setup lang="ts">
  import { computed, ref } from 'vue';
  import { useElementSize } from '@vueuse/core';
  import type { LogEntryModel } from '@/models/Log';

  const props = defineProps({
    logEntries: {
      type: Array<LogEntryModel>,
      required: true,
    },
  });
  const timelineRef = ref<HTMLElement | null>(null);
  const { width } = useElementSize(timelineRef);
  const timeStampMinWidth = computed(() =>
    width.value < 340 ? '90px' : '162px',
  );
  const getTimeStamp = (entry: LogEntryModel, index: number) => {
    if (index === props.logEntries.length - 1) return entry.timestamp;

    const nextEntry = props.logEntries[index + 1];
    const entryActor = entry.logMessage.split(' ').shift();
    const nextActor = nextEntry.logMessage.split(' ').shift();
    if (entry.timestamp == nextEntry.timestamp && entryActor == nextActor)
      return undefined;

    return entry.timestamp;
  };
</script>

<template>
  <div ref="timelineRef">
    <LogItem
      v-for="(entry, index) in props.logEntries"
      :key="`${entry.timestamp}-${index}`"
      :log-message="entry.logMessage"
      :time-stamp="getTimeStamp(entry, index)"
      :min-width="timeStampMinWidth"
      :is-last="index === props.logEntries.length - 1"
    />
  </div>
</template>
