export interface ICreateGeneric {
  name: string;
  nameKey?: string;
  slug?: string;
  description?: string | null;
  isActive?: boolean;
}

export interface IUpdateGeneric {
  name?: string;
  nameKey?: string;
  slug?: string;
  description?: string | null;
  isActive?: boolean;
}

export interface IGenericQuery {
  search?: string;
  isActive?: boolean;
  includeDeleted?: boolean;
}