import { Component, Input, OnChanges, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WorkshopService } from '../../../core/services/workshop.service';
import { ColaboradorService } from '../../../core/services/colaborador.service';
import { Workshop, Colaborador } from '../../../core/models/workshop.model';

@Component({
  selector: 'app-workshop-detail',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule],
  templateUrl: './workshop-detail.component.html',
  styleUrl: './workshop-detail.component.css'
})
export class WorkshopDetailComponent implements OnChanges {
  @Input({ required: true }) workshopId!: string;

  private ws = inject(WorkshopService);
  private cs = inject(ColaboradorService);

  workshop      = signal<Workshop | null>(null);
  allColabs     = signal<Colaborador[]>([]);
  loading       = signal(true);
  showAddCollab = signal(false);
  selectedColabId = '';
  addLoading    = false;

  ngOnChanges() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.ws.getById(this.workshopId).subscribe({
      next: data => { this.workshop.set(data); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  openAddCollab() {
    this.cs.getAll().subscribe({
      next: data => { this.allColabs.set(data); this.showAddCollab.set(true); }
    });
  }

  get availableColabs() {
    const presentIds = new Set((this.workshop()?.colaboradores ?? []).map(c => c.id));
    return this.allColabs().filter(c => !presentIds.has(c.id));
  }

  addColaborador() {
    if (!this.selectedColabId) return;
    this.addLoading = true;
    this.ws.addColaborador(this.workshopId, this.selectedColabId).subscribe({
      next: () => {
        this.addLoading = false;
        this.showAddCollab.set(false);
        this.selectedColabId = '';
        this.load();
      },
      error: () => { this.addLoading = false; }
    });
  }

  removeColaborador(colaboradorId: string) {
    this.ws.removeColaborador(this.workshopId, colaboradorId).subscribe({
      next: () => this.load()
    });
  }

  initials(name: string) {
    return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  }
}
