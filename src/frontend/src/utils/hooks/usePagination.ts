import { type Ref, nextTick } from 'vue';
import { useInfiniteScroll, useResizeObserver } from '@vueuse/core';

type ScrollableRef = Ref<HTMLElement | { $el: HTMLElement } | null>;

export function useCursorPagination(options: {
  containerRef: ScrollableRef;
  cursor: Ref<string | null>;
  isLoading: Ref<boolean>;
  isFetchingMore: Ref<boolean>;
  loadMore: () => Promise<unknown>;
  distance?: number;
}) {
  const {
    containerRef,
    cursor,
    isLoading,
    isFetchingMore,
    loadMore,
    distance = 150,
  } = options;

  const getEl = (): HTMLElement | null => {
    const val = containerRef.value;
    if (!val) return null;
    return '$el' in val ? val.$el : val;
  };

  const fillContainer = async () => {
    await nextTick();
    const el = getEl();
    while (
      el &&
      cursor.value &&
      !isFetchingMore.value &&
      !isLoading.value &&
      el.scrollHeight - el.scrollTop - el.clientHeight <= distance
    ) {
      await loadMore();
      await nextTick();
    }
  };

  const scrollToSelector = async (selector: string) => {
    await nextTick();
    requestAnimationFrame(() => {
      const el = getEl();
      const item = el?.querySelector(selector);
      if (!el || !item) return;

      const elRect = el.getBoundingClientRect();
      const itemRect = item.getBoundingClientRect();
      el.scrollTo({
        top: Math.max(
          0,
          el.scrollTop +
            (itemRect.top - elRect.top) -
            el.clientHeight / 2 +
            itemRect.height / 2,
        ),
        behavior: 'smooth',
      });
    });
  };

  useResizeObserver(containerRef as Ref<HTMLElement | null>, fillContainer);
  useInfiniteScroll(containerRef as Ref<HTMLElement | null>, fillContainer, {
    distance,
  });

  return { fillContainer, scrollToSelector };
}
