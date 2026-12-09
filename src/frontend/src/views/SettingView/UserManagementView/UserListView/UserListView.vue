<script lang="ts" setup>
  import { inject } from 'vue';
  import { storeToRefs } from 'pinia';
  import { userRoutingSymbol, userStoreSymbol } from '@/store/injectionSymbols';
  import { ResourceActions } from '@/models/utils';
  import PaginatedSider from '@/components/Sider/PaginatedSider.vue';
  import type { UserListModel } from '@/models/User';

  const userStore = inject(userStoreSymbol)!;
  const { routerUserId, setUserId } = inject(userRoutingSymbol)!;
  const {
    getIsLoading,
    getUsers,
    getCursor,
    getIsFetchingMore,
    getSearchQuery,
  } = storeToRefs(userStore);
  const getNameFromEmail = (email: string) => email.split('@')[0];
</script>

<template>
  <PaginatedSider
    :items="getUsers"
    :get-item-key="(user: UserListModel) => user.externalId"
    :get-item-label="(user: UserListModel) => getNameFromEmail(user.userName)"
    :is-loading="getIsLoading"
    :is-fetching-more="getIsFetchingMore"
    :cursor="getCursor"
    :can-create="userStore.getPermissions.includes(ResourceActions.Create)"
    create-label="Create User"
    create-route="/settings/user-management/create"
    :search-query="getSearchQuery"
    :router-id="routerUserId"
    :initial-id="userStore.getUser?.externalId"
    :fetch-all="(reset: boolean | undefined) => userStore.fetchAll(reset)"
    :fetch-item="(id: string) => userStore.fetchUser(id)"
    :set-router-id="setUserId"
    @update:search-query="userStore.setSearchQuery"
  >
    <template #item="{ item }">
      <div class="menu-item-content">
        <span class="user-name">{{ getNameFromEmail(item.userName) }}</span>
        <a-tag v-if="item.isScimProvisioned" color="blue" class="scim-tag">
          SCIM
        </a-tag>
      </div>
    </template>
  </PaginatedSider>
</template>
<style scoped>
  .menu-item-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    min-width: 0;
    overflow: hidden;
  }

  .user-name {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    flex: 1;
    min-width: 0;
  }

  .scim-tag {
    flex-shrink: 0;
    margin-left: 8px;
    margin-right: 0;
    font-size: 10px;
    line-height: 16px;
    height: 18px;
  }
</style>
