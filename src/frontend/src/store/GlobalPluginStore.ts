import type {
  CreateGlobalPluginModel,
  GlobalPluginListModel,
  GlobalPluginModel,
  PatchGlobalPluginModel,
} from '@/models/GlobalPlugin';
import { type PiniaStore, useStore } from 'pinia-generic';
import type { ApiStore } from './ApiStore';
import { PluginsApi } from '@/api/generated';
import { useApiStore } from './ApiStore';
import { piniaInstance } from './piniaInstance';
import type { Pinia } from 'pinia';
import type { ResourceActions } from '@/models/utils';

type StoreState = {
  globalPlugins: GlobalPluginModel[];
  isLoadingGlobalPlugins: boolean;
  isLoadingDelete: boolean;
  removedSuccessfully: boolean;
  cursor: string | null;
  isFetchingMore: boolean;
  limit: number | undefined;
  isArchived: boolean;
  searchQuery: string;
};

type StoreActions = {
  refreshAuth: () => void;
  setSearchQuery: (query: string) => void;
  fetchAll: (reset?: boolean) => Promise<void>;
  fetchPage: (params?: {
    name?: string;
    isArchived?: boolean;
    cursor?: string | null;
    limit?: number;
  }) => Promise<GlobalPluginListModel>;
  setCursor: (cursor: string | null) => void;
  setFetchingMore: (status: boolean) => void;
  setIsArchived: (status: boolean) => void;
  fetch: (pluginId: number) => Promise<GlobalPluginModel | undefined>;
  create: (plugin: CreateGlobalPluginModel) => Promise<void>;
  update: (
    pluginId: GlobalPluginModel['id'],
    payload: PatchGlobalPluginModel,
  ) => Promise<GlobalPluginModel>;
  delete: (pluginId: GlobalPluginModel['id']) => Promise<void>;
  findPlugin: (
    id: GlobalPluginModel['id'],
  ) => Promise<GlobalPluginModel | null>;
  setGlobalPlugins: (globalPlugins: GlobalPluginModel[]) => void;
  setLoadingGlobalPlugins: (status: boolean) => void;
  setLoadingDelete: (status: boolean) => void;
  setRemovedSuccessfully: (status: boolean) => void;
  archive: (pluginId: GlobalPluginModel['id']) => Promise<void>;
  unarchive: (pluginId: GlobalPluginModel['id']) => Promise<void>;
};

type StoreGetters = {
  getGlobalPlugins: () => GlobalPluginModel[];
  getPermissions: () => ResourceActions[];
  getIsLoadingGlobalPlugins: () => boolean;
  getIsLoadingDelete: () => boolean;
  getRemovedSuccessfully: () => boolean;
  getCursor: () => string | null;
  getIsFetchingMore: () => boolean;
  getIsArchived: () => boolean;
  getSearchQuery: () => string;
};

type Store = PiniaStore<'globalPlugin', StoreState, StoreGetters, StoreActions>;

export const useGlobalPluginStore = (pinia: Pinia = piniaInstance): Store => {
  return useStore<Store, ApiStore<PluginsApi>>(
    'globalPlugin',
    {
      state: {
        globalPlugins: [],
        isLoadingGlobalPlugins: false,
        isLoadingDelete: false,
        removedSuccessfully: true,
        cursor: null,
        searchQuery: '',
        isFetchingMore: false,
        limit: Number(import.meta.env.VITE_LIST_PAGINATION_LIMIT) || undefined,
        isArchived: false,
      },

      getters: {
        getGlobalPlugins(): GlobalPluginModel[] {
          return this.globalPlugins;
        },
        getIsLoadingGlobalPlugins(): boolean {
          return this.isLoadingGlobalPlugins;
        },
        getIsLoadingDelete(): boolean {
          return this.isLoadingDelete;
        },
        getRemovedSuccessfully(): boolean {
          return this.removedSuccessfully;
        },
        getPermissions(): ResourceActions[] {
          return this.permissions;
        },
        getCursor(): string | null {
          return this.cursor;
        },
        getIsFetchingMore(): boolean {
          return this.isFetchingMore;
        },
        getIsArchived(): boolean {
          return this.isArchived;
        },
        getSearchQuery(): string {
          return this.searchQuery;
        },
      },

      actions: {
        refreshAuth(): void {
          this.initApi();
        },
        setSearchQuery(query: string) {
          this.searchQuery = query;
        },
        setGlobalPlugins(globalPlugins: GlobalPluginModel[]): void {
          this.globalPlugins = globalPlugins;
        },
        setLoadingGlobalPlugins(status: boolean): void {
          this.isLoadingGlobalPlugins = status;
        },
        setLoadingDelete(status: boolean): void {
          this.isLoadingDelete = status;
        },
        setRemovedSuccessfully(status: boolean): void {
          this.removedSuccessfully = status;
        },
        setCursor(cursor: string | null) {
          this.cursor = cursor;
        },
        setFetchingMore(status: boolean) {
          this.isFetchingMore = status;
        },
        setIsArchived(status: boolean) {
          this.isArchived = status;
        },
        async findPlugin(id: GlobalPluginModel['id']) {
          let plugin =
            this.globalPlugins.find((plugin) => plugin.id === id) ?? null;
          if (!plugin) plugin = (await this.fetch(id)) ?? null;
          return plugin;
        },

        async fetchAll(reset = true) {
          try {
            if (reset) {
              this.setLoadingGlobalPlugins(true);
              this.setCursor(null);
              this.setGlobalPlugins([]);
            } else {
              this.setFetchingMore(true);
            }

            const trimmedName = this.searchQuery.trim();
            const payload: {
              limit: number | undefined;
              cursor?: string;
              isArchived: boolean;
              name?: string;
            } = {
              limit: this.limit,
              isArchived: this.isArchived,
              ...(trimmedName ? { name: trimmedName } : {}),
            };
            if (!reset && this.cursor) {
              payload.cursor = this.cursor;
            }

            const pluginsGet: GlobalPluginListModel = await this.callApi(
              'pluginsGet',
              payload,
            );

            if (reset) {
              this.setGlobalPlugins(pluginsGet.resources);
            } else {
              this.setGlobalPlugins([
                ...this.globalPlugins,
                ...pluginsGet.resources,
              ]);
            }

            this.setPermissions(pluginsGet.permissions);
            this.setCursor(pluginsGet.cursor ?? null);
          } finally {
            this.setLoadingGlobalPlugins(false);
            this.setFetchingMore(false);
          }
        },
        async fetchPage(params?: {
          name?: string;
          isArchived?: boolean;
          cursor?: string | null;
          limit?: number;
        }): Promise<GlobalPluginListModel> {
          const trimmedName = params?.name?.trim();
          return this.callApi('pluginsGet', {
            limit: params?.limit ?? this.limit,
            ...(trimmedName ? { name: trimmedName } : {}),
            ...(params?.isArchived !== undefined
              ? { isArchived: params.isArchived }
              : {}),
            ...(params?.cursor ? { cursor: params.cursor } : {}),
          });
        },

        async fetch(pluginId: number) {
          try {
            this.setLoadingGlobalPlugins(true);
            const pluginGet = await this.callApi('pluginsPluginIdGet', {
              pluginId: pluginId,
            });
            return pluginGet;
          } finally {
            this.setLoadingGlobalPlugins(false);
          }
        },

        async delete(pluginId: number) {
          this.setLoadingDelete(true);
          this.setRemovedSuccessfully(false);
          await this.callApi('pluginsPluginIdDelete', {
            pluginId,
          })
            .catch(() => {
              this.setRemovedSuccessfully(false);
            })
            .finally(() => {
              this.setRemovedSuccessfully(true);
              this.setLoadingDelete(false);
            });
        },

        async create(plugin) {
          console.log('creating plugin in store', plugin);
          try {
            const response = await this.callApi('pluginsPut', {
              createPluginRequest: {
                ...plugin,
                baseUrl: plugin.baseUrl ?? '',
              },
            });
            if (response) {
              this.fetchAll(true);
            }
          } finally {
            this.setLoadingGlobalPlugins(false);
          }
        },

        async update(
          pluginId: GlobalPluginModel['id'],
          payload: PatchGlobalPluginModel | { isArchived: boolean },
        ) {
          try {
            const response = await this.callApi('pluginsPluginIdPatch', {
              pluginId,
              patchGlobalPluginRequest: {
                ...payload,
              },
            });
            if (response) {
              this.fetchAll(true);
              return response;
            } else {
              throw new Error('Failed to update global plugin');
            }
          } catch (err) {
            console.error('Error updating global plugin:', err);
            throw err;
          }
        },
        async archive(pluginId: GlobalPluginModel['id']) {
          this.setLoadingDelete(true);
          this.setRemovedSuccessfully(false);
          const plugin = await this.findPlugin(pluginId);
          if (!plugin) {
            this.setRemovedSuccessfully(false);
            throw new Error(`Plugin with id ${pluginId} not found`);
          }
          await this.update(plugin.id, {
            isArchived: true,
          }).catch((e) => {
            this.setRemovedSuccessfully(false);
            throw e;
          });
          this.setRemovedSuccessfully(true);
          this.setLoadingDelete(false);
          this.fetchAll(true);
        },

        async unarchive(pluginId: GlobalPluginModel['id']) {
          this.setLoadingGlobalPlugins(true);
          const plugin = await this.findPlugin(pluginId);
          if (!plugin) throw new Error(`Plugin with id ${pluginId} not found`);
          await this.update(plugin.id, {
            isArchived: false,
          });
          this.setLoadingGlobalPlugins(false);
          this.fetchAll(true);
        },
      },
    },
    useApiStore(PluginsApi, pinia),
  )(pinia);
};

type GlobalPluginStore = ReturnType<typeof useGlobalPluginStore>;
export type { GlobalPluginStore };
