import { Component, OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { Router } from '@angular/router';

import { PRODUCTOS, ProductoData } from '../../data/productos';
import { ProductItem } from '../../components/product-item/product-item';
import { Auth } from '../../services/auth';
import { CarritoService } from '../../services/carrito-service';

import { formatearPrecio, obtenerPorcentajeDcto, obtenerPrecioFinal } from '../../utils/product-utils';

import Swal from 'sweetalert2';
import { toastError } from '../../utils/swal-utils';

@Component({
  selector: 'app-producto',
  standalone: true,
  imports: [
    CommonModule,
    ProductItem
  ],
  templateUrl: './producto.html',
  styleUrl: './producto.css',
})
export class Producto implements OnInit {
  producto?: ProductoData;
  productosRelacionados: number[] = [];

  formatearPrecio = formatearPrecio;
  obtenerPorcentajeDcto = obtenerPorcentajeDcto;
  obtenerPrecioFinal = obtenerPrecioFinal;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public authService: Auth,
    public carritoService: CarritoService,
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = String(params.get('slug'));
      this.obtenerProducto(slug);
    });
  }

  private obtenerProducto(slug: string): void {
    this.producto = PRODUCTOS.find((producto) => producto.slug === slug);

    if(this.producto) {
      let categoria = this.producto.category;
      let id = this.producto.id;
      
      const rel = PRODUCTOS.filter((p) => {
        return p.category === categoria && p.id !== id;
      }).slice(0, 3);

      const ids = rel.map(p => p.id);
      this.productosRelacionados = ids;
    } else {
      this.router.navigate(['/404']);
      return;
    }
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
