import { Component } from '@angular/core';

import { Router,RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CATEGORIES } from '../../data/productos';

import { Auth } from '../../services/auth';
import { CarritoService } from '../../services/carrito-service';


@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    RouterLink,
    CommonModule,
  ],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  categorias = CATEGORIES.slice(0, 4);
  usuario: string | null = null;
  usuario_id: string | null = null;

  constructor(
    public authService: Auth,
    private router: Router,
    public carritoService: CarritoService,
  )  {
    this.authService.usuarioActual$.subscribe(u => {
      this.usuario = u ? u.username : null;
      this.usuario_id = u ? u.id : null;
    });
  }

  ngOnInit(): void {
    const usuario = this.authService.usuarioActual;
    let usuario_id = null;
    
    if(usuario) {
      usuario_id = usuario.id;
    }
    this.carritoService.guardarSumaCarrito(usuario_id);

  }

  cerrarSesion(): void {
    this.authService.logout();
    this.carritoService.guardarSumaCarrito(null);
    this.router.navigate(['/']);
  }
}
