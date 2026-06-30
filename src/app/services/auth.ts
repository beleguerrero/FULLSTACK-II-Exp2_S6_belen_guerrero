
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { Usuario, USUARIO_PRUEBA, UsuarioVip, USUARIO_VIP_PRUEBA } from '../data/usuarios';

const CLAVE_USUARIOS = 'rottenAppleUsuarios';
const CLAVE_USUARIOS_VIP = 'rottenAppleUsuariosVip';
const CLAVE_SESION = 'rottenAppleSesion'

/**
 * Servicios de autenticación.
 */
@Injectable({
    providedIn: 'root'
})
export class Auth {

    private usuarios: Usuario[] = this.cargarUsuarios();
    private usuarios_vip: UsuarioVip[] = this.cargarUsuariosVip();

    private usuarioActualSubject = new BehaviorSubject<Usuario | null>(
        this.cargarSesion()
    )

    usuarioActual$ = this.usuarioActualSubject.asObservable();

    get usuarioActual(): Usuario | null {
        return this.usuarioActualSubject.value;
    }

    get logueado(): boolean {
        return this.usuarioActual !== null;
    }

    get esVip(): boolean {
        if(!this.logueado) return false;
        if(this.usuarioActual && this.usuarioActual.role === 'VIP') return true;
        return false;
    }

    obtenerUsuarios(): Usuario[] {
        return [...this.usuarios];
    }


    
    /**
     * Crea un nuevo usuario. Rol BÁSICO por defecto. 
     * @param nombre Nombre para el usuario.
     * @param usuario Usuario que tendrá el usuario. Debe ser único.
     * @param correo Correo electrónico del usuario. Debe ser único.
     * @param pass Contraseña del usuario.
     * @param re_pass 
     * @param fecha_nacimiento Fecha de nacimiento del usuario.
     * @param direccion Dirección del usuario.
     * @returns Objeto con estado y respuesta.
	 * - estado: 0 error | 1 correcto.
	 * - respuesta: mensaje.
     */
    registrar(nombre: string, usuario: string, correo: string, pass: string, re_pass: string, fecha_nacimiento: string, direccion: string): { estado: number; respuesta: string } {
        const nombre_limpio = nombre.trim();
        const usuario_limpio = usuario.trim().toLowerCase();
        const correo_limpio = correo.trim().toLowerCase();
        const pass_limpio = pass.trim();
        const re_pass_limpio = re_pass.trim();
        const direccion_limpio = direccion.trim();

        const usuarios = this.obtenerUsuarios();

        const existeCorreo = usuarios.some(
            u => u.email.toLowerCase() === correo_limpio
        );
        
        if(existeCorreo) {
            return {
                estado: 0,
                respuesta: 'Ya existe una cuenta con ese correo',
            }
        }

        const existeUsuario = usuarios.some(
            u => u.username.toLowerCase() === usuario_limpio
        );
        
        if(existeUsuario) {
            return {
                estado: 0,
                respuesta: 'Ya existe una cuenta con ese usuario',
            }
        }
        
        const nuevoUsuario: Usuario = {
            id: crypto.randomUUID(),
            name: nombre_limpio,
            username: usuario_limpio,
            email: correo_limpio,
            pass: pass_limpio,
            birthdate: new Date(fecha_nacimiento),
            address: direccion_limpio,
            role: 'BÁSICO'
        }

        this.usuarios = [...this.usuarios, nuevoUsuario];
        this.guardarUsuarios();

        return {
            estado: 1,
            respuesta: 'Usuario creado correctamente',
        };
    }


    /**
     * Guarda una sesión para el usuario siempre y cuando el correo y la contraseña coincidan con los datos del usuario.
     * Actualiza el rol del usuario si corresponde.
     * @param correo Correo electrónico del usuario.
     * @param pass Contraseña del usuario.
     * @returns Objeto con estado y respuesta.
	 * - estado: 0 error | 1 correcto.
	 * - respuesta: mensaje.
     */
    login(correo: string, pass: string): { estado: number, respuesta: string } {
        const correo_limpio = correo.trim().toLowerCase();
        const pass_limpio = pass.trim();

        const usuarios = this.obtenerUsuarios()

        const usuarioEncontrado = usuarios.find(
            u => 
                u.email.toLowerCase() === correo_limpio &&
                u.pass === pass_limpio
        );

        if(!usuarioEncontrado) {
            return {
                estado: 0,
                respuesta: 'Correo o clave incorrecta'
            }
        }

        // revisar si es vip vigente
        const es_vip = this.esUsuarioVip(usuarioEncontrado.id);
        const rol = usuarioEncontrado.role;
        if(es_vip && rol !=='VIP') {
            this.actualizarUsuario(usuarioEncontrado.id,null,null,null,null,null,null,'VIP');
        }
        if(!es_vip && rol !=='BÁSICO') {
            this.actualizarUsuario(usuarioEncontrado.id,null,null,null,null,null,null,'BÁSICO');
        }


        this.guardarSesion(usuarioEncontrado);

        return {
            estado: 1,
            respuesta: 'Inicio sesión correcto'
        }
    }



    /**
     * Retorna un bool que indica si el usuario es VIP o no.
     * Revisa si existe en usuarios_vip y su fecha de término.
     * @param usuario_id ID del usuario.
     * @returns boolean que indica si es o no un usuario VIP.
     */
    private esUsuarioVip(usuario_id:string): boolean {

        const vipEncontrado = this.usuarios_vip.find(
            vip => vip.usuario_id === usuario_id
        )

        if(vipEncontrado) {
            // revisar fecha de término
            const fecha_actual = new Date();
            const fecha_termino = new Date(vipEncontrado.end_date);

            if(fecha_termino.setHours(0,0,0,0) > fecha_actual.setHours(0,0,0,0)) {
                return true;
            }
        }
        
        return false;
    }


    /**
     * Elimina sesión del session storage.
     */
    logout(): void {
        sessionStorage.removeItem(CLAVE_SESION);
        this.usuarioActualSubject.next(null);
    }

    private cargarSesion(): Usuario | null {
        const sesionGuardada = sessionStorage.getItem(CLAVE_SESION);

        if(!sesionGuardada) {
            return null;
        }

        try{
            return JSON.parse(sesionGuardada) as Usuario;
        } catch {
            sessionStorage.removeItem(CLAVE_SESION);
            return null;
        }
    }


    /**
     * Guarda un objeto usuario en el session storage.
     * @param usuario Objeto usuario.
     */
    guardarSesion(usuario: Usuario): void {
        sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
        this.usuarioActualSubject.next(usuario);
    }

    private cargarUsuarios(): Usuario[] {
        const usuariosGuardados = localStorage.getItem(CLAVE_USUARIOS);

        if(!usuariosGuardados) {
            localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(USUARIO_PRUEBA));
            return USUARIO_PRUEBA;
        }

        try {
            return JSON.parse(usuariosGuardados) as Usuario[];
        } catch {
            localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(USUARIO_PRUEBA));
            return USUARIO_PRUEBA;
        }
    }

    private cargarUsuariosVip(): UsuarioVip[] {
        const vipGuardados = localStorage.getItem(CLAVE_USUARIOS_VIP);

        if(!vipGuardados) {
            localStorage.setItem(CLAVE_USUARIOS_VIP, JSON.stringify(USUARIO_VIP_PRUEBA));
            return USUARIO_VIP_PRUEBA;
        }

        try {
            return JSON.parse(vipGuardados) as UsuarioVip[];
        } catch {
            localStorage.setItem(CLAVE_USUARIOS_VIP, JSON.stringify(USUARIO_VIP_PRUEBA));
            return USUARIO_VIP_PRUEBA;
        }
    }

    private guardarUsuarios(): void {
        localStorage.setItem(CLAVE_USUARIOS, JSON.stringify(this.usuarios));
    }

    private guardarUsuariosVip(): void {
        localStorage.setItem(CLAVE_USUARIOS_VIP, JSON.stringify(this.usuarios_vip));
    }



    /**
     * Permite acualizar los datos de un usuario.
     * @param id ID del usuario. Obligatorio.
     * @param nombre Nombre del usuario. Opcional.
     * @param usuario Usuario del usario. Opcional.
     * @param correo Correo electrónico del usuario. Opcional.
     * @param pass Contraseña del usuario. Opcional.
     * @param fecha_nacimiento Fecha de nacimiento del usuario. Opcional.
     * @param direccion Dirección del usuario. Opcional.
     * @param rol Rol para el usuario. Opcional.
     * @returns Objeto con estado y respuesta.
	 * - estado: 0 error | 1 correcto.
	 * - respuesta: mensaje.
     */
    actualizarUsuario(
        id: string,
        nombre: string | null,
        usuario: string | null,
        correo: string | null,
        pass: string | null,
        fecha_nacimiento: string | null,
        direccion: string | null,
        rol: string | null
    ): { estado: number; respuesta: string } {

        const usuarios = this.obtenerUsuarios()

        const usuarioEncontrado = usuarios.find(u => u.id === id);
        if(!usuarioEncontrado) {
            return {
                estado: 0,
                respuesta: 'No se encontró usuario',
            }
        }

        if(correo) {
            const existeCorreo = usuarios.some(
                u => u.email.toLowerCase() === correo.trim().toLowerCase()
            );
            
            if(existeCorreo) {
                return {
                    estado: 0,
                    respuesta: 'Ya existe una cuenta con ese correo'
                }
            }
        }

        if(usuario) {
            const existeUsuario = usuarios.some(
                u => u.username.toLowerCase() === usuario.trim().toLowerCase()
            );
            
            if(existeUsuario) {
                return {
                    estado: 0,
                    respuesta: 'Ya existe una cuenta con ese usuario',
                }
            }
        }
        
        if(nombre)           usuarioEncontrado.name      = nombre.trim();
        if(usuario)          usuarioEncontrado.username  = usuario.trim();
        if(correo)           usuarioEncontrado.email     = correo.trim();
        if(pass)             usuarioEncontrado.pass      = pass.trim();
        if(fecha_nacimiento) usuarioEncontrado.birthdate = new Date(fecha_nacimiento);
        if(direccion)        usuarioEncontrado.address   = direccion.trim();
        if(rol)              usuarioEncontrado.role      = rol.trim();

        this.guardarUsuarios();
        
        if(this.logueado) {
            this.guardarSesion(usuarioEncontrado);
        }

        return {
            estado: 1,
            respuesta: 'Usuario actualizado correctamente',
        };
    }



    /**
     * Agrega un nuevo usuario al local storage de usuario VIP.
     * @param usuario_id ID del usuario.
     * @param tarjeta Número de tarjeta.
     * @param fecha_inicio Fecha de inicio de la suscripción VIP.
     * @param fecha_termino Fecha de Término de la suscripción VIP.
     * @returns Objeto con estado y respuesta.
	 * - estado: 0 error | 1 correcto.
	 * - respuesta: mensaje.
     */
    registrar_vip(usuario_id: string, tarjeta: number, fecha_inicio: string, fecha_termino: string): { estado: number; respuesta: string } {
        
        const usuarios_vip = this.usuarios_vip;
        const usuarios = this.usuarios;

        const usuarioEncontrado = usuarios.find(
            u => u.id === usuario_id
        );

        if(!usuarioEncontrado) {
            return {
                estado: 0,
                respuesta: 'Usuario no encontrado'
            }
        }

        const es_vip = this.esUsuarioVip(usuario_id);
        
        if(es_vip) {
            return {
                estado: 0,
                respuesta: 'Ya es usuario vip',
            }
        }
        
        const nuevoUsuarioVip: UsuarioVip = {
            id: crypto.randomUUID(),
            usuario_id: usuario_id,
            card_number: tarjeta,
            start_date: new Date(fecha_inicio),
            end_date: new Date(fecha_termino)
        }

        this.usuarios_vip = [...this.usuarios_vip, nuevoUsuarioVip];
        this.guardarUsuariosVip();


        const rol = usuarioEncontrado.role;
        if(rol !=='VIP') {
            this.actualizarUsuario(usuario_id,null,null,null,null,null,null,'VIP');
        }

        return {
            estado: 1,
            respuesta: 'Usuario vip creado correctamente',
        };
    }



    /**
     * Permite actualizar los datos de un usuario VIP en el local storage de usuarios_vip.
     * @param usuario_id ID del usuario. Obligatorio.
     * @param tarjeta Número de tarjeta. Opcional.
     * @param fecha_inicio Fecha de inicio de la suscripción VIP. Opcional.
     * @param fecha_termino Fecha de término de la suscripcipon VIP. Opcional.
     * @returns Objeto con estado y respuesta.
	 * - estado: 0 error | 1 correcto.
	 * - respuesta: mensaje.
     */
    actualizarUsuarioVip(
        usuario_id: string,
        tarjeta: number | null,
        fecha_inicio: Date | null,
        fecha_termino: Date | null
    ): { estado: number; respuesta: string } {

        const usuarios_vip = this.usuarios_vip;

        const vipEncontrado = usuarios_vip.find(vip => vip.usuario_id === usuario_id);
        if(!vipEncontrado) {
            return {
                estado: 0,
                respuesta: 'No se encontró usuario vip',
            }
        }

        if(tarjeta)         vipEncontrado.card_number = tarjeta;
        if(fecha_inicio)    vipEncontrado.start_date  = fecha_inicio;
        if(fecha_termino)   vipEncontrado.end_date    = fecha_termino;

        this.usuarios_vip = [...this.usuarios_vip, vipEncontrado];
        this.guardarUsuariosVip();

        return {
            estado: 1,
            respuesta: 'Usuario vip actualizado correctamente',
        };
    }



    /**
     * Premite obtener el ID de un usuario por su correo.
     * @param correo Correo electrónico del usuario.
     * @returns ID del usuario, puede ser nulo.
     */
    obtenerUsuarioId(correo:string): string | null {
        const correo_limpio = correo.trim().toLowerCase();
        const usuarios = this.obtenerUsuarios();
        
        const usuarioEncontrado = usuarios.find(
            u => u.email.toLowerCase() === correo_limpio
        );
        if(usuarioEncontrado) {
            return usuarioEncontrado.id;
        }
        return null;
    }
}
