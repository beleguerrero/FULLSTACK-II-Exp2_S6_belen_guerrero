
export interface DetalleCarritoData {
    producto_id: number;
    cantidad: number;
}


export interface CarritoData {
    id: string;
    usuario_id: string | null;
    detalles: DetalleCarritoData[];
}

export const CARRITO_VACIO: CarritoData[] = [];
