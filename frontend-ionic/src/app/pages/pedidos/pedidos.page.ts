import { Component } from '@angular/core';
import { IonicModule, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PedidosService } from '../../services/pedidos.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './pedidos.page.html',
  styleUrls: ['./pedidos.page.scss']
})
export class PedidosPage {
  loading = false;
  error = '';
  pedidos: any[] = [];

  // Form defaults
  idCliente = 1;
  idProducto = 1;
  idBodega = 1;
  cantidad = 1;
  precioUnitario = 15000;

  creating = false;

  constructor(
    private pedidosService: PedidosService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  ngOnInit(): void {
    this.loadPedidos();
  }

  loadPedidos() {
    this.loading = true;
    this.error = '';
    this.pedidosService.obtenerPedidos().subscribe({
      next: (r) => { this.pedidos = r || []; this.loading = false; },
      error: (e) => { this.error = 'Error al cargar pedidos'; this.loading = false; }
    });
  }

  async crearPedido() {
    this.creating = true;
    this.error = '';
    const body = {
      idCliente: Number(this.idCliente),
      detalles: [
        {
          idProducto: Number(this.idProducto),
          idBodega: Number(this.idBodega),
          cantidad: Number(this.cantidad),
          precioUnitario: Number(this.precioUnitario)
        }
      ]
    };

    this.pedidosService.crearPedido(body).subscribe({
      next: async () => {
        this.creating = false;
        await this.showToast('Pedido creado correctamente');
        this.loadPedidos();
      },
      error: async (err) => {
        this.creating = false;
        const msg = err && err.error && err.error.message ? err.error.message : 'Error al crear pedido';
        await this.showToast(msg);
        this.error = msg;
      }
    });
  }

  goInventario() { this.router.navigate(['/inventario']); }
  goAvisos() { this.router.navigate(['/avisos']); }
  goDashboard() { this.router.navigate(['/dashboard']); }

  private async showToast(msg: string) {
    const t = await this.toastCtrl.create({ message: msg, duration: 3000, position: 'top' });
    await t.present();
  }
}
