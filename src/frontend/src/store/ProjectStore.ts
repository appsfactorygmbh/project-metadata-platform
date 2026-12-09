import type {
  CreateProjectModel,
  DetailedProjectModel,
  ProjectListModel,
  ProjectModel,
  UpdateProjectModel,
} from '@/models/Project';

import {
  ProjectSortCharacteristic,
  ProjectsApi,
  type ProjectsGetRequest,
  SortOrder,
} from '@/api/generated';
import { type PiniaStore, useStore } from 'pinia-generic';
import { type ApiStore, useApiStore } from './ApiStore';
import { piniaInstance } from './piniaInstance';
import type { Pinia } from 'pinia';
import type { ResourceActions } from '@/models/utils';

let searchViewRefreshTimer: ReturnType<typeof setTimeout> | null = null;
const SEARCH_VIEW_REFRESH_DELAY_MS = 5250;

export type ProjectColumnFilters = {
  projectName?: string;
  clientName?: string;
  company?: string[];
  businessUnit?: string[];
  teamName?: string[];
};

type StoreState = {
  projects: ProjectModel[];
  project: DetailedProjectModel | null;
  isLoadingAdd: boolean;
  isLoadingUpdate: boolean;
  isLoadingProjects: boolean;
  isLoadingProject: boolean;
  addedSuccessfully: boolean;
  updatedSuccessfully: boolean;
  cursor: string | null;
  isFetchingMore: boolean;
  limit: number | undefined;
  searchQuery: string;
  isArchived: boolean;
  columnFilters: ProjectColumnFilters;
  sortAttribute: ProjectSortCharacteristic | undefined;
  sortOrder: SortOrder | undefined;
};

type StoreGetters = {
  getProjects: () => ProjectModel[];
  getProject: () => DetailedProjectModel | null;
  getPermissions: () => ResourceActions[];
  getIsLoading: () => boolean;
  getIsLoadingAdd: () => boolean;
  getIsLoadingUpdate: () => boolean;
  getIsLoadingProjects: () => boolean;
  getIsLoadingProject: () => boolean;
  getAddedSuccessfully: () => boolean;
  getUpdatedSuccessfully: () => boolean;
  getCursor: () => string | null;
  getIsFetchingMore: () => boolean;
  getSearchQuery: () => string;
  getIsArchived: () => boolean;
  getColumnFilters: () => ProjectColumnFilters;
  getSortAttribute: () => ProjectSortCharacteristic | undefined;
  getSortOrder: () => SortOrder | undefined;
};

type StoreActions = {
  refreshAuth: () => void;
  fetchAll: (reset?: boolean) => Promise<ProjectModel[]>;
  fetchPage: (params?: ProjectsGetRequest) => Promise<ProjectListModel>;
  fetch: (id: ProjectModel['id']) => Promise<DetailedProjectModel | null>;
  fetchBySlug: (
    slug: ProjectModel['slug'],
  ) => Promise<DetailedProjectModel | null>;
  create: (
    project: CreateProjectModel,
  ) => Promise<ProjectModel['id'] | undefined>;
  update: (
    id: ProjectModel['id'],
    project: UpdateProjectModel,
  ) => Promise<DetailedProjectModel | null>;
  archive: (id: ProjectModel['id']) => Promise<void>;
  unarchive: (id: ProjectModel['id']) => Promise<void>;
  delete: (id: ProjectModel['id']) => Promise<void>;
  findProjectById: <Full extends boolean>(
    id: ProjectModel['id'],
    { fullObjectNeeded }: { fullObjectNeeded?: Full },
  ) => Promise<
    (Full extends true ? DetailedProjectModel : ProjectModel) | null
  >;
  findProjectBySlug: <Full extends boolean>(
    slug: ProjectModel['slug'],
    { fullObjectNeeded }: { fullObjectNeeded?: Full },
  ) => Promise<
    (Full extends true ? DetailedProjectModel : ProjectModel) | null
  >;
  setProjects: (projects: ProjectModel[]) => void;
  setProject: (project: DetailedProjectModel | null) => void;
  setCursor: (cursor: string | null) => void;
  setFetchingMore: (status: boolean) => void;
  setSearchQuery: (query: string) => void;
  setIsArchived: (isArchived: boolean) => void;
  setColumnFilter: <K extends keyof ProjectColumnFilters>(
    key: K,
    value: ProjectColumnFilters[K],
  ) => void;
  setSort: (attribute?: ProjectSortCharacteristic, order?: SortOrder) => void;
  resetFilters: () => void;
  setLoadingAdd: (status: boolean) => void;
  setLoadingUpdate: (status: boolean) => void;
  setLoadingProjects: (status: boolean) => void;
  setLoadingProject: (status: boolean) => void;
  setAddedSuccessfully: (status: boolean) => void;
  setUpdatedSuccessfully: (status: boolean) => void;
  scheduleSearchViewRefresh: (delayMs?: number) => void;
};

type Store = PiniaStore<'project', StoreState, StoreGetters, StoreActions>;

export const useProjectStore = (pinia: Pinia = piniaInstance): Store => {
  return useStore<Store, ApiStore<ProjectsApi>>(
    'project',
    {
      state: {
        projects: [],
        project: null,
        isLoadingAdd: false,
        isLoadingUpdate: false,
        isLoadingProjects: false,
        isLoadingProject: false,
        addedSuccessfully: false,
        updatedSuccessfully: false,
        cursor: null,
        isFetchingMore: false,
        limit: Number(import.meta.env.VITE_TABLE_PAGINATION_LIMIT) || undefined,
        searchQuery: '',
        isArchived: false,
        columnFilters: {},
        sortAttribute: undefined,
        sortOrder: undefined,
      },
      getters: {
        getProjects(): ProjectModel[] {
          return this.projects;
        },
        getProject(): DetailedProjectModel | null {
          return this.project;
        },
        getIsLoading(): boolean {
          return (
            this.isLoadingAdd || this.isLoadingProjects || this.isLoadingProject
          );
        },
        getIsLoadingAdd(): boolean {
          return this.isLoadingAdd;
        },
        getIsLoadingUpdate(): boolean {
          return this.isLoadingUpdate;
        },
        getIsLoadingProjects(): boolean {
          return this.isLoadingProjects;
        },
        getIsLoadingProject(): boolean {
          return this.isLoadingProject;
        },
        getAddedSuccessfully(): boolean {
          return this.addedSuccessfully;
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
        getIsArchived(): boolean {
          return this.isArchived;
        },
        getColumnFilters(): ProjectColumnFilters {
          return this.columnFilters;
        },
        getSortAttribute(): ProjectSortCharacteristic | undefined {
          return this.sortAttribute;
        },
        getSortOrder(): SortOrder | undefined {
          return this.sortOrder;
        },
      },
      actions: {
        refreshAuth(): void {
          this.initApi();
        },

        setProjects(projects: ProjectModel[]) {
          this.projects = projects;
        },
        setProject(project: DetailedProjectModel | null) {
          this.project = project;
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
        setIsArchived(isArchived: boolean) {
          this.isArchived = isArchived;
        },
        setColumnFilter(key, value) {
          this.columnFilters = {
            ...this.columnFilters,
            [key]: value,
          };
        },
        setSort(attribute, order) {
          this.sortAttribute = attribute;
          this.sortOrder = order;
        },
        resetFilters() {
          this.searchQuery = '';
          this.columnFilters = {};
          this.sortAttribute = undefined;
          this.sortOrder = undefined;
        },
        setLoadingAdd(status: boolean) {
          this.isLoadingAdd = status;
        },
        setLoadingUpdate(status: boolean) {
          this.isLoadingUpdate = status;
        },
        setLoadingProjects(status: boolean) {
          this.isLoadingProjects = status;
        },
        setLoadingProject(status: boolean) {
          this.isLoadingProject = status;
        },
        setAddedSuccessfully(status: boolean) {
          this.addedSuccessfully = status;
        },
        setUpdatedSuccessfully(status: boolean) {
          this.updatedSuccessfully = status;
        },

        async findProjectById(
          id: ProjectModel['id'],
          { fullObjectNeeded = false },
        ) {
          let project: ProjectModel | DetailedProjectModel | null = null;
          if (!fullObjectNeeded)
            project =
              this.projects.find((project) => project.id === id) ?? null;
          else if (id === this.project?.id) project = this.project;
          if (!project) project = await this.fetch(id);
          return project;
        },

        async findProjectBySlug(
          slug: ProjectModel['slug'],
          { fullObjectNeeded = false },
        ) {
          let project: ProjectModel | DetailedProjectModel | null = null;
          if (!fullObjectNeeded)
            project =
              this.projects.find((project) => project.slug === slug) ?? null;
          else if (slug === this.project?.slug) project = this.project;
          if (!project) project = await this.fetchBySlug(slug);
          return project;
        },

        async fetchPage(
          params: ProjectsGetRequest = {},
        ): Promise<ProjectListModel> {
          const trimmedSearch = params.search?.trim();
          return this.callApi('projectsGet', {
            limit: params.limit ?? this.limit,
            ...(trimmedSearch ? { search: trimmedSearch } : {}),
            ...(params.isArchived !== undefined
              ? { isArchived: params.isArchived }
              : {}),
            ...(params.projectName ? { projectName: params.projectName } : {}),
            ...(params.clientName ? { clientName: params.clientName } : {}),
            ...(params.company?.length ? { company: params.company } : {}),
            ...(params.businessUnit?.length
              ? { businessUnit: params.businessUnit }
              : {}),
            ...(params.teamName?.length ? { teamName: params.teamName } : {}),
            ...(params.isEoC !== undefined ? { isEoC: params.isEoC } : {}),
            ...(params.ismsLevel ? { ismsLevel: params.ismsLevel } : {}),
            ...(params.sortAttribute
              ? { sortAttribute: params.sortAttribute }
              : {}),
            ...(params.sortOrder ? { sortOrder: params.sortOrder } : {}),
            ...(params.cursor ? { cursor: params.cursor } : {}),
          });
        },

        async fetchAll(reset = true): Promise<ProjectModel[]> {
          try {
            if (reset) {
              this.setLoadingProjects(true);
              this.setCursor(null);
              this.setProjects([]);
            } else {
              this.setFetchingMore(true);
            }

            const res = await this.fetchPage({
              search: this.searchQuery,
              isArchived: this.isArchived,
              ...this.columnFilters,
              sortAttribute: this.sortAttribute,
              sortOrder: this.sortOrder,
              cursor: reset ? undefined : (this.cursor ?? undefined),
            });

            const resources = res.resources ?? [];
            this.setProjects(
              reset ? resources : [...this.projects, ...resources],
            );
            this.setPermissions(res.permissions);
            this.setCursor(res.cursor ?? null);
            return this.projects;
          } finally {
            this.setLoadingProjects(false);
            this.setFetchingMore(false);
          }
        },

        async fetch(id: ProjectModel['id']) {
          try {
            this.setLoadingProject(true);
            const project: DetailedProjectModel = await this.callApi(
              'projectsIdGet',
              {
                id,
              },
            );
            this.setProject(project);
            return project;
          } finally {
            this.setLoadingProject(false);
          }
        },

        async fetchBySlug(slug: ProjectModel['slug']) {
          try {
            this.setLoadingProject(true);
            const project: DetailedProjectModel = await this.callApi(
              'projectsSlugGet',
              {
                slug,
              },
            );
            this.setProject(project);
            return project;
          } finally {
            this.setLoadingProject(false);
          }
        },

        async create(
          projectData: CreateProjectModel,
        ): Promise<ProjectModel['id'] | undefined> {
          try {
            this.setLoadingAdd(true);
            this.setAddedSuccessfully(false);
            const response = await this.callApi('projectsPut', {
              putProjectRequest: projectData,
            });
            if (response) {
              this.scheduleSearchViewRefresh();
              this.setAddedSuccessfully(true);
              return response.id;
            } else {
              this.setAddedSuccessfully(false);
              return undefined;
            }
          } finally {
            this.setLoadingAdd(false);
          }
        },

        async update(id: ProjectModel['id'], projectData: UpdateProjectModel) {
          try {
            this.setLoadingUpdate(true);
            this.setUpdatedSuccessfully(false);
            const response = await this.callApi('projectsPut', {
              putProjectRequest: projectData,
              projectId: id,
            });
            if (response) {
              this.setUpdatedSuccessfully(true);
              this.scheduleSearchViewRefresh();
              return this.fetch(id);
            } else {
              this.setUpdatedSuccessfully(false);
              return null;
            }
          } finally {
            this.setLoadingUpdate(false);
          }
        },

        async archive(id: ProjectModel['id']) {
          const project = await this.findProjectById(id, {
            fullObjectNeeded: true,
          });
          if (!project) throw new Error(`Project with id ${id} not found`);
          await this.update(id, {
            ...project,
            isArchived: true,
            teamId: project.team?.id,
            companyId: project.company.id,
          });
          this.scheduleSearchViewRefresh();
        },

        async unarchive(id: ProjectModel['id']) {
          const project = await this.findProjectById(id, {
            fullObjectNeeded: true,
          });
          if (!project) throw new Error(`Project with id ${id} not found`);
          await this.update(id, {
            ...project,
            isArchived: false,
            teamId: project.team?.id,
            companyId: project.company.id,
          });
          this.scheduleSearchViewRefresh();
        },

        async delete(id: ProjectModel['id']) {
          await this.callApi('projectsIdDelete', {
            id,
          });
          this.scheduleSearchViewRefresh();
        },
        scheduleSearchViewRefresh(
          delayMs = SEARCH_VIEW_REFRESH_DELAY_MS,
        ): void {
          if (searchViewRefreshTimer) {
            clearTimeout(searchViewRefreshTimer);
          }
          searchViewRefreshTimer = setTimeout(async () => {
            searchViewRefreshTimer = null;
            await this.fetchAll(true);
          }, delayMs);
        },
      },
    },
    useApiStore(ProjectsApi, pinia),
  )(pinia);
};

type ProjectStore = ReturnType<typeof useProjectStore>;
export type { ProjectStore };
