import { Component } from '@angular/core';

import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

import { CATEGORIES } from '../../data/productos';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [
    RouterLink,
    CommonModule,
  ],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  categorias = CATEGORIES.slice(0, 4);
}
