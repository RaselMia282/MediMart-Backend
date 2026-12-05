export interface ICreateTherapeuticCategory {
  name: string;
  nameKey?: string;
  slug?: string;
  description?: string | null;
  icon?: string | null;
  isActive?: boolean;
  parentId?: string | null;
}


export interface IUpdateTherapeuticCategory {
  name?: string;
  nameKey?: string;
  slug?: string;
  description?: string | null;
  icon?: string | null;
  isActive?: boolean;
  parentId?: string | null;
}