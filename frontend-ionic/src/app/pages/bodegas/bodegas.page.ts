import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { BodegasService } from '../../services/bodegas.service';

@Component({
  selector: 'app-bodegas',
  standalone: true,
  imports: [IonicModule, CommonModule],
  templateUrl: './bodegas.page.html',
  styleUrls: ['./bodegas.page.scss']
})
export class BodegasPage {
  loading = false;
  error = '';
  items: any[] = [];

  constructor(private svc: BodegasService) {}

  ngOnInit(): void { this.load(); }

  load() { this.loading = true; this.error = ''; this.svc.listarBodegas().subscribe({ next: r => { this.items = r || []; this.loading = false }, error: () => { this.error = 'No se pudo cargar la información'; this.loading = false } }); }
}
