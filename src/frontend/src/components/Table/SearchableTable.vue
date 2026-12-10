<script lang="ts" setup>
  import { SearchOutlined, SmileOutlined } from '@ant-design/icons-vue';
  import { inject, onMounted, reactive, ref } from 'vue';
  import type {
    FilterConfirmProps,
    FilterResetProps,
    SorterResult,
  } from 'ant-design-vue/es/table/interface';
  import type { SearchableColumn } from './SearchableTableTypes';
  import type { TableColumnType, TableProps } from 'ant-design-vue';
  import type { ComputedRef } from 'vue';
  import type { ArrayElement } from '@/models/utils';
  import { useSessionStorage } from '@vueuse/core';
  import { useCursorPagination, useQuery, useThemeToken } from '@/utils/hooks';
  import type { ProjectSearchModel } from '@/models/Project';
  import { projectRoutingSymbol } from '@/store/injectionSymbols';

  const token = useThemeToken();

  //Get the width of the left pane from App.vue
  const props = defineProps<{
    paneHeight: number;
    columns: SearchableColumn[];
    dataSource: ProjectSearchModel[];
    isLoading: boolean;
    isFetchingMore: boolean;
    cursor: string | null;
    loadMore: () => Promise<unknown>;
  }>();

  const { routerProjectId } = inject(projectRoutingSymbol)!;

  interface FilteredInfoModel {
    [key: string]: string[];
  }

  const filterStorage = useSessionStorage<Record<string, string[]>>(
    'filterStorage',
    {},
  );
  const filteredInfo = reactive<FilteredInfoModel>({});

  const emit = defineEmits<{
    (e: 'row-click', record: ProjectSearchModel): void;
    (e: 'filter-change', dataIndex: string, values: string[]): void;
    (
      e: 'sort-change',
      field: string | undefined,
      order: 'ascend' | 'descend' | undefined,
    ): void;
  }>();

  const tableWrapperRef = ref<HTMLElement | null>(null);
  const tableBodyRef = ref<HTMLElement | null>(null);

  const { fillContainer } = useCursorPagination({
    containerRef: tableBodyRef,
    cursor: computed(() => props.cursor),
    isLoading: computed(() => props.isLoading),
    isFetchingMore: computed(() => props.isFetchingMore),
    loadMore: () => props.loadMore(),
    distance: 100,
  });

  watch(
    () => [props.paneHeight, props.isLoading],
    ([, loading]) => {
      if (!loading) fillContainer();
    },
  );

  const customRow = (record: ProjectSearchModel) => ({
    onClick: () => emit('row-click', record),
  });

  //saves the column dataIndexes that are searchable to create the useQuery hook with it
  const filterableColumnNames = computed(() =>
    props.columns
      .filter((col) => col.searchable || col.paginatedFilter)
      .map((col) => col.dataIndex),
  );

  //reactive state for the search input of a column
  const searchInput = ref<HTMLInputElement>();

  const mapSearchableColumn = (
    column: ArrayElement<typeof props.columns>,
  ): TableColumnType => {
    const col = { ...column } as TableColumnType & SearchableColumn;
    const index = col.dataIndex;

    if (col.searchable || col.paginatedFilter) {
      col.customFilterDropdown = true;
      col.onFilterDropdownOpenChange = (visible: boolean) => {
        if (visible && !col.paginatedFilter) {
          setTimeout(() => searchInput.value?.focus(), 100);
        }
      };
      col.filteredValue = filteredInfo[index]?.length
        ? filteredInfo[index]
        : null;
    }

    if (col.sortMethod) {
      col.sorter = true;
      col.sortOrder = sortState.field === index ? sortState.order : null;
    }

    return col;
  };

  const columns: ComputedRef<TableProps['columns']> = computed(() =>
    props.columns.map((column) => mapSearchableColumn(column)),
  );

  const setFilters = (filteredInfo: FilteredInfoModel) => {
    if (columns.value) {
      columns.value.forEach((column) => {
        const key = column.key;
        if (key) {
          column.filteredValue = filteredInfo[key]?.length
            ? filteredInfo[key]
            : null;
          filterStorage.value = filteredInfo;
        }
      });
    }
  };

  // Watch filteredInfo to update columns' filteredValue reactively
  watch(filteredInfo, () => {
    setFilters(filteredInfo);
  });

  /*  Search implementation  */

  const { queryNames, routerSearchQuery, setSearchQuery } = useQuery(
    filterableColumnNames.value,
  );

  //saves state of searched text and in which column
  const state = reactive({
    searchText: '',
    searchedColumn: '',
  });

  const sortState = reactive<{
    field?: string;
    order: 'ascend' | 'descend' | null;
  }>({
    field: undefined,
    order: null,
  });

  /**
   * Saves the searched string and the target column in state, when search is confirmed.
   * @param {string} selectedKey Has the searched text in the first position.
   * @param {((param?: FilterConfirmProps) => void)} confirm Confirms the search.
   * @param {string} dataIndex Has the target column.
   */
  function handleSearch(
    selectedKeys: string[],
    confirm: (param?: FilterConfirmProps) => void,
    dataIndex: string,
  ) {
    confirm();
    const values = (selectedKeys ?? []).filter(Boolean);
    setSearchQuery(values.length ? values.join(',') : undefined, dataIndex);
    filteredInfo[dataIndex] = values;
    emit('filter-change', dataIndex, values);
  }

  /**
   * Function to check all columns before reset
   * @param {string | null} dataIndex String when resetting one column, null when resetting all columns.
   */
  async function resetSearchableColumns(dataIndex: string | null) {
    for (const columnName of filterableColumnNames.value) {
      if (!dataIndex || columnName === dataIndex) {
        filteredInfo[columnName] = [];
        await setSearchQuery(undefined, columnName);
        emit('filter-change', columnName, []);
      }
    }
  }

  /**
   * Resets the filtered search in target column.
   * @param {((param?: FilterResetProps) => void)} clearFilters Clears the filter, when confirmed.
   * @param {string} dataIndex Has the target column.
   */
  function handleReset(
    clearFilters: (param?: FilterResetProps) => void,
    dataIndex: string,
  ) {
    clearFilters({ confirm: true });
    resetSearchableColumns(dataIndex);
  }

  // Handle clear all filters action
  const handleClearAll = async () => {
    state.searchText = '';
    state.searchedColumn = '';
    sortState.field = undefined;
    sortState.order = null;
    await resetSearchableColumns(null);
  };

  const handleTableChange: TableProps['onChange'] = (
    _pagination,
    _filters,
    sorter,
  ) => {
    const singleSorter = Array.isArray(sorter) ? sorter[0] : sorter;
    const s = singleSorter as SorterResult<ProjectSearchModel>;
    const field = s?.field ? String(s.field) : undefined;
    const order = s?.order ?? null;
    const nextField = order ? field : undefined;

    if (sortState.field === nextField && sortState.order === order) {
      return;
    }

    sortState.field = nextField;
    sortState.order = order;
    emit('sort-change', sortState.field, order ?? undefined);
  };

  function handleResizeColumn(w: number, col: TableColumnType) {
    col.width = w;
  }

  onMounted(() => {
    tableBodyRef.value = tableWrapperRef.value?.querySelector(
      '.ant-table-body',
    ) as HTMLElement | null;

    for (const key of Object.keys(filterStorage.value)) {
      const raw = filterStorage.value[key];
      const values = Array.isArray(raw) ? raw : raw ? [raw] : [];
      filteredInfo[key] = values;
      if (values.length) {
        emit('filter-change', key, values);
      }
    }

    const queries = routerSearchQuery.value;
    for (const query in queries) {
      const rawQuery = queries[query];
      const colName = queryNames[query];
      if (
        filterableColumnNames.value.includes(colName) &&
        rawQuery &&
        rawQuery !== 'undefined'
      ) {
        const values = String(rawQuery).split(',').filter(Boolean);
        handleSearch(values, () => {}, colName);
      }
    }
  });

  defineExpose({ fillContainer, resetAll: handleClearAll });
</script>

<template>
  <!--
        Ant Design table with:
        columns: filtered if hidden or not
        scroll: sets height of table to ~90% of the window height
    -->
  <div ref="tableWrapperRef">
    <a-table
      class="clickable-table"
      size="small"
      :columns="[...columns]"
      :data-source="props.dataSource"
      :pagination="false"
      :loading="isLoading && !isFetchingMore"
      :scroll="{ y: props.paneHeight - 125, x: true }"
      :custom-row="customRow"
      :row-class-name="
        (record: ProjectSearchModel) =>
          routerProjectId === record.id ? 'selected-row table-row' : 'table-row'
      "
      bordered
      @change="handleTableChange"
      @resize-column="handleResizeColumn"
    >
      <!-- Header of the table -->
      <template #headerCell="{ column }">
        <template v-if="column.key === 'name'">
          <span>
            <smile-outlined />
            Name
          </span>
        </template>
      </template>

      <!--
            Search function, when Search icon is clicked a box opens
            where you can input a string and filter the table with it
        -->
      <template
        #customFilterDropdown="{
          setSelectedKeys,
          selectedKeys,
          confirm,
          clearFilters,
          column,
        }"
      >
        <div style="padding: 8px; width: 240px" @keydown.stop>
          <div style="display: flex; gap: 8px; margin-bottom: 8px">
            <a-button
              type="primary"
              size="small"
              style="flex: 1"
              @click="
                handleSearch(
                  selectedKeys as string[],
                  confirm,
                  column.dataIndex,
                )
              "
            >
              <template #icon>
                <SearchOutlined />
              </template>
              Search
            </a-button>
            <a-button
              size="small"
              style="flex: 1"
              @click="handleReset(clearFilters, column.dataIndex)"
            >
              Reset
            </a-button>
          </div>

          <PaginatedSelect
            v-if="(column as SearchableColumn).paginatedFilter"
            mode="multiple"
            style="width: 100%"
            :value="selectedKeys as string[]"
            :placeholder="
              (column as SearchableColumn).paginatedFilter!.placeholder ??
              `Filter ${column.title}`
            "
            :fetch-page="
              (column as SearchableColumn).paginatedFilter!.fetchPage
            "
            :map-option="
              (column as SearchableColumn).paginatedFilter!.mapOption
            "
            @update:value="(vals) => setSelectedKeys((vals as string[]) ?? [])"
          />
          <a-input
            v-else
            ref="searchInput"
            :placeholder="`Search ${column.title}`"
            :value="selectedKeys[0]"
            style="display: block"
            @change="
              (e: any) =>
                setSelectedKeys(e.target.value ? [e.target.value] : [])
            "
            @press-enter="
              handleSearch(selectedKeys as string[], confirm, column.dataIndex)
            "
          />
        </div>
      </template>
      <!-- Search icon, changes color when filter is applied -->
      <template #customFilterIcon="{ filtered }">
        <search-outlined :style="{ color: filtered ? '#108ee9' : undefined }" />
      </template>

      <!-- body of the table with all data entries -->
      <template #bodyCell="{ text, record, column }">
        <a-flex style="justify-content: center; flex-wrap: wrap; gap: 0.5em">
          {{ text }}

          <a-tag
            v-if="(column as SearchableColumn).hasTags"
            :color="
              (column as SearchableColumn).getTagColor?.(record) || 'default'
            "
          >
            {{ record.ismsLevel.replace('_', ' ') }}
          </a-tag>
          <a-tag
            v-if="(column as SearchableColumn).hasTags && record.isEoC"
            color="blue"
          >
            EoC
          </a-tag>
          <div
            v-if="(column as SearchableColumn).hasTags"
            style="margin-right: auto"
          />
        </a-flex>
      </template>
    </a-table>
    <div v-if="isFetchingMore" class="load-more-spinner">
      <a-spin size="small" />
    </div>
  </div>
</template>

<style scoped>
  .clickable-table :deep(.table-row) {
    cursor: pointer;
  }

  :deep(.ant-table-cell .ant-table-cell-ellipsis .ant-table-column-sort) {
    background-color: white;
  }

  :deep(.ant-table-expanded-row-fixed) {
    background-color: v-bind('token.colorBgElevated');
  }

  .clickable-table :deep(.table-row.selected-row td) {
    background: v-bind('token.colorHighlight') !important;
  }

  .load-more-spinner {
    display: flex;
    justify-content: center;
    padding: 8px 0;
  }
</style>
