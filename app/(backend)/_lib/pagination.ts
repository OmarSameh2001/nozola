import { Model, Document } from "mongoose";

export interface PaginatedResult<T> {
  items: T[];
  totalPages: number;
  hasNextPage: boolean;
}

export const paginateDocuments = async <T extends Document>(
  model: Model<T>,
  page: number,
  limit: number
): Promise<PaginatedResult<T>> => {
  const safePage = Math.max(page, 1);
  const safeLimit = Math.max(limit, 1);

  const skip = (safePage - 1) * safeLimit;

  const [items, total] = await Promise.all([
    model.find().skip(skip).limit(safeLimit).exec(),
    model.estimatedDocumentCount().exec(),
  ]);

  const totalPages = Math.ceil(total / safeLimit);
  const hasNextPage = safePage < totalPages;

  return {
    items,
    totalPages,
    hasNextPage,
  };
};
