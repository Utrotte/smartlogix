import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { PagosService } from '../../services/pagos.service';

@Component({
  selector: 'app-pagos',
  standalone: true,
  imports: [IonicModule, CommonModule],
  templateUrl: './pagos.page.html',
  styleUrls: ['./pagos.page.scss']
})
export class PagosPage {
  loading = false;
  error = '';
  items: any[] = [];

  constructor(private svc: PagosService) {}

  ngOnInit(): void { this.load(); }

  load() { this.loading = true; this.error = ''; this.svc.listarPagos().subscribe({ next: r => { this.items = r || []; this.loading = false }, error: () => { this.error = 'No se pudo cargar la información'; this.loading = false } }); }
}
