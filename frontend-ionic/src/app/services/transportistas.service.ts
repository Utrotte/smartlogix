import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TransportistasService {
  constructor(private api: ApiService) {}

  listarTransportistas(): Observable<any> {
    return this.api.get('/transportistas');
  }

  listarTransportistasActivos(): Observable<any> {
    return this.api.get('/transportistas/activos');
  }

  crearTransportista(datos: any): Observable<any> {
    return this.api.post('/transportistas', datos);
  }

  obtenerRutas(): Observable<any> {
    return this.api.get('/rutas');
  }

  obtenerTarifas(): Observable<any> {
    return this.api.get('/tarifas');
  }
}
