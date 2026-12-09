import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PaginatedLogCard from '../PaginatedLogCard.vue';
import LogTimeline from '@/components/LogsDisplay/LogTimeline/LogTimeline.vue';
import type { LogEntryModel } from '@/models/Log';
import { useCursorPagination } from '@/utils/hooks';

const fillContainerMock = vi.fn();

vi.mock('@/utils/hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/utils/hooks')>();
  return {
    ...actual,
    useCursorPagination: vi.fn(() => ({
      fillContainer: fillContainerMock,
    })),
  };
});

const logsData: LogEntryModel[] = [
  {
    timestamp: '2024-11-11T18:10:30+00:00',
    logMessage: 'Mustermann edited project name from "DB Apps" to "DB App"',
  },
  {
    timestamp: '2024-12-15T18:10:30+00:00',
    logMessage: 'Mustermann edited team number from 2 to 3',
  },
];

describe('PaginatedLogCard.vue', () => {
  enableAutoUnmount(afterEach);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const generateWrapper = (
    overrides: Partial<{
      logEntries: LogEntryModel[];
      isLoading: boolean;
      isFetchingMore: boolean;
      cursor: string | null;
      loadMore: () => Promise<void>;
    }> = {},
  ) =>
    mount(PaginatedLogCard, {
      props: {
        logEntries: logsData,
        isLoading: false,
        isFetchingMore: false,
        cursor: null,
        loadMore: vi.fn().mockResolvedValue(undefined),
        ...overrides,
      },
      global: {
        stubs: {
          LogTimeline: true,
        },
      },
    });

  it('renders loading spinner when isLoading is true', () => {
    const wrapper = generateWrapper({ isLoading: true });

    expect(wrapper.find('.center-state .ant-spin').exists()).toBe(true);
    expect(wrapper.findComponent(LogTimeline).exists()).toBe(false);
    expect(wrapper.find('.ant-empty').exists()).toBe(false);
  });

  it('renders LogTimeline with logEntries when not loading and entries exist', () => {
    const wrapper = generateWrapper();

    const timeline = wrapper.findComponent(LogTimeline);
    expect(timeline.exists()).toBe(true);
    expect(timeline.props('logEntries')).toEqual(logsData);
    expect(wrapper.find('.ant-empty').exists()).toBe(false);
  });

  it('renders empty state when not loading and logEntries is empty', () => {
    const wrapper = generateWrapper({ logEntries: [] });

    expect(wrapper.find('.ant-empty').exists()).toBe(true);
    expect(wrapper.text()).toContain('No results found');
    expect(wrapper.findComponent(LogTimeline).exists()).toBe(false);
  });

  it('renders load-more spinner only when isFetchingMore is true', async () => {
    const wrapper = generateWrapper({ isFetchingMore: false });
    expect(wrapper.find('.load-more-spinner').exists()).toBe(false);

    await wrapper.setProps({ isFetchingMore: true });
    expect(wrapper.find('.load-more-spinner').exists()).toBe(true);
    expect(wrapper.find('.load-more-spinner .ant-spin').exists()).toBe(true);
  });

  it('calls fillContainer on mount and when isLoading becomes false', async () => {
    const loadMoreMock = vi.fn().mockResolvedValue(undefined);
    const wrapper = generateWrapper({
      isLoading: true,
      cursor: 'cursor-1',
      loadMore: loadMoreMock,
    });

    expect(fillContainerMock).toHaveBeenCalledTimes(1);

    await wrapper.setProps({ isLoading: false });
    await flushPromises();
    expect(fillContainerMock).toHaveBeenCalledTimes(2);

    await wrapper.setProps({ isLoading: true });
    await flushPromises();
    expect(fillContainerMock).toHaveBeenCalledTimes(2);

    const paginationOptions = vi.mocked(useCursorPagination).mock.calls[0][0];
    await paginationOptions.loadMore();
    expect(loadMoreMock).toHaveBeenCalledTimes(1);
  });
});
