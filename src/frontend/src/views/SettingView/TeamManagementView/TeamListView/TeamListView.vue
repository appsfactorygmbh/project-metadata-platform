<script lang="ts" setup>
  import { inject } from 'vue';
  import { storeToRefs } from 'pinia';
  import { teamRoutingSymbol, teamStoreSymbol } from '@/store/injectionSymbols';
  import { ResourceActions } from '@/models/utils';
  import PaginatedSider from '@/components/Sider/PaginatedSider.vue';

  const teamStore = inject(teamStoreSymbol)!;
  const { routerTeamId, setTeamId } = inject(teamRoutingSymbol)!;
  const {
    getIsLoadingTeams,
    getTeams,
    getCursor,
    getIsFetchingMore,
    getSearchQuery,
  } = storeToRefs(teamStore);
</script>

<template>
  <PaginatedSider
    :items="getTeams"
    :get-item-key="(team) => String(team.id)"
    :get-item-label="(team) => team.teamName"
    :is-loading="getIsLoadingTeams"
    :is-fetching-more="getIsFetchingMore"
    :cursor="getCursor"
    :can-create="teamStore.getPermissions.includes(ResourceActions.Create)"
    create-label="Create Team"
    create-route="/settings/team-management/create"
    :search-query="getSearchQuery"
    :router-id="routerTeamId"
    :initial-id="
      teamStore.getTeam?.id != undefined
        ? String(teamStore.getTeam.id)
        : undefined
    "
    :fetch-all="(reset) => teamStore.fetchAll(reset)"
    :fetch-item="(id) => teamStore.fetch(Number(id))"
    :set-router-id="setTeamId"
    @update:search-query="teamStore.setSearchQuery"
  />
</template>
