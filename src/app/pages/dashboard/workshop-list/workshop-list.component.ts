import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { WorkshopService } from '../../../core/services/workshop.service';
import { Workshop, CreateWorkshopDto } from '../../../core/models/workshop.model';
import { WorkshopDetailComponent } from '../workshop-detail/workshop-detail.component';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-workshop-list',
  standalone: true,
  imports: [CommonModule, DatePipe, WorkshopDetailComponent, ReactiveFormsModule],
  templateUrl: './workshop-list.component.html',
  styleUrl: './workshop-list.component.css'
})
export class WorkshopListComponent implements OnInit {
  private ws = inject(WorkshopService);
  private fb = inject(FormBuilder);

  workshops     = signal<Workshop[]>([]);
  loading       = signal(true);
  errorMsg      = signal('');
  selectedId    = signal<string | null>(null);
  showForm      = signal(false);
  editingId     = signal<string | null>(null);
  deletingId    = signal<string | null>(null);
  formLoading   = false;

  form = this.fb.group({
    name:        ['', [Validators.required, Validators.minLength(3)]],
    date:        ['', Validators.required],
    description: ['', [Validators.required, Validators.minLength(10)]]
  });

  get nameCtrl() { return this.form.get('name')!; }
  get dateCtrl() { return this.form.get('date')!; }
  get descCtrl() { return this.form.get('description')!; }
  get isEdit()   { return !!this.editingId(); }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.ws.getAll().subscribe({
      next: data => { this.workshops.set(data); this.loading.set(false); },
      error: () => { this.errorMsg.set('Erro ao carregar workshops.'); this.loading.set(false); }
    });
  }

  selectWorkshop(id: string) {
    this.selectedId.set(this.selectedId() === id ? null : id);
  }

  openCreate() {
    this.editingId.set(null);
    this.form.reset();
    this.showForm.set(true);
  }

  openEdit(w: Workshop) {
    this.editingId.set(w.id);
    const pad = (n: number) => String(n).padStart(2, '0');
    const d   = new Date(w.date);
    const dateStr = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    this.form.patchValue({ name: w.name, date: dateStr, description: w.description });
    this.showForm.set(true);
  }

  closeForm() { this.showForm.set(false); }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.formLoading = true;
    const dto = this.form.value as CreateWorkshopDto;
    const obs = this.isEdit
      ? this.ws.update(this.editingId()!, dto)
      : this.ws.create(dto);

    obs.subscribe({
      next: () => { this.formLoading = false; this.closeForm(); this.load(); },
      error: err => {
        this.errorMsg.set(err.status === 409 ? 'Já existe um workshop nessa data e horário.' : 'Erro ao salvar.');
        this.formLoading = false;
      }
    });
  }

  confirmDelete(id: string) { this.deletingId.set(id); }
  cancelDelete()            { this.deletingId.set(null); }

  doDelete() {
    const id = this.deletingId();
    if (!id) return;
    this.ws.delete(id).subscribe({
      next: () => { this.deletingId.set(null); this.selectedId.set(null); this.load(); },
      error: () => this.errorMsg.set('Erro ao remover workshop.')
    });
  }

  isPast(date: string) { return new Date(date) < new Date(); }
}
