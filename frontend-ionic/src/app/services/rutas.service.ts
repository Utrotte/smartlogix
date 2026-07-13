import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RutasService {
  constructor(private api: ApiService) {}

  listarRutas(): Observable<any> {
    return this.api.get('/rutas');
  }

  listarRutasActivas(): Observable<any> {
    return this.api.get('/rutas/activas');
  }

  crearRuta(datos: any): Observable<any> {
    return this.api.post('/rutas', datos);
  }

  obtenerRutasPorZona(zona: string): Observable<any> {
    return this.api.get(`/rutas/zona/${zona}`);
  }
}
