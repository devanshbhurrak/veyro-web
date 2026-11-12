// Placeholder generated types. Replace with real OpenAPI-generated code
// once the Go backend exposes a stable OpenAPI specification.

export interface Pagination {
  page: number;
  pageSize: number;
  total: number;
}

export interface ListResponse<T> {
  items: T[];
  pagination: Pagination;
}

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}
