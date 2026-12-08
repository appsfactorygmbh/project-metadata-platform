<script lang="ts" setup>
  import { inject } from 'vue';
  import { storeToRefs } from 'pinia';
  import {
    departmentRoutingSymbol,
    departmentStoreSymbol,
  } from '@/store/injectionSymbols';
  import { ResourceActions } from '@/models/utils';
  import PaginatedSider from '@/components/Sider/PaginatedSider.vue';

  const departmentStore = inject(departmentStoreSymbol)!;
  const { routerDepartmentId, setDepartmentId } = inject(
    departmentRoutingSymbol,
  )!;
  const {
    getIsLoadingDepartments,
    getDepartments,
    getCursor,
    getIsFetchingMore,
    getSearchQuery,
  } = storeToRefs(departmentStore);
</script>

<template>
  <PaginatedSider
    :items="getDepartments"
    :get-item-key="(department) => String(department.id)"
    :get-item-label="(department) => department.departmentName"
    :is-loading="getIsLoadingDepartments"
    :is-fetching-more="getIsFetchingMore"
    :cursor="getCursor"
    :can-create="
      departmentStore.getPermissions.includes(ResourceActions.Create)
    "
    create-label="Create Department"
    create-route="/settings/department-management/create"
    :search-query="getSearchQuery"
    :router-id="routerDepartmentId"
    :initial-id="
      departmentStore.getDepartment?.id != undefined
        ? String(departmentStore.getDepartment.id)
        : undefined
    "
    :fetch-all="(reset) => departmentStore.fetchAll(reset)"
    :fetch-item="(id) => departmentStore.fetch(Number(id))"
    :set-router-id="setDepartmentId"
    @update:search-query="departmentStore.setSearchQuery"
  />
</template>
