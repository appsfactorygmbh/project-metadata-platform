<script lang="ts" setup>
  import { inject } from 'vue';
  import { storeToRefs } from 'pinia';
  import {
    officeLocationRoutingSymbol,
    officeLocationStoreSymbol,
  } from '@/store/injectionSymbols';
  import { ResourceActions } from '@/models/utils';
  import PaginatedSider from '@/components/Sider/PaginatedSider.vue';

  const officeLocationStore = inject(officeLocationStoreSymbol)!;
  const { routerOfficeLocationId, setOfficeLocationId } = inject(
    officeLocationRoutingSymbol,
  )!;
  const {
    getIsLoadingOfficeLocations,
    getOfficeLocations,
    getCursor,
    getIsFetchingMore,
    getSearchQuery,
  } = storeToRefs(officeLocationStore);
</script>

<template>
  <PaginatedSider
    :items="getOfficeLocations"
    :get-item-key="(officeLocation) => String(officeLocation.id)"
    :get-item-label="(officeLocation) => officeLocation.officeLocationName"
    :is-loading="getIsLoadingOfficeLocations"
    :is-fetching-more="getIsFetchingMore"
    :cursor="getCursor"
    :can-create="
      officeLocationStore.getPermissions.includes(ResourceActions.Create)
    "
    create-label="Create Office Location"
    create-route="/settings/office-location-management/create"
    :search-query="getSearchQuery"
    :router-id="routerOfficeLocationId"
    :initial-id="
      officeLocationStore.getOfficeLocation?.id != undefined
        ? String(officeLocationStore.getOfficeLocation.id)
        : undefined
    "
    :fetch-all="(reset) => officeLocationStore.fetchAll(reset)"
    :fetch-item="(id) => officeLocationStore.fetch(Number(id))"
    :set-router-id="setOfficeLocationId"
    @update:search-query="officeLocationStore.setSearchQuery"
  />
</template>
