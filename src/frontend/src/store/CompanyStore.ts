import { CompaniesApi } from '@/api/generated';
import type {
  CompanyListModel,
  CompanyModel,
} from '@/models/Company/CompanyModel';
import { type PiniaStore, useStore } from 'pinia-generic';
import { piniaInstance } from './piniaInstance';
import type { Pinia } from 'pinia';
import type { CreateCompanyModel } from '@/models/Company/CreateCompanyModel';
import type { CompanyEditModel } from '@/models/Company';
import { type ApiStore, useApiStore } from './ApiStore';
import type { ResourceActions } from '@/models/utils';

type StoreState = {
  companies: CompanyModel[];
  company: CompanyModel | undefined;
  // in sync with company
  linkedProjects: string[];
  isLoadingCompany: boolean;
  isLoadingCompanies: boolean;
  cursor: string | null;
  isFetchingMore: boolean;
  limit: number | undefined;
  searchQuery: string;
};

type StoreGetters = {
  getCompanies: () => CompanyModel[];
  getCompany: () => CompanyModel | undefined;
  getLinkedProjects: () => string[];
  getCompanyNames: () => string[];
  getPermissions: () => ResourceActions[];
  getIsLoadingCompanies: () => boolean;
  getIsLoadingCompany: () => boolean;
  getCursor: () => string | null;
  getIsFetchingMore: () => boolean;
  getSearchQuery: () => string;
};

type StoreActions = {
  refreshAuth: () => void;
  setSearchQuery: (query: string) => void;
  fetchAll: (reset?: boolean) => Promise<void>;
  fetchPage: (params?: {
    name?: string;
    cursor?: string | null;
    limit?: number;
  }) => Promise<CompanyListModel>;
  setCursor: (cursor: string | null) => void;
  setFetchingMore: (status: boolean) => void;
  fetch: (companyId: number) => Promise<void>;
  fetchLinkedProjects: (companyId: number) => Promise<void>;
  create: (companyCreate: CreateCompanyModel) => Promise<number>;
  update: (
    companyId: CompanyModel['id'],
    payload: CompanyEditModel,
  ) => Promise<void>;
  delete: (companyId: number) => Promise<void>;
  setLoadingCompanies: (status: boolean) => void;
  setLoadingCompany: (status: boolean) => void;
  setCompanies: (companies: CompanyModel[]) => void;
  setCompany: (company: CompanyModel) => void;
  nullCompany: () => void;
  getIdToName: (name: string) => number | undefined;
  getNameToId: (id: number) => string | undefined;
};

type Store = PiniaStore<'company', StoreState, StoreGetters, StoreActions>;

export const useCompanyStore = (pinia: Pinia = piniaInstance): Store => {
  return useStore<Store, ApiStore<CompaniesApi>>(
    'company',
    {
      state: {
        companies: [],
        company: undefined,
        linkedProjects: [],
        isLoadingCompanies: false,
        isLoadingCompany: false,
        searchQuery: '',
        cursor: null,
        isFetchingMore: false,
        limit: Number(import.meta.env.VITE_LIST_PAGINATION_LIMIT) || undefined,
      },

      getters: {
        getCompanies(): CompanyModel[] {
          return this.companies;
        },
        getCompany(): CompanyModel | undefined {
          return this.company;
        },
        getIsLoadingCompanies(): boolean {
          return this.isLoadingCompanies;
        },
        getIsLoadingCompany(): boolean {
          return this.isLoadingCompany;
        },
        getCompanyNames(): string[] {
          return this.companies.map((company) => company.companyName);
        },
        getLinkedProjects(): string[] {
          return this.linkedProjects;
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
        getIdToName(name: string): number | undefined {
          return this.companies.find((company) => company.companyName == name)
            ?.id;
        },
        getNameToId(id: number): string | undefined {
          return this.companies.find((company) => company.id == id)
            ?.companyName;
        },
        setLoadingCompanies(status: boolean) {
          this.isLoadingCompanies = status;
        },
        setLoadingCompany(status: boolean) {
          this.isLoadingCompany = status;
        },
        setCompanies(companies: CompanyModel[]) {
          this.companies = companies;
        },
        refreshAuth(): void {
          this.initApi();
        },
        setCompany(company: CompanyModel) {
          this.company = company;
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
        async create(companyCreate: CreateCompanyModel): Promise<number> {
          try {
            this.setLoadingCompany(true);
            const res = await this.callApi('companiesPut', {
              createCompanyRequest: companyCreate,
            });
            return res.id;
          } finally {
            this.setLoadingCompany(false);
          }
        },
        async fetch(companyId: number): Promise<void> {
          try {
            this.setLoadingCompany(true);
            const companyGet: CompanyModel = await this.callApi(
              'companiesIdGet',
              {
                id: companyId,
              },
            );
            await this.fetchLinkedProjects(companyId);
            this.setCompany(companyGet);
          } finally {
            this.setLoadingCompany(false);
          }
        },
        async fetchAll(reset = true): Promise<void> {
          try {
            if (reset) {
              this.setLoadingCompanies(true);
              this.setCursor(null);
              this.setCompanies([]);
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

            const companiesGet: CompanyListModel = await this.callApi(
              'companiesGet',
              payload,
            );

            if (reset) {
              this.setCompanies(companiesGet.resources);
            } else {
              this.setCompanies([...this.companies, ...companiesGet.resources]);
            }

            this.setPermissions(companiesGet.permissions);
            this.setCursor(companiesGet.cursor ?? null);
          } finally {
            this.setLoadingCompanies(false);
            this.setFetchingMore(false);
          }
        },
        async fetchPage(params?: {
          name?: string;
          cursor?: string | null;
          limit?: number;
        }): Promise<CompanyListModel> {
          const trimmedName = params?.name?.trim();
          return this.callApi('companiesGet', {
            limit: params?.limit ?? this.limit,
            ...(trimmedName ? { name: trimmedName } : {}),
            ...(params?.cursor ? { cursor: params.cursor } : {}),
          });
        },
        async delete(companyId: number): Promise<void> {
          try {
            this.setLoadingCompany(true);
            await this.callApi('companiesIdDelete', { id: companyId });
            await this.fetchAll();
          } finally {
            this.setLoadingCompany(false);
          }
        },
        async update(
          companyId: CompanyModel['id'],
          payload: CompanyEditModel,
        ): Promise<void> {
          try {
            this.setLoadingCompany(true);
            await this.callApi('companiesIdPatch', {
              id: companyId,
              updateCompanyRequest: payload,
            });
            this.fetchAll();
            this.fetch(companyId);
          } finally {
            this.setLoadingCompany(false);
          }
        },
        async fetchLinkedProjects(companyId: number): Promise<void> {
          try {
            this.linkedProjects = (
              await this.callApi('companiesIdLinkedProjectsGet', {
                id: companyId,
              })
            ).projectSlugs;
          } catch (e) {
            console.error('failed retrieving linked projects for company');
            throw e;
          }
        },
        nullCompany() {
          this.company = undefined;
        },
      },
    },
    useApiStore(CompaniesApi, pinia),
  )(pinia);
};

type CompanyStore = ReturnType<typeof useCompanyStore>;
export type { CompanyStore };
