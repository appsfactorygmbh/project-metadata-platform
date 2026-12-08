<script lang="ts" setup>
  import { inject } from 'vue';
  import { storeToRefs } from 'pinia';
  import {
    businessUnitRoutingSymbol,
    businessUnitStoreSymbol,
  } from '@/store/injectionSymbols';
  import { ResourceActions } from '@/models/utils';
  import PaginatedSider from '@/components/Sider/PaginatedSider.vue';

  const businessUnitStore = inject(businessUnitStoreSymbol)!;
  const { routerBusinessUnitId, setBusinessUnitId } = inject(
    businessUnitRoutingSymbol,
  )!;
  const {
    getIsLoadingBusinessUnits,
    getBusinessUnits,
    getCursor,
    getIsFetchingMore,
    getSearchQuery,
  } = storeToRefs(businessUnitStore);
</script>

<template>
  <PaginatedSider
    :items="getBusinessUnits"
    :get-item-key="(bu) => String(bu.id)"
    :get-item-label="(bu) => bu.businessUnitName"
    :is-loading="getIsLoadingBusinessUnits"
    :is-fetching-more="getIsFetchingMore"
    :cursor="getCursor"
    :can-create="
      businessUnitStore.getPermissions.includes(ResourceActions.Create)
    "
    create-label="Create Business Unit"
    create-route="/settings/business-unit-management/create"
    :search-query="getSearchQuery"
    :router-id="routerBusinessUnitId"
    :initial-id="
      businessUnitStore.getBusinessUnit?.id != undefined
        ? String(businessUnitStore.getBusinessUnit.id)
        : undefined
    "
    :fetch-all="(reset) => businessUnitStore.fetchAll(reset)"
    :fetch-item="(id) => businessUnitStore.fetch(Number(id))"
    :set-router-id="setBusinessUnitId"
    @update:search-query="businessUnitStore.setSearchQuery"
  />
</template>
