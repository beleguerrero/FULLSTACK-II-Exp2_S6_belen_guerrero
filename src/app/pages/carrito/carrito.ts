import { Component } from '@angular/core';

import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { CarritoService } from '../../services/carrito-service';
import { Auth } from '../../services/auth';
import { PRODUCTOS, ProductoData } from '../../data/productos';
import { formatearPrecio, obtenerPorcentajeDcto, obtenerPrecioFinal } from '../../utils/product-utils';

interface ProductoCarrito {
  producto: ProductoData;
  cantidad: number;
};

@Component({
  selector: 'app-carrito',
  imports: [
    RouterLink,
    CommonModule,
  ],
  templateUrl: './carrito.html',
  styleUrl: './carrito.css',
})
export class Carrito {
  productosCarrito: ProductoCarrito[] = [];
  totalProductos: number = 0;
  totalProductosSinDcto: number = 0;
  totalEnvio: number = 4990;
  descuento: number = 0;
  descuento_vip: number = 0;
  totalFinal = 0;

  formatearPrecio = formatearPrecio;
  obtenerPorcentajeDcto = obtenerPorcentajeDcto;
  obtenerPrecioFinal = obtenerPrecioFinal;

  constructor(
    public carritoService: CarritoService,
    public authService: Auth
  ) {}

  ngOnInit(): void {

    this.carritoService.carritoActual$.subscribe(carrito => {
      if(!carrito) {
        this.productosCarrito = [];
        return;
      }

      this.productosCarrito = carrito.detalles.map(
        detalle => {
          const producto = PRODUCTOS.find(
            p => p.id === detalle.producto_id
          );

          if(!producto) return null;

          return {
            producto,
            cantidad: detalle.cantidad
          };
        }
      ).filter(
        (item): item is ProductoCarrito => item !== null
      );

      const es_vip = this.authService.esVip;
      this.totalProductos = this.productosCarrito.reduce(
        (total, item) => total + (obtenerPrecioFinal(item.producto, es_vip) * item.cantidad), 0
      );

      this.totalProductosSinDcto = this.productosCarrito.reduce(
        (total, item) => total + (item.producto.price * item.cantidad), 0
      );


      const totalDcto = this.productosCarrito.reduce(
        (total, item) => total + (obtenerPrecioFinal(item.producto, false) * item.cantidad), 0
      );
      this.descuento = (this.totalProductosSinDcto - totalDcto);


      if(es_vip) {
        let totalVip = this.productosCarrito.reduce(
          (total, item) => total + (obtenerPrecioFinal(item.producto, es_vip) * item.cantidad), 0
        );
        this.descuento_vip = ((this.totalProductosSinDcto - totalVip) - this.descuento);
        this.totalEnvio = 0;
      }

      this.totalFinal = this.totalProductos + this.totalEnvio;
    });
  }


  cambioCantidad(pc: ProductoCarrito, event: Event): void {
    const cantidad = Number((event.target as HTMLSelectElement).value);
    const producto_id = pc.producto.id;
    const carrito =  this.carritoService.carritoActual;
    
    if(carrito) {
      this.carritoService.actualizarCarrito(carrito.id, producto_id, cantidad);
    }
  }

  eliminarProductoCarrito(producto_id: number): void {
    const carrito = this.carritoService.carritoActual;

    if(carrito) {
      this.carritoService.actualizarCarrito(carrito.id, producto_id, 0);
    }
  }
}
