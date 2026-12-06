
export interface ICreateManufacturer {
  name: string;
  description?: string | null;
  logo?: string | null;
  website?: string | null;
  country?: string | null;
}

export interface IUpdateManufacturer {
  name?: string;
  description?: string | null;
  logo?: string | null;
  website?: string | null;
  country?: string | null;
  isActive?: boolean;
}
