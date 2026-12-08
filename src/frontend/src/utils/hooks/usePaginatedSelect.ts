import { type Ref, computed, onMounted, ref } from 'vue';
import { watchDebounced } from '@vueuse/core';

export interface PaginatedFetchParams {
  name?: string;
  cursor?: string | null;
  limit?: number;
}

export interface PaginatedSelectOption<
  V extends string | number = string | number,
> {
  label: string;
  value: V;
  disabled?: boolean;
}

export interface PaginatedPageResult<T> {
  resources?: T[];
  cursor?: string | null;
}
export interface UsePaginatedSelectOptions<
  T,
  V extends string | number = string | number,
> {
  fetchPage: (params?: PaginatedFetchParams) => Promise<PaginatedPageResult<T>>;
  mapOption: (item: T) => PaginatedSelectOption<V>;
  limit?: number;
  debounceMs?: number;
  fetchOnMount?: boolean;
  initialOptions?: Ref<PaginatedSelectOption<V>[]> | PaginatedSelectOption<V>[];
  extraOptions?: Ref<PaginatedSelectOption<V>[]> | PaginatedSelectOption<V>[];
}

export function usePaginatedSelect<
  T,
  V extends string | number = string | number,
>(config: UsePaginatedSelectOptions<T, V>) {
  const items = ref<PaginatedSelectOption<V>[]>([]) as Ref<
    PaginatedSelectOption<V>[]
  >;
  const searchQuery = ref('');
  const cursor = ref<string | null>(null);
  const isLoading = ref(false);
  const isFetchingMore = ref(false);
  const hasLoadedOnce = ref(false);

  let latestRequestCounter = 0;
  let lastRequestedSearch: string | null = null;
  const resolveList = (
    source?: Ref<PaginatedSelectOption<V>[]> | PaginatedSelectOption<V>[],
  ): PaginatedSelectOption<V>[] => {
    if (!source) return [];
    return Array.isArray(source) ? source : source.value;
  };

  const options = computed<PaginatedSelectOption<V>[]>(() => {
    const seen = new Set<V>();
    const result: PaginatedSelectOption<V>[] = [];

    for (const opt of items.value) {
      if (!seen.has(opt.value)) {
        seen.add(opt.value);
        result.push(opt);
      }
    }

    for (const opt of resolveList(config.initialOptions)) {
      if (!seen.has(opt.value)) {
        seen.add(opt.value);
        result.push(opt);
      }
    }

    for (const opt of resolveList(config.extraOptions)) {
      if (!seen.has(opt.value)) {
        seen.add(opt.value);
        result.push(opt);
      }
    }

    return result;
  });

  const loadPage = async (reset: boolean) => {
    if (!reset && (!cursor.value || isLoading.value || isFetchingMore.value)) {
      return;
    }

    const requestCounter = ++latestRequestCounter;
    if (reset) {
      isLoading.value = true;
    } else {
      isFetchingMore.value = true;
    }

    try {
      const trimmed = searchQuery.value.trim();
      if (reset) {
        lastRequestedSearch = trimmed;
      }
      const res = await config.fetchPage({
        limit: config.limit,
        ...(trimmed ? { name: trimmed } : {}),
        ...(!reset && cursor.value ? { cursor: cursor.value } : {}),
      });

      if (requestCounter !== latestRequestCounter) return;

      const mapped = (res.resources ?? []).map(config.mapOption);
      items.value = reset ? mapped : [...items.value, ...mapped];
      cursor.value = res.cursor ?? null;
      hasLoadedOnce.value = true;
    } finally {
      if (requestCounter === latestRequestCounter) {
        isLoading.value = false;
        isFetchingMore.value = false;
      }
    }
  };

  const ensureLoaded = async () => {
    if (!hasLoadedOnce.value && !isLoading.value) {
      await loadPage(true);
    }
  };

  const onSearch = (val: string) => {
    searchQuery.value = val;
  };
  const resetSearch = async () => {
    if (searchQuery.value === '') return;
    searchQuery.value = '';
    await loadPage(true);
  };

  const onDropdownVisibleChange = async (open: boolean) => {
    if (open) {
      await ensureLoaded();
    } else {
      await resetSearch();
    }
  };

  const onPopupScroll = async (e: UIEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const nearBottom =
      target.scrollTop + target.offsetHeight >= target.scrollHeight - 24;
    if (nearBottom && cursor.value && !isFetchingMore.value) {
      await loadPage(false);
    }
  };

  watchDebounced(
    searchQuery,
    async () => {
      if (searchQuery.value.trim() === lastRequestedSearch) return;
      await loadPage(true);
    },
    { debounce: config.debounceMs ?? 300 },
  );

  if (config.fetchOnMount) {
    onMounted(() => {
      loadPage(true);
    });
  }

  return {
    options,
    searchQuery,
    isLoading,
    isFetchingMore,
    cursor,
    loadPage,
    ensureLoaded,
    onSearch,
    onDropdownVisibleChange,
    onPopupScroll,
    resetSearch,
  };
}
