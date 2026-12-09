import type {
  ApiTokenListModel,
  ApiTokenModel,
  CreateApiTokenModel,
} from '@/models/ApiToken';
import { type Pinia } from 'pinia';
import { type PiniaStore, useStore } from 'pinia-generic';
import { piniaInstance } from './piniaInstance';
import { type ApiStore, useApiStore } from './ApiStore';
import type { ResourceActions } from '@/models/utils';
import { AuthApi } from '@/api/generated';

type StoreState = {
  apiTokens: ApiTokenModel[];
  apiToken: ApiTokenModel | null;
  tokenValue: string | null | undefined;
  hasTokenValue: boolean;
  isLoading: boolean;
  isLoadingCreate: boolean;
  isLoadingApiToken: boolean;
  isLoadingApiTokens: boolean;
  isLoadingDelete: boolean;
  isLoadingRegenerate: boolean;
  createdSuccessfully: boolean;
  removedSuccessfully: boolean;
  regeneratedSuccessfully: boolean;
  cursor: string | null;
  isFetchingMore: boolean;
  limit: number | undefined;
  searchQuery: string;
};

type StoreGetters = {
  getApiTokens: () => ApiTokenModel[];
  getApiToken: () => ApiTokenModel | null;
  getTokenValue: () => string | null | undefined;
  getHasTokenValue: () => boolean;
  getPermissions: () => ResourceActions[];
  getIsLoading: () => boolean;
  getIsLoadingCreate: () => boolean;
  getIsLoadingApiToken: () => boolean;
  getIsLoadingApiTokens: () => boolean;
  getIsLoadingDelete: () => boolean;
  getIsLoadingRegenerate: () => boolean;
  getCreatedSuccessfully: () => boolean;
  getRemovedSuccessfully: () => boolean;
  getRegeneratedSuccessfully: () => boolean;
  getCursor: () => string | null;
  getIsFetchingMore: () => boolean;
  getSearchQuery: () => string;
};

type StoreActions = {
  refreshAuth: () => void;
  setApiTokens: (apiTokens: ApiTokenModel[]) => void;
  setApiToken: (apiToken: ApiTokenModel | null) => void;
  setTokenValue: (tokenValue: string | null | undefined) => void;
  setIsLoading: (isLoading: boolean) => void;
  setIsLoadingCreate: (isLoadingCreate: boolean) => void;
  setIsLoadingApiToken: (isLoadingApiToken: boolean) => void;
  setIsLoadingApiTokens: (isLoadingApiTokens: boolean) => void;
  setIsLoadingDelete: (isLoadingDelete: boolean) => void;
  setIsLoadingRegenerate: (isLoadingRegenerate: boolean) => void;
  setCreatedSuccessfully: (createdSuccessfully: boolean) => void;
  setRemovedSuccessfully: (removedSuccessfully: boolean) => void;
  setRegeneratedSuccessfully: (regeneratedSuccessfully: boolean) => void;
  setSearchQuery: (query: string) => void;
  fetchAll: (reset?: boolean) => Promise<void>;
  fetchPage: (params?: {
    name?: string;
    cursor?: string | null;
    limit?: number;
  }) => Promise<ApiTokenListModel>;
  setCursor: (cursor: string | null) => void;
  setFetchingMore: (status: boolean) => void;
  fetchApiToken: (tokenId: number) => Promise<void>;
  create: (newToken: CreateApiTokenModel) => Promise<number>;
  regenerate: (tokenId: ApiTokenModel['id']) => Promise<number>;
  delete: (tokenId: ApiTokenModel['id']) => Promise<void>;
};

type Store = PiniaStore<'apiToken', StoreState, StoreGetters, StoreActions>;

export const useApiTokenStore = (pinia: Pinia = piniaInstance): Store => {
  return useStore<Store, ApiStore<AuthApi>>(
    'apiToken',
    {
      state: {
        apiTokens: [],
        apiToken: null,
        tokenValue: null,
        hasTokenValue: false,
        isLoadingCreate: false,
        isLoadingApiToken: false,
        isLoadingApiTokens: false,
        isLoadingDelete: false,
        isLoadingRegenerate: false,
        createdSuccessfully: false,
        removedSuccessfully: false,
        regeneratedSuccessfully: false,
        searchQuery: '',
        cursor: null,
        isFetchingMore: false,
        limit: Number(import.meta.env.VITE_LIST_PAGINATION_LIMIT) || undefined,
      },
      getters: {
        getApiTokens(): ApiTokenModel[] {
          return this.apiTokens;
        },
        getApiToken(): ApiTokenModel | null {
          return this.apiToken;
        },
        getTokenValue(): string | null | undefined {
          return this.tokenValue;
        },
        getHasTokenValue(): boolean {
          return this.tokenValue != null && this.tokenValue != undefined;
        },
        getPermissions(): ResourceActions[] {
          return this.permissions;
        },
        getIsLoading(): boolean {
          return this.isLoadingCreate || this.isLoadingApiTokens;
        },
        getIsLoadingCreate(): boolean {
          return this.isLoadingCreate;
        },
        getIsLoadingApiToken(): boolean {
          return this.isLoadingApiToken;
        },
        getIsLoadingApiTokens(): boolean {
          return this.isLoadingApiTokens;
        },
        getIsLoadingDelete(): boolean {
          return this.isLoadingDelete;
        },
        getIsLoadingRegenerate(): boolean {
          return this.isLoadingRegenerate;
        },
        getCreatedSuccessfully(): boolean {
          return this.createdSuccessfully;
        },
        getRemovedSuccessfully(): boolean {
          return this.removedSuccessfully;
        },
        getRegeneratedSuccessfully(): boolean {
          return this.regeneratedSuccessfully;
        },
        getCursor(): string | null {
          return this.cursor;
        },
        getIsFetchingMore(): boolean {
          return this.isFetchingMore;
        },
        getSearchQuery(): string {
          return this.searchQuery;
        },
      },
      actions: {
        refreshAuth(): void {
          this.initApi();
        },
        setApiTokens(apiTokens: ApiTokenModel[]): void {
          this.apiTokens = apiTokens;
        },
        setApiToken(apiToken: ApiTokenModel | null): void {
          this.apiToken = apiToken;
        },
        setTokenValue(tokenValue: string | null | undefined): void {
          this.tokenValue = tokenValue;
        },
        setIsLoadingCreate(isLoadingCreate: boolean): void {
          this.isLoadingCreate = isLoadingCreate;
        },
        setIsLoadingApiToken(isLoadingApiToken: boolean): void {
          this.isLoadingApiToken = isLoadingApiToken;
        },
        setIsLoadingApiTokens(isLoadingApiTokens: boolean): void {
          this.isLoadingApiTokens = isLoadingApiTokens;
        },
        setIsLoadingDelete(isLoadingDelete: boolean): void {
          this.isLoadingDelete = isLoadingDelete;
        },
        setIsLoadingRegenerate(isLoadingRegenerate: boolean): void {
          this.isLoadingRegenerate = isLoadingRegenerate;
        },
        setCreatedSuccessfully(createdSuccessfully: boolean): void {
          this.createdSuccessfully = createdSuccessfully;
        },
        setRemovedSuccessfully(removedSuccessfully: boolean): void {
          this.removedSuccessfully = removedSuccessfully;
        },
        setRegeneratedSuccessfully(regeneratedSuccessfully: boolean): void {
          this.regeneratedSuccessfully = regeneratedSuccessfully;
        },
        setCursor(cursor: string | null) {
          this.cursor = cursor;
        },
        setFetchingMore(status: boolean) {
          this.isFetchingMore = status;
        },
        setSearchQuery(query: string) {
          this.searchQuery = query;
        },

        async fetchAll(reset = true): Promise<void> {
          try {
            if (reset) {
              this.setIsLoadingApiTokens(true);
              this.setCursor(null);
              this.setApiTokens([]);
            } else {
              this.setFetchingMore(true);
            }
            const trimmedName = this.searchQuery.trim();
            const payload: {
              limit: number | undefined;
              cursor?: string;
              name?: string;
            } = {
              limit: this.limit,
              ...(trimmedName ? { name: trimmedName } : {}),
            };

            if (!reset && this.cursor) {
              payload.cursor = this.cursor;
            }
            const tokens: ApiTokenListModel = await this.callApi(
              'authApiTokensGet',
              payload,
            );
            if (reset) {
              this.setApiTokens(tokens.resources);
            } else {
              this.setApiTokens([...this.apiTokens, ...tokens.resources]);
            }
            this.setPermissions(tokens.permissions);
            this.setCursor(tokens.cursor ?? null);
          } finally {
            this.setIsLoadingApiTokens(false);
            this.setFetchingMore(false);
          }
        },

        async fetchPage(params?: {
          name?: string;
          cursor?: string | null;
          limit?: number;
        }): Promise<ApiTokenListModel> {
          const trimmedName = params?.name?.trim();
          return this.callApi('authApiTokensGet', {
            limit: params?.limit ?? this.limit,
            ...(trimmedName ? { name: trimmedName } : {}),
            ...(params?.cursor ? { cursor: params.cursor } : {}),
          });
        },

        async fetchApiToken(tokenId: number): Promise<void> {
          this.setIsLoadingApiToken(true);
          try {
            const token =
              (await this.callApi('authApiTokensTokenIdGet', {
                tokenId: tokenId,
              })) ?? null;
            this.setApiToken(token);
          } finally {
            this.setIsLoadingApiToken(false);
          }
        },

        async create(newToken: CreateApiTokenModel): Promise<number> {
          try {
            this.setIsLoadingCreate(true);
            this.setCreatedSuccessfully(false);
            const token = await this.callApi('authApiTokensPost', {
              createApiTokenRequest: newToken,
            });
            this.setTokenValue(token.token);
            await this.fetchAll();
            this.setCreatedSuccessfully(true);
            return token.id;
          } catch (e) {
            this.setCreatedSuccessfully(false);
            throw e;
          } finally {
            this.setIsLoadingCreate(false);
          }
        },

        async regenerate(tokenId: number | null | undefined): Promise<number> {
          try {
            if (!tokenId) {
              throw new Error('Token id cant be undefined');
            }
            this.setIsLoadingRegenerate(true);
            this.setRegeneratedSuccessfully(false);
            const token = await this.callApi('authApiTokensTokenIdPatch', {
              tokenId: tokenId,
            });
            this.setTokenValue(token.token);
            this.setIsLoadingApiTokens(true);
            this.setIsLoadingApiToken(true);
            this.fetchAll();
            this.setIsLoadingApiToken(false);
            this.setIsLoadingApiTokens(false);
            this.setRegeneratedSuccessfully(true);
            return token.id;
          } catch (e) {
            this.setRegeneratedSuccessfully(false);
            throw e;
          } finally {
            this.setIsLoadingRegenerate(false);
          }
        },

        async delete(tokenId: number | null | undefined): Promise<void> {
          try {
            if (!tokenId) {
              return;
            }
            this.setIsLoadingDelete(true);
            this.setRemovedSuccessfully(false);
            await this.callApi('authApiTokensTokenIdDelete', {
              tokenId: tokenId,
            });
            this.setRemovedSuccessfully(true);
            this.fetchAll();
          } catch (e) {
            this.setRemovedSuccessfully(false);
            throw e;
          } finally {
            this.setIsLoadingDelete(false);
          }
        },
      },
    },
    useApiStore(AuthApi, pinia),
  )(pinia);
};

type ApiTokenStore = ReturnType<typeof useApiTokenStore>;
export type { ApiTokenStore };
