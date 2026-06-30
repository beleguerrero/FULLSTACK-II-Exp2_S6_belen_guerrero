import { Component } from '@angular/core';

import { RouterLink } from '@angular/router';
import { ProductItem } from '../../components/product-item/product-item';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [
    // RouterLink,
    ProductItem,
  ],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio {}
