<script lang="ts" setup>
  import { inject } from 'vue';
  import { storeToRefs } from 'pinia';
  import {
    apiTokenRoutingSymbol,
    apiTokenStoreSymbol,
  } from '@/store/injectionSymbols';
  import { ResourceActions } from '@/models/utils';
  import PaginatedSider from '@/components/Sider/PaginatedSider.vue';

  const apiTokenStore = inject(apiTokenStoreSymbol)!;
  const { routerApiTokenId, setApiTokenId } = inject(apiTokenRoutingSymbol)!;
  const {
    getIsLoading,
    getApiTokens,
    getCursor,
    getIsFetchingMore,
    getSearchQuery,
  } = storeToRefs(apiTokenStore);
</script>

<template>
  <PaginatedSider
    :items="getApiTokens"
    :get-item-key="(token) => String(token.id)"
    :get-item-label="(token) => token.name"
    :is-loading="getIsLoading"
    :is-fetching-more="getIsFetchingMore"
    :cursor="getCursor"
    :can-create="apiTokenStore.getPermissions.includes(ResourceActions.Create)"
    create-label="Create API-Token"
    create-route="/settings/api-token-management/create"
    :search-query="getSearchQuery"
    :router-id="routerApiTokenId"
    :initial-id="
      apiTokenStore.getApiToken?.id != undefined
        ? String(apiTokenStore.getApiToken.id)
        : undefined
    "
    :fetch-all="(reset) => apiTokenStore.fetchAll(reset)"
    :fetch-item="(id) => apiTokenStore.fetchApiToken(Number(id))"
    :set-router-id="setApiTokenId"
    @update:search-query="apiTokenStore.setSearchQuery"
  />
</template>
