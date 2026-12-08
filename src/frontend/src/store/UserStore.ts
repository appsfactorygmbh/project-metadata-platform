import type {
  CreateUserModel,
  UpdateUserModel,
  UserListModel,
  UserModel,
} from '@/models/User';
import { type Pinia } from 'pinia';
import { type PiniaStore, useStore } from 'pinia-generic';
import { piniaInstance } from './piniaInstance';
import { type ApiStore, useApiStore } from './ApiStore';
import { UsersApi } from '@/api/generated';
import type { ResourceActions } from '@/models/utils';

type StoreState = {
  users: UserListModel[];
  user: UserModel | null;
  me: UserModel | null;
  isLoading: boolean;
  isLoadingCreate: boolean;
  isLoadingUser: boolean;
  isLoadingUsers: boolean;
  isLoadingDelete: boolean;
  isLoadingUpdate: boolean;
  createdSuccessfully: boolean;
  removedSuccessfully: boolean;
  updatedSuccessfully: boolean;
  cursor: string | null;
  isFetchingMore: boolean;
  limit: number | undefined;
  searchQuery: string;
};

type StoreGetters = {
  getUsers: () => UserListModel[];
  getUser: () => UserModel | null;
  getMe: () => UserModel | null;
  getPermissions: () => ResourceActions[];
  getIsLoading: () => boolean;
  getIsLoadingCreate: () => boolean;
  getIsLoadingUser: () => boolean;
  getIsLoadingUsers: () => boolean;
  getIsLoadingDelete: () => boolean;
  getIsLoadingUpdate: () => boolean;
  getCreatedSuccessfully: () => boolean;
  getRemovedSuccessfully: () => boolean;
  getUpdatedSuccessfully: () => boolean;
  getCursor: () => string | null;
  getIsFetchingMore: () => boolean;
  getSearchQuery: () => string;
};

type StoreActions = {
  refreshAuth: () => void;
  setUsers: (users: UserListModel[]) => void;
  setUser: (user: UserModel | null) => void;
  setMe: (me: UserModel | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setIsLoadingCreate: (isLoadingCreate: boolean) => void;
  setIsLoadingUser: (isLoadingUser: boolean) => void;
  setIsLoadingUsers: (isLoadingUsers: boolean) => void;
  setIsLoadingDelete: (isLoadingDelete: boolean) => void;
  setIsLoadingUpdate: (isLoadingUpdate: boolean) => void;
  setCreatedSuccessfully: (createdSuccessfully: boolean) => void;
  setRemovedSuccessfully: (removedSuccessfully: boolean) => void;
  setUpdatedSuccessfully: (updatedSuccessfully: boolean) => void;
  setSearchQuery: (query: string) => void;
  fetchAll: (reset?: boolean) => Promise<void>;
  fetchPage: (params?: {
    name?: string;
    cursor?: string | null;
    limit?: number;
  }) => Promise<UserListModel[]>;
  setCursor: (cursor: string | null) => void;
  setFetchingMore: (status: boolean) => void;
  fetchUser: (userId: string) => Promise<void>;
  fetchUserByEmail: (email: string) => Promise<void>;
  fetchMe: () => Promise<void>;
  create: (newUser: CreateUserModel) => Promise<void>;
  update: (
    userId: UserModel['id'],
    userPatch: UpdateUserModel,
  ) => Promise<void>;
  delete: (userId: UserModel['id']) => Promise<void>;
};

type Store = PiniaStore<'user', StoreState, StoreGetters, StoreActions>;

export const useUserStore = (pinia: Pinia = piniaInstance): Store => {
  return useStore<Store, ApiStore<UsersApi>>(
    'user',
    {
      state: {
        users: [],
        user: null,
        me: null,
        isLoadingCreate: false,
        isLoadingUser: false,
        isLoadingUsers: false,
        isLoadingDelete: false,
        isLoadingUpdate: false,
        createdSuccessfully: false,
        removedSuccessfully: false,
        updatedSuccessfully: false,
        searchQuery: '',
        cursor: null,
        isFetchingMore: false,
        limit: Number(import.meta.env.VITE_LIST_PAGINATION_LIMIT) || undefined,
      },
      getters: {
        getUsers(): UserListModel[] {
          return this.users;
        },
        getUser(): UserModel | null {
          return this.user;
        },
        getMe(): UserModel | null {
          return this.me;
        },
        getIsLoading(): boolean {
          return this.isLoadingCreate || this.isLoadingUsers;
        },
        getIsLoadingCreate(): boolean {
          return this.isLoadingCreate;
        },
        getIsLoadingUser(): boolean {
          return this.isLoadingUser;
        },
        getIsLoadingUsers(): boolean {
          return this.isLoadingUsers;
        },
        getIsLoadingDelete(): boolean {
          return this.isLoadingDelete;
        },
        getIsLoadingUpdate(): boolean {
          return this.isLoadingUpdate;
        },
        getCreatedSuccessfully(): boolean {
          return this.createdSuccessfully;
        },
        getRemovedSuccessfully(): boolean {
          return this.removedSuccessfully;
        },
        getUpdatedSuccessfully(): boolean {
          return this.updatedSuccessfully;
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
        getSearchQuery(): string {
          return this.searchQuery;
        },
      },
      actions: {
        refreshAuth(): void {
          this.initApi();
        },
        setUsers(users: UserListModel[]): void {
          this.users = users;
        },
        setUser(user: UserModel | null): void {
          this.user = user;
        },
        setMe(me: UserModel | null): void {
          this.me = me;
        },
        setIsLoadingCreate(isLoadingCreate: boolean): void {
          this.isLoadingCreate = isLoadingCreate;
        },
        setIsLoadingUser(isLoadingUser: boolean): void {
          this.isLoadingUser = isLoadingUser;
        },
        setIsLoadingUsers(isLoadingUsers: boolean): void {
          this.isLoadingUsers = isLoadingUsers;
        },
        setIsLoadingDelete(isLoadingDelete: boolean): void {
          this.isLoadingDelete = isLoadingDelete;
        },
        setIsLoadingUpdate(isLoadingUpdate: boolean): void {
          this.isLoadingUpdate = isLoadingUpdate;
        },
        setCreatedSuccessfully(createdSuccessfully: boolean): void {
          this.createdSuccessfully = createdSuccessfully;
        },
        setRemovedSuccessfully(removedSuccessfully: boolean): void {
          this.removedSuccessfully = removedSuccessfully;
        },
        setUpdatedSuccessfully(updatedSuccessfully: boolean): void {
          this.updatedSuccessfully = updatedSuccessfully;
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
              this.setIsLoadingUsers(true);
              this.setCursor(null);
              this.setUsers([]);
            } else {
              this.setFetchingMore(true);
            }

            const trimmedName = this.searchQuery.trim();
            const payload: {
              limit: number | undefined;
              cursor?: string;
              filter?: string;
            } = {
              limit: this.limit,
              ...(trimmedName ? { filter: 'userName co ' + trimmedName } : {}),
            };

            if (!reset && this.cursor) {
              payload.cursor = this.cursor;
            }

            const result = await this.callApi('usersGet', payload);
            const users: UserListModel[] =
              result.resources.map((user) => ({
                externalId: user.externalId,
                userName: user.userName,
                isScimProvisioned:
                  user.urnIetfParamsScimSchemasExtensionPmpUser
                    .isScimProvisioned,
              })) ?? [];

            if (reset) {
              this.setUsers(users);
            } else {
              this.setUsers([...this.users, ...users]);
            }

            this.setPermissions(result.permissions ?? []);
            this.setCursor(result.cursor ?? null);
          } finally {
            this.setIsLoadingUsers(false);
            this.setFetchingMore(false);
          }
        },

        async fetchPage(params?: {
          name?: string;
          cursor?: string | null;
          limit?: number;
        }): Promise<UserListModel[]> {
          const trimmedName = params?.name?.trim();
          return this.callApi('usersGet', {
            limit: params?.limit ?? this.limit,
            ...(trimmedName ? { filter: 'userName co ' + trimmedName } : {}),
            ...(params?.cursor ? { cursor: params.cursor } : {}),
          }).then(
            (result) =>
              result.resources.map((user) => ({
                externalId: user.externalId,
                userName: user.userName,
                isScimProvisioned:
                  user.urnIetfParamsScimSchemasExtensionPmpUser
                    .isScimProvisioned,
              })) ?? [],
          );
        },

        async fetchUser(userId: string): Promise<void> {
          this.setIsLoadingUser(true);
          try {
            const user =
              (await this.callApi('usersUserIdGet', { userId })) ?? null;
            this.setUser(user);
          } finally {
            this.setIsLoadingUser(false);
          }
        },

        async fetchUserByEmail(email: string): Promise<void> {
          this.setIsLoadingUser(true);
          try {
            const user =
              (
                await this.callApi('usersGet', {
                  filter: 'userName eq ' + email,
                })
              ).resources[0] ?? null;
            this.setUser(user);
          } finally {
            this.setIsLoadingUser(false);
          }
        },

        async fetchMe(): Promise<void> {
          this.setIsLoadingUser(true);
          try {
            const user = (await this.callApi('usersMeGet', {})) ?? null;
            this.setMe(user);
          } finally {
            this.setIsLoadingUser(false);
          }
        },

        async create(newUser: CreateUserModel): Promise<void> {
          try {
            this.setIsLoadingCreate(true);
            this.setCreatedSuccessfully(false);
            await this.callApi('usersPost', {
              pmpScimUser: newUser,
            });
            await this.fetchAll();
            this.setCreatedSuccessfully(true);
          } catch (e) {
            this.setCreatedSuccessfully(false);
            throw e;
          } finally {
            this.setIsLoadingCreate(false);
          }
        },

        async update(
          userId: string | null | undefined,
          userUpdate: UpdateUserModel,
        ): Promise<void> {
          try {
            if (!userId) {
              return;
            }
            this.setIsLoadingUpdate(true);
            this.setUpdatedSuccessfully(false);
            await this.callApi('usersUserIdPatch', {
              userId,
              patchUserRequest: {
                operations: userUpdate.operations,
              },
            });
            this.setIsLoadingUsers(true);
            this.setIsLoadingUser(true);
            this.fetchAll();
            this.setIsLoadingUser(false);
            this.setIsLoadingUsers(false);
            this.setUpdatedSuccessfully(true);
          } catch (e) {
            this.setUpdatedSuccessfully(false);
            throw e;
          } finally {
            this.setIsLoadingUpdate(false);
          }
        },

        async delete(userId: string | null | undefined): Promise<void> {
          try {
            if (!userId) {
              return;
            }
            this.setIsLoadingDelete(true);
            this.setRemovedSuccessfully(false);
            await this.callApi('usersUserIdDelete', { userId });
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
    useApiStore(UsersApi, pinia),
  )(pinia);
};

type UserStore = ReturnType<typeof useUserStore>;
export type { UserStore };
