import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Colaborador, CreateColaboradorDto } from '../models/workshop.model';

@Injectable({ providedIn: 'root' })
export class ColaboradorService {
  private http   = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/colaboradores`;

  getAll() {
    return this.http.get<Colaborador[]>(this.apiUrl);
  }

  create(dto: CreateColaboradorDto) {
    return this.http.post<Colaborador>(this.apiUrl, dto);
  }

  update(id: string, dto: CreateColaboradorDto) {
    return this.http.put<Colaborador>(`${this.apiUrl}/${id}`, dto);
  }

  delete(id: string) {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
