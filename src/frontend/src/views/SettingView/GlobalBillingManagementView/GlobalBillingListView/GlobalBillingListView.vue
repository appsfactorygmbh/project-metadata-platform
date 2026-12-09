<script lang="ts" setup>
  import { inject } from 'vue';
  import { storeToRefs } from 'pinia';
  import {
    globalBillingRoutingSymbol,
    globalBillingStoreSymbol,
  } from '@/store/injectionSymbols';
  import { ResourceActions } from '@/models/utils';
  import PaginatedSider from '@/components/Sider/PaginatedSider.vue';

  const globalBillingStore = inject(globalBillingStoreSymbol)!;
  const { routerGlobalBillingId, setGlobalBillingId } = inject(
    globalBillingRoutingSymbol,
  )!;
  const {
    getIsLoadingGlobalBillingList,
    getGlobalBillingList,
    getCursor,
    getIsFetchingMore,
    getSearchQuery,
  } = storeToRefs(globalBillingStore);
</script>

<template>
  <PaginatedSider
    :items="getGlobalBillingList"
    :get-item-key="(billing) => String(billing.id)"
    :get-item-label="(billing) => billing.billingKind"
    :is-loading="getIsLoadingGlobalBillingList"
    :is-fetching-more="getIsFetchingMore"
    :cursor="getCursor"
    :can-create="
      globalBillingStore.getPermissions.includes(ResourceActions.Create)
    "
    create-label="Create Billing"
    create-route="/settings/global-billing-management/create"
    :search-query="getSearchQuery"
    :router-id="routerGlobalBillingId"
    :initial-id="
      globalBillingStore.getGlobalBilling?.id != undefined
        ? String(globalBillingStore.getGlobalBilling.id)
        : undefined
    "
    :fetch-all="(reset) => globalBillingStore.fetchAll(reset)"
    :fetch-item="(id) => globalBillingStore.fetch(Number(id))"
    :set-router-id="setGlobalBillingId"
    @update:search-query="globalBillingStore.setSearchQuery"
  />
</template>
