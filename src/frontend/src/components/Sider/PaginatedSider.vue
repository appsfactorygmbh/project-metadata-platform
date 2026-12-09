<script lang="ts" setup generic="T">
  import { computed, onMounted, ref, watch } from 'vue';
  import { useRouter } from 'vue-router';
  import { Empty } from 'ant-design-vue';
  import { PlusOutlined, SearchOutlined } from '@ant-design/icons-vue';
  import { watchDebounced } from '@vueuse/core';
  import { useThemeToken } from '@/utils/hooks';
  import { useCursorPagination } from '@/utils/hooks';

  const props = defineProps<{
    items: T[];
    getItemKey: (item: T) => string;
    getItemLabel: (item: T) => string;
    isLoading: boolean;
    isFetchingMore: boolean;
    cursor: string | null;
    canCreate: boolean;
    createLabel: string;
    createRoute: string;
    searchQuery: string;
    routerId: string;
    initialId?: string;
    fetchAll: (reset: boolean) => Promise<void>;
    fetchItem: (id: string) => Promise<void>;
    setRouterId: (id: string) => void;
  }>();

  const emit = defineEmits<{
    (e: 'update:searchQuery', value: string): void;
  }>();

  const token = useThemeToken();
  const router = useRouter();

  const collapsed = ref(false);
  const selectedKeys = ref<string[]>([]);
  const selectedId = ref('');
  const siderRef = ref<{ $el: HTMLElement } | null>(null);

  const search = computed({
    get: () => props.searchQuery,
    set: (val: string) => emit('update:searchQuery', val),
  });

  const { fillContainer, scrollToSelector } = useCursorPagination({
    containerRef: siderRef,
    cursor: computed(() => props.cursor),
    isLoading: computed(() => props.isLoading),
    isFetchingMore: computed(() => props.isFetchingMore),
    loadMore: () => props.fetchAll(false),
  });

  const syncSelected = async (id: string, scroll = false) => {
    try {
      await props.fetchItem(id);
      selectedKeys.value = [id];
      if (!scroll) return;

      while (
        !props.items.some((item) => props.getItemKey(item) === id) &&
        props.cursor
      ) {
        await props.fetchAll(false);
      }
      await scrollToSelector('.ant-menu-item-selected');
    } catch (error) {
      if ((error as Error).message === 'This action is unauthorized.') {
        router.push('/403');
      } else {
        console.error('Failed to fetch item:', error);
      }
    }
  };

  const clickTab = (id: string) => {
    selectedId.value = id;
    props.setRouterId(id);
  };

  const clearSelection = () => {
    selectedId.value = '';
  };

  watchDebounced(
    search,
    async () => {
      await props.fetchAll(true);
      await fillContainer();
    },
    { debounce: 300 },
  );

  watch(
    () => props.routerId,
    (id) => {
      if (!id) {
        if (selectedId.value) props.setRouterId(selectedId.value);
      } else {
        syncSelected(id);
      }
    },
  );

  onMounted(async () => {
    if (props.initialId) props.setRouterId(props.initialId);
    await props.fetchAll(true);
    await fillContainer();
    if (props.routerId) await syncSelected(props.routerId, true);
  });
</script>

<template>
  <a-layout class="layout">
    <a-layout-sider
      ref="siderRef"
      v-model:collapsed="collapsed"
      class="sideSlider"
      collapsible
      :width="250"
    >
      <div v-if="!collapsed" class="search-container">
        <a-input v-model:value="search" placeholder="Search" allow-clear>
          <template #prefix><SearchOutlined /></template>
        </a-input>
      </div>
      <template v-if="!isLoading">
        <a-empty
          v-if="items.length === 0 && !canCreate"
          :image="Empty.PRESENTED_IMAGE_SIMPLE"
          class="empty-state"
        />
        <a-menu
          v-model:selected-keys="selectedKeys"
          mode="inline"
          class="menuItem"
        >
          <a-menu-item
            v-if="canCreate"
            key="create-item"
            class="create-menu-item"
            @click="router.push(createRoute)"
          >
            <template #icon><PlusOutlined /></template>
            <span>{{ createLabel }}</span>
          </a-menu-item>
          <a-menu-item
            v-for="item in items"
            :key="getItemKey(item)"
            :title="getItemLabel(item)"
            @click="clickTab(getItemKey(item))"
          >
            <slot name="item" :item="item">
              <div class="menu-item-content">
                <span class="item-label">{{ getItemLabel(item) }}</span>
              </div>
            </slot>
          </a-menu-item>
        </a-menu>
        <div v-if="isFetchingMore" class="loading-spinner-container">
          <a-spin size="small" />
        </div>
      </template>
      <a-skeleton
        v-else
        active
        :paragraph="false"
        style="margin-left: 1em; width: 15em"
      />
    </a-layout-sider>
    <a-layout-content>
      <slot :clear-selection="clearSelection">
        <div class="content"><RouterView /></div>
      </slot>
    </a-layout-content>
  </a-layout>
</template>

<style scoped>
  .layout {
    height: 100vh;
  }
  .ant-layout-sider {
    background-color: v-bind('token.colorBgElevated');
    height: 90vh;
    overflow: auto;
    border-radius: 10px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  .content {
    padding: 10px;
    min-height: calc(100vh - 20px);
  }
  .ant-layout-content {
    margin: 0 16px;
  }
  :deep(.ant-layout-sider-trigger) {
    background-color: v-bind('token.colorBgElevated');
    color: white !important;
    height: 0;
  }
  .menuItem {
    background-color: v-bind('token.colorBgElevated');
  }
  .menu-item-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    overflow: hidden;
  }
  .item-label {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    flex: 1;
    min-width: 0;
  }
  :deep(.ant-menu-title-content) {
    display: flex;
    overflow: hidden;
  }
  .loading-spinner-container {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 16px 0;
    background-color: v-bind('token.colorBgElevated');
  }
  .search-container {
    padding: 12px 12px 8px;
    width: 100%;
    box-sizing: border-box;
    position: sticky;
    top: 0;
    z-index: 1;
    background-color: v-bind('token.colorBgElevated');
  }
  .search-container :deep(.ant-input-affix-wrapper) {
    width: 100%;
    box-sizing: border-box;
  }
</style>
