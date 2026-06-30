
import { Injectable } from "@angular/core";
import { BehaviorSubject } from "rxjs";

import { CarritoData, CARRITO_VACIO } from "../data/carrito";

const CLAVE_CARRITOS = 'rottenAppleCarritos';

/**
 * Servicios para el carrito.
 */
@Injectable({
    providedIn: 'root'
})
export class CarritoService {

	private carritos: CarritoData[] = this.cargarCarritos();

	private sumaCarritoSubject = new BehaviorSubject<number> (0);
	sumaCarrito$ = this.sumaCarritoSubject.asObservable();

	private carritoActualSubject = new BehaviorSubject<CarritoData | null> (null);
	carritoActual$ = this.carritoActualSubject.asObservable();

	guardarSumaCarrito(usuario_id: string | null): void {
		this.sumaCarritoSubject.next(this.obtenerSumaCantidad(usuario_id));
		this.guardarCarritoActual(usuario_id);
	}

	guardarCarritoActual(usuario_id: string | null): void {
		const carritos = this.obtenerCarritos();

		const carritoEncontrado = carritos.find(
			c => c.usuario_id === usuario_id
		);

		if(carritoEncontrado) {
			this.carritoActualSubject.next(carritoEncontrado);
		} else {
			this.carritoActualSubject.next(null);
		}
	}

	get carritoActual(): CarritoData | null {
		return this.carritoActualSubject.value;
	}

	private cargarCarritos(): CarritoData[] {
		const carritosGuardados = localStorage.getItem(CLAVE_CARRITOS);

		if(!carritosGuardados) {
			localStorage.setItem(CLAVE_CARRITOS, JSON.stringify(CARRITO_VACIO));
			return CARRITO_VACIO;
		}

		try {
			return JSON.parse(carritosGuardados) as CarritoData[];
		} catch {
			localStorage.setItem(CLAVE_CARRITOS, JSON.stringify(CARRITO_VACIO));
			return CARRITO_VACIO;
		}
	}

	private guardarCarritos(usuario_id:string | null): void {
		localStorage.setItem(CLAVE_CARRITOS, JSON.stringify(this.carritos));
		this.guardarSumaCarrito(usuario_id);
	}

	obtenerCarritos(): CarritoData[] {
		return [...this.carritos];
	}



	/**
	 * Acualiza la cantidad de un producto en un carrito
	 * @param carrito_id ID del carrito.
	 * @param producto_id ID del producto.
	 * @param cantidad cantidad que se actualizará. Si es nulo solo agrega uno. Si es 0 elimina.
	 * @returns Objeto con estado y respuesta.
	 * - estado: 0 error | 1 correcto.
	 * - respuesta: mensaje.
	 */
	actualizarCarrito(carrito_id: string | null, producto_id: number, cantidad: number | null): { estado: number; respuesta: string } {
		const carritos = this.carritos;
		

		const carritoEncontrado = carritos.find(
			c => c.id === carrito_id
		);

		if(carritoEncontrado) {
			// ver si ya hay detalle con el mismo producto
			const detalles = carritoEncontrado.detalles;
			
			const productoDetalleEncontrado = detalles.find(
				pd => pd.producto_id === producto_id
			);

			if(productoDetalleEncontrado) {
					if(cantidad === null) {
						// botón agregar al carrito, se agrega uno más

						if(productoDetalleEncontrado.cantidad < 10) {
							productoDetalleEncontrado.cantidad ++;
						} else {
							return {
								estado: 0,
								respuesta: 'No puede agregar más del mismo producto'
							}
						}

					} else {
						if(cantidad === 0) {
							// eliminar
							const indice = detalles.findIndex(d => d.producto_id === producto_id);
							if(indice !== -1) {
								detalles.splice(indice, 1);
							}

							if(carritoEncontrado.detalles.length === 0) {
								this.carritos = this.carritos.filter(
									c => c.id !== carritoEncontrado.id
								);
							}
						} else {

							if(cantidad <= 10) {
								productoDetalleEncontrado.cantidad = cantidad;
							} else {
								return {
									estado: 0,
									respuesta: 'No puede agregar más del mismo producto'
								}
							}

						}
					}
			} else {
				detalles.push({
					producto_id: producto_id,
					cantidad: 1
				})
			}
			this.guardarCarritos(carritoEncontrado.usuario_id);
			
			return {
				estado: 1,
				respuesta: 'Agregado correctamente'
			}
		}

		return {
			estado: 1,
			respuesta: 'Carrito no encontrado'
		}
	}



	/**
	 * Agrega UN producto al carrito, si no existe lo crea.
	 * @param usuario_id ID del usuario.
	 * @param producto_id ID del producto.
	 * @returns Objeto con estado y respuesta.
	 * - estado: 0 error | 1 correcto.
	 * - respuesta: mensaje.
	 */
	agregarCarrito(usuario_id: string | null, producto_id: number): { estado: number; respuesta: string } {
		const carritos = this.carritos;

		const carritoEncontrado = carritos.find(
			c => c.usuario_id === usuario_id
		);

		if(carritoEncontrado) {
			// actualizar
			return this.actualizarCarrito(carritoEncontrado.id, producto_id, null);
		} else {
			const nuevoCarrito: CarritoData = {
				id: crypto.randomUUID(),
				usuario_id: usuario_id,
				detalles: [{
					producto_id: producto_id,
					cantidad: 1
				}]
			}

			this.carritos = [...this.carritos, nuevoCarrito];
			this.guardarCarritos(usuario_id);
		}

		return {
			estado: 1,
			respuesta : 'Agregado correctamente'
		}
	}


	/**
	 * Retorna la suma de todos los productos del carrito de un usuario.
	 * @param usuario_id ID del usuario.
	 * @returns number con la cantidad total.
	 */
	obtenerSumaCantidad(usuario_id: string | null): number {
		let cantidad = 0;

		const carritos = this.obtenerCarritos();
		const carritoEncontrado = carritos.find(
			c => c.usuario_id === usuario_id
		);

		if(carritoEncontrado) {
			const detalles = carritoEncontrado.detalles;
			cantidad = detalles.reduce((total, detalle) => total + detalle.cantidad, 0);
		}

		return cantidad;
	}


}
