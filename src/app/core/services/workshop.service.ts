import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Workshop, CreateWorkshopDto } from '../models/workshop.model';

@Injectable({ providedIn: 'root' })
export class WorkshopService {
  private http   = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/workshops`;

  getAll() {
    return this.http.get<Workshop[]>(this.apiUrl);
  }

  getById(id: string) {
    return this.http.get<Workshop>(`${this.apiUrl}/${id}`);
  }

  create(dto: CreateWorkshopDto) {
    return this.http.post<Workshop>(this.apiUrl, dto);
  }

  update(id: string, dto: CreateWorkshopDto) {
    return this.http.put<Workshop>(`${this.apiUrl}/${id}`, dto);
  }

  delete(id: string) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  addColaborador(workshopId: string, colaboradorId: string) {
    return this.http.post(`${this.apiUrl}/${workshopId}/colaboradores/${colaboradorId}`, {});
  }

  removeColaborador(workshopId: string, colaboradorId: string) {
    return this.http.delete(`${this.apiUrl}/${workshopId}/colaboradores/${colaboradorId}`);
  }
}
