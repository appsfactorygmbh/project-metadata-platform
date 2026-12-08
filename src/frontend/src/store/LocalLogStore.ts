import type { LogEntryModel } from '@/models/Log';
import { type Pinia } from 'pinia';
import { type PiniaStore, useStore } from 'pinia-generic';
import { piniaInstance } from './piniaInstance';
import { type ApiStore, useApiStore } from './ApiStore';
import { LogsApi } from '@/api/generated';
import type { LogListModel } from '@/models/Log/LogEntryModel';

type StoreState = {
  localLog: LogEntryModel[];
  isLoadingLocalLog: boolean;
  isFetchingMore: boolean;
  cursor: string | null;
  limit: number | undefined;
  projectId: number | null;
};

type StoreActions = {
  refreshAuth: () => void;
  setLocalLogs: (localLog: LogEntryModel[]) => void;
  setIsLoadingLocalLog: (isLoading: boolean) => void;
  setCursor: (cursor: string | null) => void;
  setFetchingMore: (status: boolean) => void;
  fetch: (projectId: number) => Promise<void>;
  fetchAll: (reset?: boolean) => Promise<void>;
};

type StoreGetters = {
  getLocalLog: () => LogEntryModel[];
  getIsLoadingLocalLog: () => boolean;
  getIsFetchingMore: () => boolean;
  getCursor: () => string | null;
};

type Store = PiniaStore<'localLogs', StoreState, StoreGetters, StoreActions>;

export const useLocalLogStore = (pinia: Pinia = piniaInstance): Store => {
  return useStore<Store, ApiStore<LogsApi>>(
    'localLogs',
    {
      state: {
        localLog: [],
        isLoadingLocalLog: false,
        isFetchingMore: false,
        cursor: null,
        limit: Number(import.meta.env.VITE_LOG_PAGINATION_LIMIT) || undefined,
        projectId: null,
      },
      getters: {
        getLocalLog(): LogEntryModel[] {
          return this.localLog;
        },
        getIsLoadingLocalLog(): boolean {
          return this.isLoadingLocalLog;
        },
        getIsFetchingMore(): boolean {
          return this.isFetchingMore;
        },
        getCursor(): string | null {
          return this.cursor;
        },
      },
      actions: {
        refreshAuth(): void {
          this.initApi();
        },
        setLocalLogs(localLog: LogEntryModel[]): void {
          this.localLog = localLog;
        },
        setIsLoadingLocalLog(isLoading: boolean): void {
          this.isLoadingLocalLog = isLoading;
        },
        setCursor(cursor: string | null): void {
          this.cursor = cursor;
        },
        setFetchingMore(status: boolean): void {
          this.isFetchingMore = status;
        },

        async fetch(projectId: number): Promise<void> {
          this.projectId = projectId;
          await this.fetchAll(true);
        },

        async fetchAll(reset = true): Promise<void> {
          if (this.projectId == null) return;
          try {
            if (reset) {
              this.setIsLoadingLocalLog(true);
              this.setCursor(null);
              this.setLocalLogs([]);
            } else {
              this.setFetchingMore(true);
            }

            const logs: LogListModel = await this.callApi('logsGet', {
              projectId: this.projectId,
              limit: this.limit,
              ...(!reset && this.cursor ? { cursor: this.cursor } : {}),
            });

            const resources = logs.resources ?? [];
            this.setLocalLogs(
              reset ? resources : [...this.localLog, ...resources],
            );
            this.setCursor(logs.cursor ?? null);
          } catch {
            if (reset) this.setLocalLogs([]);
          } finally {
            this.setIsLoadingLocalLog(false);
            this.setFetchingMore(false);
          }
        },
      },
    },
    useApiStore(LogsApi, pinia),
  )(pinia);
};

type LocalLogStore = ReturnType<typeof useLocalLogStore>;
export type { LocalLogStore };
