import { Component, OnInit, OnDestroy, ViewChild, ElementRef, inject, signal } from '@angular/core';
import { ColaboradorStats, WorkshopStats } from '../../../core/models/stats.model';
import { StatsService } from '../../../core/services/stats.service'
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

  private statsService = inject(StatsService);

  colaboradoresStats = signal<ColaboradorStats[]>([]);
  workshopsStats     = signal<WorkshopStats[]>([]);
  loading            = signal(true);

  private barChart?: Chart;
  private pieChart?: Chart;

  ngOnInit() {
    forkJoin([
      this.statsService.getColaboradoresParticipacao(),
      this.statsService.getWorkshopsParticipacao()
    ]).subscribe({
      next: ([colaboradores, workshops]) => {
        this.colaboradoresStats.set(colaboradores);
        this.workshopsStats.set(workshops);
        this.loading.set(false);
        setTimeout(() => this.buildCharts(), 80);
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

    const data = this.colaboradoresStats().slice(0, 10);

    this.barChart = new Chart(this.barCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: data.map(c => c.name),
        datasets: [{
          label: 'Workshops participados',
          data: data.map(c => c.totalWorkshops),
          backgroundColor: data.map((_, i) => `rgba(24, 95, 165, ${1 - i * 0.07})`),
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

    const data = this.workshopsStats().filter(w => w.totalColaboradores > 0);
    if (!data.length) return;

    const palette = ['#185FA5', '#1D9E75', '#BA7517', '#D85A30', '#534AB7', '#639922', '#A32D2D', '#0F6E56'];

    this.pieChart = new Chart(this.pieCanvas.nativeElement, {
      type: 'doughnut',
      data: {
        labels: data.map(w => w.name),
        datasets: [{
          data: data.map(w => w.totalColaboradores),
          backgroundColor: data.map((_, i) => palette[i % palette.length]),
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

  get totalPresencas(): number {
    return this.workshopsStats().reduce((s, w) => s + w.totalColaboradores, 0);
  }
}