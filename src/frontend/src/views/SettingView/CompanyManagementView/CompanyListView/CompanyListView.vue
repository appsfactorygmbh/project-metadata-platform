<script lang="ts" setup>
  import { inject } from 'vue';
  import { storeToRefs } from 'pinia';
  import {
    companyRoutingSymbol,
    companyStoreSymbol,
  } from '@/store/injectionSymbols';
  import { ResourceActions } from '@/models/utils';
  import PaginatedSider from '@/components/Sider/PaginatedSider.vue';

  const companyStore = inject(companyStoreSymbol)!;
  const { routerCompanyId, setCompanyId } = inject(companyRoutingSymbol)!;
  const {
    getIsLoadingCompanies,
    getCompanies,
    getCursor,
    getIsFetchingMore,
    getSearchQuery,
  } = storeToRefs(companyStore);
</script>

<template>
  <PaginatedSider
    :items="getCompanies"
    :get-item-key="(company) => String(company.id)"
    :get-item-label="(company) => company.companyName"
    :is-loading="getIsLoadingCompanies"
    :is-fetching-more="getIsFetchingMore"
    :cursor="getCursor"
    :can-create="companyStore.getPermissions.includes(ResourceActions.Create)"
    create-label="Create Company"
    create-route="/settings/company-management/create"
    :search-query="getSearchQuery"
    :router-id="routerCompanyId"
    :initial-id="
      companyStore.getCompany?.id != undefined
        ? String(companyStore.getCompany.id)
        : undefined
    "
    :fetch-all="(reset) => companyStore.fetchAll(reset)"
    :fetch-item="(id) => companyStore.fetch(Number(id))"
    :set-router-id="setCompanyId"
    @update:search-query="companyStore.setSearchQuery"
  />
</template>
