import { ref } from 'vue';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { SearchableTable } from '@/components/Table';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTestingPinia } from '@pinia/testing';
import type { SearchableColumns } from '../SearchableTableTypes';
import { Button, Input } from 'ant-design-vue';
import router from '@/router';
import type { ProjectSearchModel } from '@/models/Project';
import { projectRoutingSymbol } from '@/store/injectionSymbols';

const testData: ProjectSearchModel[] = [
  {
    id: 1,
    projectName: 'C',
    clientName: 'A',
    teamName: 'Team_1',
    businessUnit: 'A',
    isArchived: false,
    slug: 'c',
    company: 'test',
    ismsLevel: 'NORMAL',
    isEoC: '',
  },
  {
    id: 2,
    projectName: 'A',
    clientName: 'B',
    teamName: 'Team_1',
    businessUnit: 'A',
    isArchived: false,
    slug: 'a',
    company: 'test',
    ismsLevel: 'NORMAL',
    isEoC: '',
  },
];

const testColumns: SearchableColumns = [
  {
    title: 'Project Name',
    dataIndex: 'projectName',
    key: 'projectName',
    searchable: true,
    ellipsis: true,
    align: 'center' as const,
    sortMethod: 'string',
  },
  {
    title: 'Team Number',
    dataIndex: 'teamNumber',
    key: 'teamNumber',
    ellipsis: true,
    align: 'center' as const,
  },
];

vi.mock('vue-auth3', () => ({
  useAuth: () => ({
    ready: vi.fn().mockResolvedValue(undefined),
    check: vi.fn().mockReturnValue(true),
  }),
}));

describe('SearchableTable.vue', () => {
  enableAutoUnmount(afterEach);

  beforeEach(async () => {
    sessionStorage.clear();
    await router.push({ path: '/', query: {} });
    await router.isReady();
  });

  const generateWrapper = (
    mockRouterProjectId: number | undefined = undefined,
    dataSource: ProjectSearchModel[] = testData,
  ) => {
    return mount(SearchableTable, {
      global: {
        provide: {
          [projectRoutingSymbol as symbol]: {
            routerProjectId: ref(mockRouterProjectId),
          },
        },
        plugins: [createTestingPinia({ stubActions: false }), router],
      },
      props: {
        paneHeight: 800,
        columns: testColumns,
        dataSource,
        isLoading: false,
        isFetchingMore: false,
        cursor: null,
        loadMore: vi.fn().mockResolvedValue(undefined),
      },
    });
  };

  it('renders correctly with 2 columns', () => {
    const wrapper = generateWrapper();
    expect(wrapper.findAll('.ant-table-column-title')).toHaveLength(2);
  });

  it('no row highlighted if no project is selected', () => {
    const wrapper = generateWrapper();
    expect(wrapper.findAll('.selected-row')).toHaveLength(0);
  });

  it('correct row highlighted if a project is selected', () => {
    const wrapper = generateWrapper(1);
    expect(wrapper.findAll('.selected-row')).toHaveLength(1);
    expect(
      wrapper.findAll('.selected-row')[0]?.find('.ant-table-cell').text(),
    ).toBe('C');
  });

  it('show 1 sorter and 1 search filter', () => {
    const wrapper = generateWrapper();
    expect(wrapper.findAll('.ant-table-column-sorter')).toHaveLength(1);
    expect(wrapper.findAll('.ant-table-filter-column')).toHaveLength(1);
  });

  it('renders data entries from dataSource', () => {
    const wrapper = generateWrapper();
    expect(
      wrapper.findAll('.ant-table-row')[0]?.find('.ant-table-cell').text(),
    ).toBe('C');
    expect(
      wrapper.findAll('.ant-table-row')[1]?.find('.ant-table-cell').text(),
    ).toBe('A');
  });

  it('emits sort-change when clicking the sorter field', async () => {
    const wrapper = generateWrapper();
    await wrapper.find('.ant-table-column-sorters').trigger('click');

    expect(wrapper.emitted('sort-change')?.[0]).toEqual([
      'projectName',
      'ascend',
    ]);
  });

  it('emits filter-change when using the search function', async () => {
    const wrapper = generateWrapper();
    await wrapper.find('.ant-table-filter-trigger').trigger('click');

    const searchInput = wrapper.getComponent(Input);
    const searchButton = wrapper.getComponent(Button);

    await searchInput.get('input').setValue('A');
    await searchButton.trigger('click');

    expect(wrapper.emitted('filter-change')?.[0]).toEqual([
      'projectName',
      ['A'],
    ]);
  });

  it('stores the filters in the filterStorage', async () => {
    const wrapper = generateWrapper();
    await wrapper.find('.ant-table-filter-trigger').trigger('click');

    const searchInput = wrapper.getComponent(Input);
    const searchButton = wrapper.getComponent(Button);

    await searchInput.get('input').setValue('A');
    await searchButton.trigger('click');

    const filterStorage = JSON.parse(sessionStorage.getItem('filterStorage')!);
    expect(filterStorage).toEqual({ projectName: ['A'] });
  });

  it('resets filters when resetAll is called', async () => {
    const wrapper = generateWrapper();
    await wrapper.find('.ant-table-filter-trigger').trigger('click');

    const searchInput = wrapper.getComponent(Input);
    const searchButton = wrapper.getComponent(Button);

    await searchInput.get('input').setValue('A');
    await searchButton.trigger('click');

    await (
      wrapper.vm as unknown as { resetAll: () => Promise<void> }
    ).resetAll();
    await flushPromises();

    expect(wrapper.emitted('filter-change')?.slice(-1)[0]).toEqual([
      'projectName',
      [],
    ]);
    expect(JSON.parse(sessionStorage.getItem('filterStorage')!)).toEqual({
      projectName: [],
    });
  });

  it('adds a query when searching in a column and deleting it when pressing reset', async () => {
    const wrapper = generateWrapper();

    await wrapper.find('.ant-table-filter-trigger').trigger('click');
    const searchInput = wrapper.getComponent(Input);
    const searchButton = wrapper.getComponent(Button);
    const resetButton = wrapper.findAllComponents(Button)[1];

    await searchInput.get('input').setValue('Test1');
    await searchButton.trigger('click');

    await flushPromises();
    expect(router.currentRoute.value.query.projectName).toBe('Test1');

    await resetButton.trigger('click');
    await flushPromises();
    expect(router.currentRoute.value.query.projectName).toBe(undefined);
  });

  it('applies initial filter from router query on mount', async () => {
    await router.push({
      path: '/',
      query: { projectName: 'C' },
    });
    await router.isReady();

    const wrapper = generateWrapper();
    expect(wrapper.emitted('filter-change')?.[0]).toEqual([
      'projectName',
      ['C'],
    ]);

    await wrapper.find('.ant-table-filter-trigger').trigger('click');
    const searchInput = wrapper.getComponent(Input);
    expect((searchInput.get('input').element as HTMLInputElement).value).toBe(
      'C',
    );
  });
});
