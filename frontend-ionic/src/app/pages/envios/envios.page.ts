import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { EnviosService } from '../../services/envios.service';

@Component({
  selector: 'app-envios',
  standalone: true,
  imports: [IonicModule, CommonModule],
  templateUrl: './envios.page.html',
  styleUrls: ['./envios.page.scss']
})
export class EnviosPage {
  loading = false;
  error = '';
  items: any[] = [];

  constructor(private svc: EnviosService) {}

  ngOnInit(): void { this.load(); }

  load() { this.loading = true; this.error = ''; this.svc.listarEnvios().subscribe({ next: r => { this.items = r || []; this.loading = false }, error: () => { this.error = 'No se pudo cargar la información'; this.loading = false } }); }
}
