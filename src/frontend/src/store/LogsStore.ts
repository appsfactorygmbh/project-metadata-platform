import type { LogEntryModel, LogListModel } from '@/models/Log/LogEntryModel';
import { type Pinia } from 'pinia';
import { type PiniaStore, useStore } from 'pinia-generic';
import { piniaInstance } from './piniaInstance';
import { type ApiStore, useApiStore } from './ApiStore';
import { LogsApi } from '@/api/generated';

type StoreState = {
  globalLogEntries: LogEntryModel[];
  isLoadingGlobalLogs: boolean;
  loadedGlobalLogsSuccessfully: boolean;
  isFetchingMore: boolean;
  cursor: string | null;
  limit: number | undefined;
  searchQuery: string;
  startDate: Date | undefined;
  endDate: Date | undefined;
};

type StoreActions = {
  refreshAuth: () => void;
  fetchAll: (reset?: boolean) => Promise<void>;
  fetchPage: (params?: {
    search?: string;
    cursor?: string | null;
    limit?: number;
  }) => Promise<LogListModel>;
  setSearchQuery: (query: string) => void;
  setDateRange: (startDate?: Date, endDate?: Date) => void;
  setCursor: (cursor: string | null) => void;
  setFetchingMore: (status: boolean) => void;
  setGlobalLogs: (globalLogEntries: LogEntryModel[]) => void;
  setIsLoadingGlobalLogs: (isLoading: boolean) => void;
  setLoadedGlobalLogsSuccessfully: (state: boolean) => void;
};

type StoreGetters = {
  getGlobalLogs: () => LogEntryModel[];
  getIsLoadingGlobalLogs: () => boolean;
  getLoadedGlobalLogsSuccessfully: () => boolean;
  getIsFetchingMore: () => boolean;
  getCursor: () => string | null;
  getSearchQuery: () => string;
  getStartDate: () => Date | undefined;
  getEndDate: () => Date | undefined;
};

type Store = PiniaStore<'logs', StoreState, StoreGetters, StoreActions>;

export const useLogsStore = (pinia: Pinia = piniaInstance): Store => {
  return useStore<Store, ApiStore<LogsApi>>(
    'logs',
    {
      state: {
        globalLogEntries: [],
        isLoadingGlobalLogs: false,
        loadedGlobalLogsSuccessfully: false,
        isFetchingMore: false,
        cursor: null,
        limit: Number(import.meta.env.VITE_LOG_PAGINATION_LIMIT) || undefined,
        searchQuery: '',
        startDate: undefined,
        endDate: undefined,
      },
      getters: {
        getGlobalLogs(): LogEntryModel[] {
          return this.globalLogEntries;
        },
        getIsLoadingGlobalLogs(): boolean {
          return this.isLoadingGlobalLogs;
        },
        getLoadedGlobalLogsSuccessfully(): boolean {
          return this.loadedGlobalLogsSuccessfully;
        },
        getIsFetchingMore(): boolean {
          return this.isFetchingMore;
        },
        getCursor(): string | null {
          return this.cursor;
        },
        getSearchQuery(): string {
          return this.searchQuery;
        },
        getStartDate(): Date | undefined {
          return this.startDate;
        },
        getEndDate(): Date | undefined {
          return this.endDate;
        },
      },
      actions: {
        refreshAuth(): void {
          this.initApi();
        },
        setSearchQuery(query: string): void {
          this.searchQuery = query;
        },
        setDateRange(startDate?: Date, endDate?: Date): void {
          this.startDate = startDate;
          this.endDate = endDate;
        },
        setCursor(cursor: string | null): void {
          this.cursor = cursor;
        },
        setFetchingMore(status: boolean): void {
          this.isFetchingMore = status;
        },
        setGlobalLogs(globalLogEntries: LogEntryModel[]): void {
          this.globalLogEntries = globalLogEntries;
        },
        setIsLoadingGlobalLogs(isLoading: boolean): void {
          this.isLoadingGlobalLogs = isLoading;
        },
        setLoadedGlobalLogsSuccessfully(state: boolean): void {
          this.loadedGlobalLogsSuccessfully = state;
        },

        async fetchAll(reset = true): Promise<void> {
          try {
            if (reset) {
              this.setIsLoadingGlobalLogs(true);
              this.setLoadedGlobalLogsSuccessfully(false);
              this.setCursor(null);
              this.setGlobalLogs([]);
            } else {
              this.setFetchingMore(true);
            }

            const trimmedSearch = this.searchQuery.trim();
            const logs: LogListModel = await this.callApi('logsGet', {
              limit: this.limit,
              ...(trimmedSearch ? { search: trimmedSearch } : {}),
              ...(this.startDate ? { startDate: this.startDate } : {}),
              ...(this.endDate ? { endDate: this.endDate } : {}),
              ...(!reset && this.cursor ? { cursor: this.cursor } : {}),
            });

            const resources = logs.resources ?? [];
            this.setGlobalLogs(
              reset ? resources : [...this.globalLogEntries, ...resources],
            );
            this.setCursor(logs.cursor ?? null);
            this.setLoadedGlobalLogsSuccessfully(true);
          } catch (e) {
            console.error('fetchAll logs failed:', e);
            this.setLoadedGlobalLogsSuccessfully(false);
          } finally {
            this.setIsLoadingGlobalLogs(false);
            this.setFetchingMore(false);
          }
        },
        async fetchPage(params?: {
          search?: string;
          cursor?: string | null;
          limit?: number;
        }): Promise<LogListModel> {
          const trimmedSearch = params?.search?.trim();
          return this.callApi('logsGet', {
            limit: params?.limit ?? this.limit,
            ...(trimmedSearch ? { search: trimmedSearch } : {}),
            ...(params?.cursor ? { cursor: params.cursor } : {}),
          });
        },
      },
    },
    useApiStore(LogsApi, pinia),
  )(pinia);
};

type LogsStore = ReturnType<typeof useLogsStore>;
export type { LogsStore };
