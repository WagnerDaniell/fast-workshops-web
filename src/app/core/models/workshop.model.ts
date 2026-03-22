export interface Colaborador {
  id: string;
  name: string;
}

export interface CreateColaboradorDto {
  name: string;
}

export interface Workshop {
  id: string;
  name: string;
  date: string;
  description: string;
  createdAt: string;
  colaboradores?: Colaborador[];
}

export interface CreateWorkshopDto {
  name: string;
  date: string;
  description: string;
}
