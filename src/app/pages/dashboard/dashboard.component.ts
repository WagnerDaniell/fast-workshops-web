import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { WorkshopListComponent } from './workshop-list/workshop-list.component';
import { ColaboradorListComponent } from './colaborador-list/colaborador-list.component';
import { ChartsComponent } from './charts/charts.component';

type Tab = 'workshops' | 'colaboradores' | 'graficos';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [ WorkshopListComponent, ColaboradorListComponent, ChartsComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {
  private auth = inject(AuthService);

  userName = this.auth.getUserName();
  activeTab = signal<Tab>('workshops');

  setTab(tab: Tab) {
    this.activeTab.set(tab);
  }

  logout() {
    this.auth.logout();
  }
}
