<script lang="ts" setup>
  import {
    BulbOutlined,
    DeleteOutlined,
    EditOutlined,
    InboxOutlined,
    PlusOutlined,
    UndoOutlined,
    SearchOutlined,
  } from '@ant-design/icons-vue';
  import type { FloatButtonModel } from '@/components/Button';
  import { useRouter } from 'vue-router';
  import { App } from 'ant-design-vue';
  import ConfirmationDialog from '@/components/Modal/ConfirmAction.vue';
  import { useGlobalPluginStore } from '@/store';
  import type { GlobalPluginModel } from '@/models/GlobalPlugin';
  import { useCursorPagination, useThemeToken } from '@/utils/hooks';
  import { ResourceActions } from '@/models/utils';
  import { watchDebounced } from '@vueuse/core';
  import { storeToRefs } from 'pinia';

  const token = useThemeToken();
  const router = useRouter();
  const { notification } = App.useApp();
  const globalPluginsStore = useGlobalPluginStore();

  const {
    getGlobalPlugins,
    getIsLoadingGlobalPlugins: isLoading,
    getIsLoadingDelete: isDeleting,
    getIsFetchingMore: isFetchingMore,
    getCursor,
    getIsArchived: isArchived,
    getSearchQuery,
  } = storeToRefs(globalPluginsStore);

  const searchQuery = computed({
    get: () => getSearchQuery.value,
    set: (val: string) => globalPluginsStore.setSearchQuery(val),
  });

  const listRef = ref<{ $el: HTMLElement } | null>(null);

  const { fillContainer } = useCursorPagination({
    containerRef: listRef,
    cursor: getCursor,
    isLoading,
    isFetchingMore,
    loadMore: () => globalPluginsStore.fetchAll(false),
    distance: 50,
  });

  watchDebounced(
    searchQuery,
    async () => {
      await globalPluginsStore.fetchAll(true);
      await fillContainer();
    },
    { debounce: 300 },
  );

  const toggleShowFilter = async () => {
    globalPluginsStore.setIsArchived(!isArchived.value);
    await globalPluginsStore.fetchAll(true);
    await fillContainer();
  };

  onMounted(async () => {
    await globalPluginsStore.fetchAll(true);
    await fillContainer();
  });

  const addButton: FloatButtonModel = {
    name: 'CreatePluginButton',
    onClick: () => router.push('/settings/global-plugins/create'),
    icon: PlusOutlined,
    size: 'large',
    type: 'primary',
    status: 'activated',
    tooltip: 'Click here to create a new global plugin',
  };

  const handleEdit = (pluginId: number) => {
    router.push({ path: '/settings/global-plugins/edit', query: { pluginId } });
  };

  const pluginDeleting = ref<number[]>([]);
  const isDialogOpen = ref(false);
  const pluginIdToDelete = ref<number | null>(null);

  const showDialog = (pluginId: number) => {
    pluginIdToDelete.value = pluginId;
    isDialogOpen.value = true;
  };

  const handleDelete = async () => {
    if (!pluginIdToDelete.value) return;
    const id = pluginIdToDelete.value;
    try {
      pluginDeleting.value.push(id);
      await globalPluginsStore.delete(id);
      await fillContainer();
      notification.success({
        message: 'Success!',
        description: 'Plugin deleted successfully.',
      });
    } catch (error) {
      notification.error({
        message: 'Error!',
        description: (error as Error).message ?? 'An error occurred.',
      });
      console.error('Error deleting global plugin:', error);
    } finally {
      pluginDeleting.value = pluginDeleting.value.filter((item) => item !== id);
      isDialogOpen.value = false;
    }
  };

  const handleReactivate = async (pluginId: GlobalPluginModel['id']) => {
    try {
      await globalPluginsStore.unarchive(pluginId);
      await fillContainer();
      notification.success({
        message: 'Success!',
        description: 'Plugin reactivated successfully.',
      });
    } catch (error) {
      notification.error({
        message: 'Error!',
        description: (error as Error).message ?? 'An error occurred.',
      });
    }
  };

  const handleCancel = () => {
    isDialogOpen.value = false;
    notification.warning({
      message: 'Canceled!',
      description: 'Delete plugin was canceled.',
    });
  };

  const isButtonLoading = (itemId: number): boolean => {
    return isDeleting.value && pluginDeleting.value.includes(itemId);
  };
</script>
<template>
  <FloatingButton
    v-if="globalPluginsStore.getPermissions.includes(ResourceActions.Create)"
    :button="addButton"
  />

  <a-list
    ref="listRef"
    class="plugin-list"
    item-layout="horizontal"
    :data-source="getGlobalPlugins"
    :loading="isLoading && !isFetchingMore"
    bordered
  >
    <template #header>
      <div class="list-header">
        <a-input
          v-model:value="searchQuery"
          placeholder="Search plugins..."
          allow-clear
        >
          <template #prefix>
            <SearchOutlined />
          </template>
        </a-input>
        <a-tooltip
          placement="left"
          title="Click here to toggle between active and archived global plugins"
        >
          <a-button @click="toggleShowFilter">
            <template #icon>
              <BulbOutlined v-if="isArchived" />
              <InboxOutlined v-else />
            </template>
          </a-button>
        </a-tooltip>
      </div>
    </template>

    <template #loadMore>
      <div v-if="isFetchingMore" class="load-more-spinner">
        <a-spin />
      </div>
    </template>

    <template #renderItem="{ item }: { item: GlobalPluginModel }">
      <a-list-item class="list-items">
        <a-list-item-meta>
          <template #title>
            <div class="list-item">
              <div class="title">{{ item.pluginName }}</div>
              <div class="baseUrl">{{ item.baseUrl }}</div>
              <div v-if="!isArchived" class="buttons">
                <a-button
                  v-if="item.permissions?.includes(ResourceActions.Edit)"
                  style="margin-right: 1em"
                  title="Edit Plugin"
                  @click="handleEdit(item.id)"
                >
                  <EditOutlined />
                </a-button>
              </div>
              <div v-else class="buttons">
                <a-button
                  v-if="item.permissions?.includes(ResourceActions.Edit)"
                  style="margin-right: 1em"
                  title="Reactivate Plugin"
                  @click="handleReactivate(item.id)"
                >
                  <UndoOutlined />
                </a-button>
                <a-button
                  v-if="item.permissions?.includes(ResourceActions.Delete)"
                  :loading="isButtonLoading(item.id)"
                  :disabled="isButtonLoading(item.id)"
                  title="Delete Plugin"
                  @click="showDialog(item.id)"
                >
                  <DeleteOutlined />
                </a-button>
              </div>
            </div>
          </template>
        </a-list-item-meta>
      </a-list-item>
    </template>
  </a-list>

  <RouterView />

  <ConfirmationDialog
    :is-open="isDialogOpen"
    title="Delete confirm"
    @confirm="handleDelete"
    @cancel="handleCancel"
    @update:is-open="isDialogOpen = $event"
  >
    <p>Are you sure you want to delete this global plugin?</p>
    <span style="color: red; font-weight: bold">
      This will delete all connected project plugins and their billing
      information!
    </span>
  </ConfirmationDialog>
</template>

<style scoped>
  .plugin-list {
    margin: 1em;
    background-color: v-bind('token.colorBgElevated');
    border: none;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    overflow-y: auto;
    max-height: 95%;
  }

  .plugin-list :deep(.ant-list-header) {
    position: sticky;
    top: 0;
    z-index: 2;
    background-color: v-bind('token.colorBgElevated');
    padding: 12px 16px;
  }

  .list-header {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .load-more-spinner {
    text-align: center;
    margin: 12px 0;
    height: 32px;
    line-height: 32px;
  }

  .list-items {
    padding-top: 0.5em;
  }

  .list-item {
    display: flex;
    align-items: center;
  }

  .buttons {
    margin-left: auto;
  }

  .baseUrl {
    font-weight: normal;
    margin-left: 10px;
  }
</style>
