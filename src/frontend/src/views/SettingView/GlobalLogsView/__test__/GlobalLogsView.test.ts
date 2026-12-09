import { computed, reactive } from 'vue';
import { createTestingPinia } from '@pinia/testing';
import { setActivePinia } from 'pinia';
import { describe, expect, it, vi } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import GlobalLogsView from '../GlobalLogsView.vue';
import { logsStoreSymbol } from '@/store/injectionSymbols';

const createLogsStoreMock = () => {
  const state = reactive({
    globalLogs: [],
    isLoadingGlobalLogs: false,
    isFetchingMore: false,
    cursor: null as string | null,
    searchQuery: '',
    startDate: undefined as Date | undefined,
    endDate: undefined as Date | undefined,
  });

  return reactive({
    getGlobalLogs: computed(() => state.globalLogs),
    getIsLoadingGlobalLogs: computed(() => state.isLoadingGlobalLogs),
    getIsFetchingMore: computed(() => state.isFetchingMore),
    getCursor: computed(() => state.cursor),
    getSearchQuery: computed(() => state.searchQuery),
    getStartDate: computed(() => state.startDate),
    getEndDate: computed(() => state.endDate),
    fetchAll: vi.fn().mockResolvedValue(undefined),
    setSearchQuery: vi.fn((val: string) => {
      state.searchQuery = val;
    }),
    setDateRange: vi.fn((start?: Date, end?: Date) => {
      state.startDate = start;
      state.endDate = end;
    }),
  });
};

describe('GlobalLogsView.vue', () => {
  setActivePinia(createTestingPinia({ stubActions: false }));

  const mountView = (logsStoreMock = createLogsStoreMock()) =>
    mount(GlobalLogsView, {
      global: {
        provide: {
          [logsStoreSymbol as symbol]: logsStoreMock,
        },
        stubs: {
          LogTimeFilter: true,
          PaginatedLogCard: true,
        },
      },
    });

  it('renders correctly', () => {
    const wrapper = mountView();
    expect(wrapper.findComponent({ name: 'LogTimeFilter' }).exists()).toBe(
      true,
    );
    expect(wrapper.findComponent({ name: 'PaginatedLogCard' }).exists()).toBe(
      true,
    );
  });

  it('fetches logs on mount', async () => {
    const logsStoreMock = createLogsStoreMock();
    mountView(logsStoreMock);
    await flushPromises();
    expect(logsStoreMock.fetchAll).toHaveBeenCalledTimes(1);
    expect(logsStoreMock.fetchAll).toHaveBeenCalledWith(true);
  });

  it('refetches logs when user inputs a search term', async () => {
    const logsStoreMock = createLogsStoreMock();
    const wrapper = mountView(logsStoreMock);
    await flushPromises();

    const searchInput = wrapper.find('input');
    await searchInput.setValue('test search');
    await new Promise((resolve) => setTimeout(resolve, 400));
    await flushPromises();

    expect(logsStoreMock.setSearchQuery).toHaveBeenCalledWith('test search');
    expect(logsStoreMock.fetchAll).toHaveBeenCalledTimes(2);
    expect(logsStoreMock.fetchAll).toHaveBeenLastCalledWith(true);
  });
});
