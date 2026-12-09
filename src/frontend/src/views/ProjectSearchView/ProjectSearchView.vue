<script lang="ts" setup>
  import {
    type SearchableColumn,
    SearchableTable,
    createPaginatedFilter,
  } from '@/components/Table';
  import { SearchBar } from '@/components/Searchbar';
  import {
    projectRoutingSymbol,
    localLogStoreSymbol,
  } from '@/store/injectionSymbols';
  import { inject, onMounted, reactive } from 'vue';
  import type { ProjectModel, ProjectSearchModel } from '@/models/Project';
  import { useEditing } from '@/utils/hooks/useEditing';
  import {
    useSessionStorage,
    useWindowSize,
    watchDebounced,
  } from '@vueuse/core';
  import {
    BulbOutlined,
    InboxOutlined,
    UndoOutlined,
  } from '@ant-design/icons-vue';
  import {
    useBusinessUnitStore,
    useCompanyStore,
    usePluginStore,
    useProjectStore,
    useTeamStore,
  } from '@/store';
  import { useQuery, useThemeToken } from '@/utils/hooks';
  import { storeToRefs } from 'pinia';
  import { ProjectSortCharacteristic } from '@/api/generated/models/ProjectSortCharacteristic';
  import { SortOrder } from '@/api/generated/models/SortOrder';
  import type { SearchableTableExpose } from '@/components/Table/SearchableTableTypes';

  const router = useRouter();
  const token = useThemeToken();

  const props = defineProps({
    paneWidth: {
      type: Number,
      required: true,
    },
    paneHeight: {
      type: Number,
      required: true,
    },
  });

  const { stopEditing, isEditing } = useEditing();
  const { routerProjectId, routerProjectSlug, setProjectId } =
    inject(projectRoutingSymbol)!;
  const localLogStore = inject(localLogStoreSymbol);

  const pluginStore = usePluginStore();
  const projectStore = useProjectStore();
  const {
    getProjects,
    getIsLoadingProjects: isLoading,
    getIsFetchingMore: isFetchingMore,
    getCursor,
    getIsArchived: isArchived,
  } = storeToRefs(projectStore);

  const searchInput = computed({
    get: () => projectStore.getSearchQuery,
    set: (val: string) => {
      searchStorage.value.searchQuery = val;
      projectStore.setSearchQuery(val);
    },
  });

  const tableRef = ref<SearchableTableExpose | null>(null);

  const toSearchModelConverter = (model: ProjectModel) => {
    return {
      id: model.id,
      slug: model.slug,
      projectName: model.projectName,
      clientName: model.clientName,
      company: model.company.companyName,
      isArchived: model.isArchived,
      ismsLevel: model.ismsLevel,
      isEoC: model.isEoC ? 'EoC' : '',
      teamName: model.team === undefined ? '' : model.team.teamName,
      businessUnit:
        model.team === undefined
          ? ''
          : model.team.businessUnit.businessUnitName,
    };
  };

  const tableData = computed(() =>
    getProjects.value.map(toSearchModelConverter),
  );
  const queryNames = [
    'searchQuery',
    'clientName',
    'projectName',
    'company',
    'businessUnit',
    'teamNumber',
  ];
  const searchQuery = useQuery(queryNames);
  const searchStorage = useSessionStorage('searchStorage', { searchQuery: '' });
  const filterStorage = useSessionStorage<Record<string, string>>(
    'filterStorage',
    {},
  );

  const highlightButtonStyle = computed(() =>
    searchQuery.isSearchQuery.value || projectStore.getSearchQuery
      ? { color: '#3e8ee2', width: '100%', borderColor: '#3e8ee2' }
      : {
          color: token.value.colorText,
          width: '100%',
        },
  );

  const refreshProjects = async () => {
    await projectStore.fetchAll(true);
    await tableRef.value?.fillContainer();
  };

  const toggleShowFilter = async () => {
    projectStore.setIsArchived(!isArchived.value);
    if (isEditing.value) await stopEditing();
    setProjectId(undefined);
    await refreshProjects();
  };

  watch(
    () => props.paneWidth,
    () => changeColumns(props.paneWidth),
  );
  watchDebounced(
    searchInput,
    async () => {
      await refreshProjects();
    },
    { debounce: 300 },
  );

  const handleColumnFilterChange = async (
    dataIndex: string,
    values: string[],
  ) => {
    switch (dataIndex) {
      case 'projectName':
        projectStore.setColumnFilter(
          'projectName',
          values[0]?.trim() || undefined,
        );
        break;
      case 'clientName':
        projectStore.setColumnFilter(
          'clientName',
          values[0]?.trim() || undefined,
        );
        break;
      case 'company':
        projectStore.setColumnFilter(
          'company',
          values.length ? values : undefined,
        );
        break;
      case 'businessUnit':
        projectStore.setColumnFilter(
          'businessUnit',
          values.length ? values : undefined,
        );
        break;
      case 'teamName':
        projectStore.setColumnFilter(
          'teamName',
          values.length ? values : undefined,
        );
        break;
    }
    await refreshProjects();
  };

  const sortAttributeMap: Record<string, ProjectSortCharacteristic> = {
    clientName: ProjectSortCharacteristic.ClientName,
    projectName: ProjectSortCharacteristic.ProjectName,
    company: ProjectSortCharacteristic.Company,
    businessUnit: ProjectSortCharacteristic.BusinessUnit,
    teamName: ProjectSortCharacteristic.Team,
  };

  const handleSortChange = async (
    field: string | undefined,
    order: 'ascend' | 'descend' | undefined,
  ) => {
    const attribute = field && order ? sortAttributeMap[field] : undefined;
    const sortOrder =
      order === 'ascend'
        ? SortOrder.Asc
        : order === 'descend'
          ? SortOrder.Desc
          : undefined;

    projectStore.setSort(attribute, sortOrder);
    await refreshProjects();
  };

  watch(
    () => routerProjectId.value,
    async () => {
      if (!routerProjectId.value) return;
      await fetchProject(routerProjectId.value);
    },
  );
  const handleRowClick = async (project: ProjectSearchModel) => {
    if (isEditing.value) await stopEditing();
    setProjectId(project.id);
  };

  const setFilterQuery = async () => {
    const filterKeys = Object.keys(filterStorage.value);
    for (const key of filterKeys) {
      if (filterStorage.value[key] === '') {
        await searchQuery.setSearchQuery(undefined, key);
      } else {
        await searchQuery.setSearchQuery(filterStorage.value[key], key);
      }
    }
  };

  const fetchProject = async (id: number) => {
    try {
      await projectStore.fetch(id);
      await pluginStore.fetch(id);
      await pluginStore?.fetchUnarchived(id);
      await localLogStore?.fetch(id);
    } catch (error) {
      if ((error as Error).message === 'This action is unauthorized.') {
        router.push('/403');
      } else {
        console.error('Failed to fetch Project:', error);
      }
    }
  };
  onMounted(async () => {
    const initialSearch =
      searchStorage.value.searchQuery || projectStore.getSearchQuery;
    if (initialSearch) {
      projectStore.setSearchQuery(initialSearch);
    }

    await setFilterQuery();
    await refreshProjects();

    if (routerProjectSlug.value) {
      try {
        const project = await projectStore.findProjectBySlug(
          routerProjectSlug.value,
          { fullObjectNeeded: false },
        );
        if (project) {
          if (routerProjectId.value === project.id) fetchProject(project.id);
          setProjectId(project.id);
        }
      } catch (error) {
        if ((error as Error).message === 'This action is unauthorized.') {
          router.push('/403');
        } else {
          console.error('Failed to fetch Project:', error);
        }
      }
    } else if (routerProjectId.value) {
      await fetchProject(routerProjectId.value);
    }

    changeColumns(props.paneWidth);
  });
  const clearAllFilters = async () => {
    searchStorage.value.searchQuery = '';
    projectStore.resetFilters();
    await tableRef.value?.resetAll();
    await refreshProjects();
  };
</script>

<template>
  <div style="padding: 10px">
    <a-flex vertical gap="middle">
      <span style="display: flex; flex-direction: row">
        <SearchBar v-model:value="searchInput" style="flex: 5" />
        <a-tooltip
          placement="left"
          title="Click here to reset all filters"
          style="padding-left: 0; padding-right: 0"
        >
          <a-button
            class="button"
            name="resetButton"
            :style="highlightButtonStyle"
            @click="clearAllFilters"
          >
            <template #icon>
              <UndoOutlined class="icons" />
            </template>
          </a-button>
        </a-tooltip>
        <a-tooltip
          placement="left"
          title="Click here to toggle between active and archived projects"
        >
          <a-button
            class="button"
            name="archiveToggle"
            @click="toggleShowFilter"
          >
            <template #icon>
              <InboxOutlined v-if="!isArchived" />
              <BulbOutlined v-else />
            </template>
          </a-button>
        </a-tooltip>
      </span>

      <SearchableTable
        ref="tableRef"
        :pane-height="props.paneHeight"
        :columns="[...columns.filter((item) => !item.hidden)]"
        :data-source="tableData"
        :is-loading="isLoading"
        :is-fetching-more="isFetchingMore"
        :cursor="getCursor"
        :load-more="() => projectStore.fetchAll(false)"
        @row-click="handleRowClick"
        @filter-change="handleColumnFilterChange"
        @sort-change="handleSortChange"
      />
    </a-flex>
  </div>
</template>

<script lang="ts">
  const companyStore = useCompanyStore();
  const buStore = useBusinessUnitStore();
  const teamStore = useTeamStore();
  //sets the parameters for every column
  const columns: SearchableColumn[] = reactive([
    {
      title: 'Client Name',
      dataIndex: 'clientName',
      key: 'clientName',
      searchable: true,
      resizable: true,
      ellipsis: true,
      align: 'center' as const,
      sortMethod: 'string',
      width: NaN,
    },
    {
      title: 'Project Name',
      dataIndex: 'projectName',
      key: 'projectName',
      searchable: true,
      resizable: true,
      ellipsis: true,
      align: 'center' as const,
      sortMethod: 'string',
      width: NaN,
      hidden: false,
      hasTags: true,
      getTagColor: (record): string =>
        record.ismsLevel === 'VERY_HIGH'
          ? 'red'
          : record.ismsLevel === 'HIGH'
            ? 'orange'
            : 'green',
    },
    {
      title: 'Company',
      dataIndex: 'company',
      key: 'company',
      paginatedFilter: createPaginatedFilter({
        fetchPage: (p) => companyStore.fetchPage(p),
        mapOption: (c) => ({ label: c.companyName, value: c.companyName }),
        placeholder: 'Select companies',
      }),
      resizable: true,
      ellipsis: true,
      align: 'center' as const,
      sortMethod: 'string',
      hidden: false,
      width: NaN,
    },
    {
      title: 'Business Unit',
      dataIndex: 'businessUnit',
      key: 'businessUnit',
      paginatedFilter: createPaginatedFilter({
        fetchPage: (p) => buStore.fetchPage(p),
        mapOption: (bu) => ({
          label: bu.businessUnitName,
          value: bu.businessUnitName,
        }),
        placeholder: 'Select business units',
      }),
      resizable: true,
      ellipsis: true,
      align: 'center' as const,
      sortMethod: 'string',
      hidden: false,
      width: NaN,
    },
    {
      title: 'Team Name',
      dataIndex: 'teamName',
      key: 'teamName',
      paginatedFilter: createPaginatedFilter({
        fetchPage: (p) => teamStore.fetchPage(p),
        mapOption: (t) => ({ label: t.teamName, value: t.teamName }),
        placeholder: 'Select teams',
      }),
      ellipsis: true,
      align: 'center' as const,
      sortMethod: 'string',
      hidden: false,
    },
  ]);

  /*  Column drop implementation  */

  /**
   * Changes the visible columns based on the width of the left pane.
   * @param {number} pwidth Has the width of the left pane.
   */
  function changeColumns(pwidth: number) {
    // getBreakpoint returns the index of the breakpoint, which is one less then the index of the column to hide/show
    const columnToChange = getBreakpoint(pwidth) + 1;

    if (columnToChange >= 0) showOrHideColumns(columnToChange);
  }

  /**
   * Shows the given amount of columns and hides the rest
   * @param number Has the number of how many columns should be shown
   */
  function showOrHideColumns(number: number) {
    for (let index: number = 1; index < columns.length; index++) {
      if (number > 0) {
        showColumn(index);
        number--;
      } else {
        hideColumn(index);
      }
    }
  }

  /**
   * Hides given column.
   * @param {number} index Has the index of the column to hide.
   */
  function hideColumn(index: number) {
    columns[index].hidden = true;
    columns[index - 1].resizable = false;
    delete columns[index - 1].width;
  }

  /**
   * Shows given column.
   * @param {number} index Has the index of the column to show.
   */
  function showColumn(index: number) {
    columns[index].hidden = false;
    columns[index - 1].resizable = true;
    columns[index - 1].width = NaN;
  }

  /**
   * Calculates the breakpoints based on the width of the window and assigns one based on the width of the left pane.
   * @param {number} pwidth Has the width of the left pane.
   * @return {string} Returns a string, which represents the current breakpoint of the pane width.
   */
  function getBreakpoint(pwidth: number): number {
    const windowSize = useWindowSize().width.value;
    // has the breakpoints for the columns
    // smaller then the first one and only one column is shown, larger then the last one and all are shown
    const breakpoints: number[] = [
      0.2 * windowSize,
      0.275 * windowSize,
      0.35 * windowSize,
      0.4 * windowSize,
    ];

    // runs backwards through the breakpoints and checks if the width is larger then the breakpoint
    for (let index = breakpoints.length - 1; index >= 0; index--) {
      if (pwidth > breakpoints[index]) {
        return index;
      }
    }

    return -1;
  }
</script>
<style scoped>
  .reset {
    position: absolute;
    top: 20px;
    right: 20px;
    width: 2.5em;
    height: 2.5em;
  }

  .button {
    flex: 1;
    width: 100%;
    max-width: 5em;
    min-width: 2.5em;
    margin-left: 0.5em;
  }
</style>
