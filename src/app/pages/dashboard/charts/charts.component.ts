import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef, inject, signal } from '@angular/core';
import { WorkshopService } from '../../../core/services/workshop.service';
import { ColaboradorService } from '../../../core/services/colaborador.service';
import { Workshop, Colaborador } from '../../../core/models/workshop.model';
import { Chart, registerables } from 'chart.js';
import { forkJoin } from 'rxjs';

Chart.register(...registerables);

@Component({
  selector: 'app-charts',
  standalone: true,
  imports: [],
  templateUrl: './charts.component.html',
  styleUrl: './charts.component.css'
})
export class ChartsComponent implements OnInit, OnDestroy {
  @ViewChild('barCanvas') barCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('pieCanvas') pieCanvas!: ElementRef<HTMLCanvasElement>;

  private ws = inject(WorkshopService);
  private cs = inject(ColaboradorService);

  workshops     = signal<Workshop[]>([]);
  colaboradores = signal<Colaborador[]>([]);
  loading       = signal(true);

  private barChart?: Chart;
  private pieChart?: Chart;

  ngOnInit() {
    forkJoin([
      this.ws.getAll(),
      this.cs.getAll()
    ]).subscribe({
      next: ([workshops, colaboradores]) => {
        // para cada workshop busca o detalhe com colaboradores, também em paralelo
        const detalhes$ = workshops.map(w => this.ws.getById(w.id));

        forkJoin(detalhes$).subscribe({
          next: detalhados => {
            this.workshops.set(detalhados);
            this.colaboradores.set(colaboradores);
            this.loading.set(false);
            setTimeout(() => this.buildCharts(), 80);
          },
          error: () => this.loading.set(false)
        });
      },
      error: () => this.loading.set(false)
    });
  }

  ngOnDestroy() {
    this.barChart?.destroy();
    this.pieChart?.destroy();
  }

  private buildCharts() {
    this.buildBar();
    this.buildPie();
  }

  private buildBar() {
    if (!this.barCanvas) return;
    this.barChart?.destroy();

    const counts: Record<string, number> = {};
    this.colaboradores().forEach(c => { counts[c.id] = 0; });
    this.workshops().forEach(w =>
      (w.colaboradores ?? []).forEach(c => { counts[c.id] = (counts[c.id] ?? 0) + 1; })
    );

    const sorted = this.colaboradores()
      .map(c => ({ name: c.name, count: counts[c.id] ?? 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    this.barChart = new Chart(this.barCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: sorted.map(c => c.name),
        datasets: [{
          label: 'Workshops participados',
          data: sorted.map(c => c.count),
          backgroundColor: sorted.map((_, i) => `rgba(24, 95, 165, ${1 - i * 0.07})`),
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => ` ${ctx.parsed.y} workshop${ctx.parsed.y !== 1 ? 's' : ''}` } }
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { family: 'Geist, sans-serif', size: 12 }, color: '#6b6b66' } },
          y: { beginAtZero: true, ticks: { stepSize: 1, font: { family: 'Geist, sans-serif', size: 12 }, color: '#6b6b66' }, grid: { color: 'rgba(0,0,0,0.05)' } }
        }
      }
    });
  }

  private buildPie() {
    if (!this.pieCanvas) return;
    this.pieChart?.destroy();

    const past = this.workshops().filter(w => (w.colaboradores?.length ?? 0) > 0);
    if (!past.length) return;

    const palette = ['#185FA5', '#1D9E75', '#BA7517', '#D85A30', '#534AB7', '#639922', '#A32D2D', '#0F6E56'];

    this.pieChart = new Chart(this.pieCanvas.nativeElement, {
      type: 'doughnut',
      data: {
        labels: past.map(w => w.name),
        datasets: [{
          data: past.map(w => w.colaboradores!.length),
          backgroundColor: past.map((_, i) => palette[i % palette.length]),
          borderWidth: 2,
          borderColor: '#ffffff',
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '58%',
        plugins: {
          legend: {
            position: 'right',
            labels: { color: '#6b6b66', font: { family: 'Geist, sans-serif', size: 12 }, padding: 16, usePointStyle: true }
          },
          tooltip: { callbacks: { label: ctx => ` ${ctx.parsed} colaborador${ctx.parsed !== 1 ? 'es' : ''}` } }
        }
      }
    });
  }

  get totalPresencas() {
    return this.workshops().reduce((s, w) => s + (w.colaboradores?.length ?? 0), 0);
  }
}
