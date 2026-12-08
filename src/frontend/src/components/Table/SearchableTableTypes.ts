import type { ProjectModel } from '@/models/Project';
import type { ArrayElement } from '@/models/utils';
import type {
  PaginatedFetchParams,
  PaginatedPageResult,
  PaginatedSelectOption,
} from '@/utils/hooks/usePaginatedSelect';
import type { ColumnsType } from 'ant-design-vue/es/table';

export interface PaginatedFilterConfig<T = unknown> {
  fetchPage(params?: PaginatedFetchParams): Promise<PaginatedPageResult<T>>;
  mapOption(item: T): PaginatedSelectOption<string>;
  placeholder?: string;
}

export function createPaginatedFilter<T>(
  config: PaginatedFilterConfig<T>,
): PaginatedFilterConfig {
  return config;
}

export type SearchableColumn<
  T = Record<string, string | number | Date | ProjectModel | undefined>,
> = ArrayElement<ColumnsType<T>> & {
  dataIndex: string;
  hidden?: boolean;
  searchable?: boolean;
  paginatedFilter?: PaginatedFilterConfig<unknown>;
  sortMethod?: 'string' | 'number';
  hasTags?: boolean;
  getTagColor?: (record: T) => string;
};

export type SearchableColumns = SearchableColumn[];
export interface SearchableTableExpose {
  fillContainer: () => Promise<void>;
  resetAll: () => Promise<void>;
}
