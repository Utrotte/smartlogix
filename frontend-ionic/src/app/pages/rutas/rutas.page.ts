import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { RutasService } from '../../services/rutas.service';

@Component({
  selector: 'app-rutas',
  standalone: true,
  imports: [IonicModule, CommonModule],
  templateUrl: './rutas.page.html',
  styleUrls: ['./rutas.page.scss']
})
export class RutasPage {
  loading = false;
  error = '';
  items: any[] = [];

  constructor(private svc: RutasService) {}

  ngOnInit(): void { this.load(); }

  load() { this.loading = true; this.error = ''; this.svc.listarRutas().subscribe({ next: r => { this.items = r || []; this.loading = false }, error: () => { this.error = 'No se pudo cargar la información'; this.loading = false } }); }
}
