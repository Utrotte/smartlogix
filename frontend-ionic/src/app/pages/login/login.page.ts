import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, NgIf],
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  correo = 'admin@smartlogix.cl';
  password = 'admin123';
  mostrarPassword = false;

  cargando = false;
  mensajeError = '';

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  iniciarSesion(): void {
    this.mensajeError = '';

    if (!this.correo.trim() || !this.password.trim()) {
      this.mensajeError = 'Debes ingresar correo y contraseña.';
      return;
    }

    this.cargando = true;

    this.authService.iniciarSesion(this.correo, this.password).subscribe({
      next: (loginCorrecto) => {
        this.cargando = false;

        if (loginCorrecto) {
          this.router.navigateByUrl('/dashboard');
          return;
        }

        this.mensajeError = 'No se pudo iniciar sesión. Revisa tus credenciales.';
      },
      error: (error) => {
        this.cargando = false;

        if (error.status === 401 || error.status === 403) {
          this.mensajeError = 'Correo o contraseña incorrectos.';
          return;
        }

        if (error.status === 0) {
          this.mensajeError = 'No hay conexión con el backend. Revisa API Gateway y Eureka.';
          return;
        }

        this.mensajeError = 'Ocurrió un error al iniciar sesión.';
      }
    });
  }
}