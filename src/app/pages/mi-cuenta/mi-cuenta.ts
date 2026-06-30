import { Component } from '@angular/core';

import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import { FormGroup } from '@angular/forms';

import { Auth } from '../../services/auth';

import { getHtmlErrores, obtenerErroresFormulario, getFechaStr } from '../../utils/form-util';
import { passValidator, passIgualesValidator, edadMinimaValidator } from '../../validators/custom-validators';
import { toastError, toastSuccess } from '../../utils/swal-utils';

@Component({
  selector: 'app-mi-cuenta',
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
  ],
  templateUrl: './mi-cuenta.html',
  styleUrl: './mi-cuenta.css',
})
export class MiCuenta {

  formularioMiCuenta: FormGroup;
  formularioPass: FormGroup;

  enviado: boolean = false;
  estado: number = 0;
  respuesta: string = 'Ha ocurrido un error';
  
  enviado_pass: boolean = false;
  estado_pass: number = 0;
  respuesta_pass: string = 'Ha ocurrido un error';
  
  
  constructor(
    public authService: Auth,
    private fb: FormBuilder
  ) {
    this.formularioMiCuenta = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      usuario: ['', [Validators.required, Validators.minLength(3)]],
      correo: ['', [Validators.required, Validators.email]],
      fecha_nacimiento: ['', [Validators.required, edadMinimaValidator(13)]],
      direccion: ['']
    });
    this.formularioPass = this.fb.group({
      pass: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(18), passValidator()]],
      re_pass: ['', [Validators.required]],
    }, {
      validators: [passIgualesValidator('pass', 're_pass')]
    });

    const usuarioActual = this.authService.usuarioActual;
    if(usuarioActual) {
      this.formularioMiCuenta.patchValue({
        nombre: usuarioActual.name,
        usuario: usuarioActual.username,
        correo: usuarioActual.email,
        fecha_nacimiento: getFechaStr(usuarioActual.birthdate),
        direccion: usuarioActual.address
      })
    }

  }

  get controlesMiCuenta(): { [key: string]: AbstractControl } {
    return this.formularioMiCuenta.controls;
  }

  get controlesPass(): { [key: string]: AbstractControl } {
    return this.formularioPass.controls;
  }

  campoInvalidoMiCuenta(nombreCampo: string): boolean {
    const control = this.formularioMiCuenta.get(nombreCampo);

    return !!(
      control &&
      control.invalid &&
      (control.touched || control.dirty || this.enviado)
    );
  }

  campoInvalidoPass(nombreCampo: string): boolean {
    const control = this.formularioPass.get(nombreCampo);

    return !!(
      control &&
      control.invalid &&
      (control.touched || control.dirty || this.enviado_pass)
    );
  }



  miCuenta(): void {

    this.enviado = true;
    // this.enviado_pass = false;

    if(this.formularioMiCuenta.invalid) {
      this.formularioMiCuenta.markAllAsTouched();
      this.respuesta = getHtmlErrores(obtenerErroresFormulario(this.controlesMiCuenta, this.formularioMiCuenta));
      return;
    }

    const usuarioActual = this.authService.usuarioActual;
    if(!usuarioActual) {
      this.respuesta = getHtmlErrores([this.respuesta]);
      return;
    }

    const { nombre, usuario, correo, fecha_nacimiento, direccion } = this.formularioMiCuenta.getRawValue() as {
      nombre: string;
      usuario: string;
      correo: string;
      fecha_nacimiento: string;
      direccion: string;
    }

    let correo_: string | null = correo;
    if(usuarioActual.email === correo) {
      correo_ = null;
    }

    const resultado = this.authService.actualizarUsuario(
      usuarioActual.id,
      nombre,
      usuario,
      correo_,
      null,
      fecha_nacimiento,
      direccion,
      null
    );

    this.estado = resultado.estado;
    if(this.estado === 1) {
      this.respuesta = resultado.respuesta;
      
      toastSuccess(this.respuesta);
    } else {
      this.enviado = true;
      this.respuesta = getHtmlErrores([resultado.respuesta]);
      toastError(this.respuesta);
      return;
    }
  }



  pass(): void {

    this.enviado_pass = true;
    // this.enviado = false;

    if(this.formularioPass.invalid) {
      this.formularioPass.markAllAsTouched();
      this.respuesta_pass = getHtmlErrores(obtenerErroresFormulario(this.controlesPass, this.formularioPass));
      return;
    }

    const usuarioActual = this.authService.usuarioActual;
    if(!usuarioActual) {
      this.respuesta_pass = getHtmlErrores([this.respuesta_pass]);
      return;
    }

    const { pass, re_pass } = this.formularioPass.getRawValue() as {
      pass: string,
      re_pass: string
    }

    const resultado = this.authService.actualizarUsuario(
      usuarioActual.id,
      null,
      null,
      null,
      pass,
      null,
      null,
      null
    );

    this.estado_pass = resultado.estado;
    if(this.estado_pass === 1) {
      this.respuesta_pass = resultado.respuesta;
      this.limpiarForm('formularioPass');

      toastSuccess(this.respuesta_pass);
    } else {
      this.enviado_pass = true;
      this.respuesta_pass = getHtmlErrores([resultado.respuesta]);
      toastError(this.respuesta_pass);
      return;
    }
  }



  limpiarForm(nombre_formulario:string): void {
    if(nombre_formulario === 'formularioMiCuenta') {
      this.formularioMiCuenta.reset({
        nombre: '',
        usuario: '',
        correo: '',
        fecha_nacimiento: '',
        direccion: ''
      });
      this.enviado = false;
    }

    if(nombre_formulario === 'formularioPass') {
      this.formularioPass.reset({
        pass: '',
        re_pass: ''
      })
      this.enviado_pass = false;
    }

  }
}
