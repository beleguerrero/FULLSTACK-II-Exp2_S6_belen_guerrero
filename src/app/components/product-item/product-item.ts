import { Component, Input } from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { PRODUCTOS, ProductoData } from '../../data/productos';

import { Auth } from '../../services/auth';
import { CarritoService } from '../../services/carrito-service';

import { formatearPrecio, obtenerPorcentajeDcto, obtenerPrecioFinal } from '../../utils/product-utils';

import Swal from 'sweetalert2';
import { toastError } from '../../utils/swal-utils';

@Component({
  selector: 'app-product-item',
  imports: [
    CommonModule,
    RouterLink,
  ],
  templateUrl: './product-item.html',
  styleUrl: './product-item.css',
})
export class ProductItem {
  @Input() categoria?: string;
  @Input() ids?: number[];
  productos: ProductoData[] = PRODUCTOS;

  formatearPrecio = formatearPrecio;
  obtenerPorcentajeDcto = obtenerPorcentajeDcto;
  obtenerPrecioFinal = obtenerPrecioFinal;

  constructor(
    public authService: Auth,
    private carritoService: CarritoService
  ) {}


  get productosFiltrados(): ProductoData[] {

    if(this.categoria) {
      return this.productos.filter(p => p.category === this.categoria);
    }

    if(this.ids?.length) {
      return this.productos.filter(p => this.ids!.includes(p.id));
    }
    
    return this.productos;
  }
  
  agregarAlCarrito(producto_id: number): void {
    const usuario = this.authService.usuarioActual;

    let usuario_id = null;

    if(usuario) {
      usuario_id = usuario.id;
    }

    const resultado = this.carritoService.agregarCarrito(usuario_id, producto_id);
    if(resultado.estado === 0) {
      toastError(resultado.respuesta);
    }
  }
}
