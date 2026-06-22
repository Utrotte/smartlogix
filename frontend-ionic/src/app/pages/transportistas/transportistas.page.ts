import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { TransportistasService } from '../../services/transportistas.service';

@Component({
  selector: 'app-transportistas',
  standalone: true,
  imports: [IonicModule, CommonModule],
  templateUrl: './transportistas.page.html',
  styleUrls: ['./transportistas.page.scss']
})
export class TransportistasPage {
  loading = false;
  error = '';
  items: any[] = [];

  constructor(private svc: TransportistasService) {}

  ngOnInit(): void { this.load(); }

  load() { this.loading = true; this.error = ''; this.svc.listarTransportistas().subscribe({ next: r => { this.items = r || []; this.loading = false }, error: () => { this.error = 'No se pudo cargar la información'; this.loading = false } }); }
}
