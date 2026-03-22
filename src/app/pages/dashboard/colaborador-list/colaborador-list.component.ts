import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ColaboradorService } from '../../../core/services/colaborador.service';
import { Colaborador } from '../../../core/models/workshop.model';

@Component({
  selector: 'app-colaborador-list',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './colaborador-list.component.html',
  styleUrl: './colaborador-list.component.css'
})
export class ColaboradorListComponent implements OnInit {
  private cs = inject(ColaboradorService);
  private fb = inject(FormBuilder);

  colaboradores = signal<Colaborador[]>([]);
  loading       = signal(true);
  errorMsg      = signal('');
  showForm      = signal(false);
  editingId     = signal<string | null>(null);
  deletingId    = signal<string | null>(null);
  formLoading   = false;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]]
  });

  get nameCtrl() { return this.form.get('name')!; }
  get isEdit()   { return !!this.editingId(); }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.cs.getAll().subscribe({
      next: data => { this.colaboradores.set(data); this.loading.set(false); },
      error: () => { this.errorMsg.set('Erro ao carregar colaboradores.'); this.loading.set(false); }
    });
  }

  openCreate() {
    this.editingId.set(null);
    this.form.reset();
    this.showForm.set(true);
  }

  openEdit(c: Colaborador) {
    this.editingId.set(c.id);
    this.form.patchValue({ name: c.name });
    this.showForm.set(true);
  }

  closeForm() { this.showForm.set(false); }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.formLoading = true;
    const dto = { name: this.form.value.name! };
    const obs = this.isEdit ? this.cs.update(this.editingId()!, dto) : this.cs.create(dto);
    obs.subscribe({
      next: () => { this.formLoading = false; this.closeForm(); this.load(); },
      error: () => { this.errorMsg.set('Erro ao salvar colaborador.'); this.formLoading = false; }
    });
  }

  confirmDelete(id: string) { this.deletingId.set(id); }
  cancelDelete()            { this.deletingId.set(null); }

  doDelete() {
    const id = this.deletingId();
    if (!id) return;
    this.cs.delete(id).subscribe({
      next: () => { this.deletingId.set(null); this.load(); },
      error: () => this.errorMsg.set('Erro ao remover colaborador.')
    });
  }

  initials(name: string) {
    return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  }
}
