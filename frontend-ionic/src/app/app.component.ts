import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { IonApp, IonRouterOutlet, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  gridOutline,
  cartOutline,
  peopleOutline,
  pricetagOutline,
  cubeOutline,
  cardOutline,
  busOutline,
  carOutline,
  gitBranchOutline,
  businessOutline,
  notificationsOutline,
  searchOutline,
  chevronDownOutline,
  chevronBackOutline,
  chevronForwardOutline,
  personCircleOutline,
  logOutOutline,
  settingsOutline,
  warningOutline,
  cubeSharp,
  storefrontOutline
} from 'ionicons/icons';

interface MenuItem {
  label: string;
  route: string;
  icon: string;
}

interface AvisoTopbar {
  titulo: string;
  descripcion: string;
  fecha: string;
  tipo: 'informacion' | 'advertencia' | 'critico';
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
  NgIf,
  NgFor,
  IonApp,
  IonRouterOutlet,
  IonIcon,
  RouterLink,
  RouterLinkActive
],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  currentUrl = '';
  sidebarCollapsed = false;

  mostrarMenuAvisos = false;
  mostrarMenuUsuario = false;

  usuario = {
    nombre: 'Juan Pérez',
    rol: 'Administrador'
  };

  avisosTopbar: AvisoTopbar[] = [
    {
      titulo: 'Pago rechazado',
      descripcion: 'El pedido #PED-10480 fue rechazado por validación comercial.',
      fecha: 'Hoy, 09:47',
      tipo: 'critico'
    },
    {
      titulo: 'Stock bajo',
      descripcion: 'El producto “Parlante Bluetooth X9” tiene stock crítico.',
      fecha: 'Hoy, 10:32',
      tipo: 'advertencia'
    },
    {
      titulo: 'Transportista sin cupos',
      descripcion: 'Logística Express no tiene cupos disponibles para hoy.',
      fecha: 'Ayer, 16:20',
      tipo: 'informacion'
    }
  ];

  menuItems: MenuItem[] = [
    { label: 'Panel principal', route: '/dashboard', icon: 'grid-outline' },
    { label: 'Pedidos', route: '/pedidos', icon: 'cart-outline' },
    { label: 'Clientes', route: '/clientes', icon: 'people-outline' },
    { label: 'Catálogo', route: '/productos', icon: 'pricetag-outline' },
    { label: 'Inventario', route: '/inventario', icon: 'cube-outline' },
    { label: 'Pagos', route: '/pagos', icon: 'card-outline' },
    { label: 'Envíos', route: '/envios', icon: 'bus-outline' },
    { label: 'Transportistas', route: '/transportistas', icon: 'car-outline' },
    { label: 'Rutas', route: '/rutas', icon: 'git-branch-outline' },
    { label: 'Bodegas', route: '/bodegas', icon: 'business-outline' },
    { label: 'Avisos', route: '/avisos', icon: 'notifications-outline' },
  ];

  constructor(private router: Router) {
    addIcons({
      'grid-outline': gridOutline,
      'cart-outline': cartOutline,
      'people-outline': peopleOutline,
      'pricetag-outline': pricetagOutline,
      'cube-outline': cubeOutline,
      'card-outline': cardOutline,
      'bus-outline': busOutline,
      'car-outline': carOutline,
      'git-branch-outline': gitBranchOutline,
      'business-outline': businessOutline,
      'notifications-outline': notificationsOutline,
      'search-outline': searchOutline,
      'chevron-down-outline': chevronDownOutline,
      'chevron-back-outline': chevronBackOutline,
      'chevron-forward-outline': chevronForwardOutline,
      'person-circle-outline': personCircleOutline,
      'log-out-outline': logOutOutline,
      'settings-outline': settingsOutline,
      'warning-outline': warningOutline,
      'cube-sharp': cubeSharp,
      'storefront-outline': storefrontOutline
    });

    this.currentUrl = this.router.url;

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentUrl = event.urlAfterRedirects;
        this.mostrarMenuAvisos = false;
        this.mostrarMenuUsuario = false;
      });

    this.cargarUsuarioDesdeSesion();
  }

  get isLoginPage(): boolean {
    return this.currentUrl === '/login' || this.currentUrl === '';
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  toggleAvisos(): void {
    this.mostrarMenuAvisos = !this.mostrarMenuAvisos;
    this.mostrarMenuUsuario = false;
  }

  toggleUsuario(): void {
    this.mostrarMenuUsuario = !this.mostrarMenuUsuario;
    this.mostrarMenuAvisos = false;
  }

  irAPerfil(): void {
    this.mostrarMenuUsuario = false;
    this.router.navigateByUrl('/home');
  }

  cerrarSesion(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    this.mostrarMenuUsuario = false;
    this.router.navigateByUrl('/login');
  }

  cerrarMenusTopbar(): void {
    this.mostrarMenuAvisos = false;
    this.mostrarMenuUsuario = false;
  }

  obtenerIniciales(): string {
    const partes = this.usuario.nombre.trim().split(' ');
    if (partes.length >= 2) {
      return `${partes[0][0]}${partes[1][0]}`.toUpperCase();
    }
    return this.usuario.nombre.substring(0, 2).toUpperCase();
  }

  obtenerClaseAviso(tipo: string): string {
    switch (tipo) {
      case 'critico':
        return 'critico';
      case 'advertencia':
        return 'advertencia';
      default:
        return 'informacion';
    }
  }

  private cargarUsuarioDesdeSesion(): void {
    const usuarioGuardado = localStorage.getItem('auth_user');

    if (!usuarioGuardado) {
      return;
    }

    try {
      const usuario = JSON.parse(usuarioGuardado);

      this.usuario = {
        nombre:
          usuario?.nombre ||
          usuario?.nombreCompleto ||
          usuario?.usuario ||
          'Juan Pérez',
        rol:
          usuario?.rol ||
          usuario?.nombreRol ||
          'Administrador'
      };
    } catch {
      this.usuario = {
        nombre: 'Juan Pérez',
        rol: 'Administrador'
      };
    }
  }
}