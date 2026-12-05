export interface ICreateDosage {
  name: string;
  description?: string;
  slug?: string;
  isActive?: boolean;
}


export interface IUpdateDosage {
  name?: string;
  slug?: string;
  description?: string | null;
  isActive?: boolean;
}