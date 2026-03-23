// core/services/stats.service.ts
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ColaboradorStats, WorkshopStats } from '../models/stats.model';

@Injectable({ providedIn: 'root' })
export class StatsService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/stats`;

  getColaboradoresParticipacao(): Observable<ColaboradorStats[]> {
    return this.http.get<ColaboradorStats[]>(`${this.baseUrl}/colaboradores-participacao`);
  }

  getWorkshopsParticipacao(): Observable<WorkshopStats[]> {
    return this.http.get<WorkshopStats[]>(`${this.baseUrl}/workshops-participacao`);
  }
}