
export interface Usuario {
    id: string;
    name: string;
    username: string;
    email: string;
    pass: string;
    birthdate: Date;
    address: string | null;
    role: string;
}

export interface UsuarioVip {
    id: string;
    usuario_id: string;
    card_number: number;
    start_date: Date;
    end_date: Date;
}

export const USUARIO_PRUEBA: Usuario[] = [
    {
        id: '1-prueba',
        name: 'Prueba',
        username: 'u_prueba',
        email: 'prueba@micorreo.cl',
        pass: 'Prueba123',
        birthdate: new Date('1999-01-01'),
        address: 'sin dirección',
        role: 'BÁSICO'
    }
];

const fecha_actual = new Date();
const siete_dias = new Date(fecha_actual);
siete_dias.setDate(siete_dias.getDate() + 7);

export const USUARIO_VIP_PRUEBA: UsuarioVip[] = [
    // {
    //     id: '1-vip-prueba',
    //     usuario_id: '1-prueba_',
    //     card_number: 1111222233334444,
    //     start_date: fecha_actual,
    //     end_date: siete_dias
    // }
];
