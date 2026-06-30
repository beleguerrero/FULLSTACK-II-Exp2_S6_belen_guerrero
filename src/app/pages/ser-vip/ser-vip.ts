import { Component } from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import { FormGroup } from '@angular/forms';

import { Auth } from '../../services/auth';

import { getHtmlErrores, obtenerErroresFormulario, getFechaStr, getFechaTerminoStr } from '../../utils/form-util';
import { toastSuccess, toastError } from '../../utils/swal-utils';

@Component({
  selector: 'app-ser-vip',
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
  ],
  templateUrl: './ser-vip.html',
  styleUrl: './ser-vip.css',
})
export class SerVip {

  formularioSerVip: FormGroup;

  enviado: boolean = false;
  estado: number = 0;
  respuesta: string = 'Ha ocurrido un error';

  constructor(
    public authService: Auth,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.formularioSerVip = this.fb.group({
      n_tarjeta: ['', [Validators.required, Validators.minLength(16), Validators.maxLength(16), Validators.pattern(/^\d+$/)]],
      duracion: ['', [Validators.required]],
      terminos: [false, [Validators.requiredTrue]],
    })
  }

  get controles(): { [key: string]: AbstractControl } {
    return this.formularioSerVip.controls;
  }

  campoInvalido(nombreCampo: string): boolean {
    const control = this.formularioSerVip.get(nombreCampo);

    return !!(
      control &&
      control.invalid &&
      (control.touched || control.dirty || this.enviado)
    );
  }

  serVip(): void {
    this.enviado = true;


    const errores = obtenerErroresFormulario(this.controles, this.formularioSerVip);
    if(this.formularioSerVip.invalid) {
      this.formularioSerVip.markAllAsTouched();
      this.respuesta = getHtmlErrores(errores);
      return;
    }

    if(errores.length > 0) {
      this.respuesta = getHtmlErrores(errores);
      return;
    }
    
    const usuario = this.authService.usuarioActual;
    if(!usuario) {
      this.respuesta = getHtmlErrores([this.respuesta]);
      return;
    }

    const { n_tarjeta, duracion, terminos } = this.formularioSerVip.getRawValue() as {
      n_tarjeta: number,
      duracion: string,
      terminos: boolean;
    }
    const fecha_actual = new Date();
    const fecha_inicio = getFechaStr(fecha_actual);
    const fecha_termino = getFechaTerminoStr(fecha_inicio, duracion);


    const resultado = this.authService.registrar_vip(
      usuario.id, n_tarjeta, fecha_inicio, fecha_termino
    );

    this.estado = resultado.estado;
    if(this.estado === 1 ) {
      this.respuesta = resultado.respuesta;
      this.limpiarForm();

      toastSuccess(this.respuesta);
      this.router.navigate(['/']);
    
    } else {
      this.limpiarForm();
      this.enviado = true;
      this.respuesta = getHtmlErrores([resultado.respuesta]);
      
      toastError(this.respuesta);
      return;
    }
  }

  limpiarForm(): void {
    this.formularioSerVip.reset({
      n_tarjeta: '',
      terminos: '',
    });

    this.enviado = false;
  }
}
