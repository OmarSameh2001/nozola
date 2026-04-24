export interface Paginated<T> {
  items: T[];
  total?: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface ApiError {
  error: string;
  message?: string;
  reason?: string;
}

export interface MessageResponse {
  message: string;
}
