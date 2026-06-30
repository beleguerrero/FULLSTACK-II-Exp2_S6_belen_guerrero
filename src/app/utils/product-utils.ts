
import { ProductoData } from "../data/productos";


/**
 * Retorna un precio en formato $ 00.000.
 * @param precio Precio numérico.
 * @returns El mismo precio en formateado.
 */
export function formatearPrecio(precio: number): string {
  return '$ ' + precio.toLocaleString('es-CL');
}



/**
 * Obtiene el número de descuento de un producto.
 * @param producto Objeto ProductoData.
 * @param es_vip Boolean que indica si debe aplicar el descuento para los VIP.
 * @returns Número de descuento.
 */
export function obtenerPorcentajeDcto(producto:ProductoData, es_vip :boolean): number {
	const precioFinal = obtenerPrecioFinal(producto, es_vip);

	return Math.round(
		(1 - precioFinal / producto.price) * 100
	);
}


/**
 * Calcula el precio final de un producto, ya sea si tiene descuento y/o VIP.
 * @param producto Objeto ProductoData.
 * @param es_vip Boolean que indica si debe aplicar el descuento para los VIP.
 * @returns Precio final de un producto.
 */
export function obtenerPrecioFinal(producto: ProductoData, es_vip: boolean): number {
	let precio = producto.price;

	if(producto.discount_amount) {
		precio -= producto.discount_amount;
	}

	if(es_vip) {
		precio = precio * ((100 - 10) / 100);
	}

	return Math.round(precio);
}
