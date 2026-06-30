import { Component, OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

import { Router } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';

import { ProductItem } from '../../components/product-item/product-item';
import { CategoriaData, CATEGORIES } from '../../data/productos';

@Component({
  selector: 'app-grilla',
  standalone: true,
  imports: [
    CommonModule,
    ProductItem,
  ],
  templateUrl: './grilla.html',
  styleUrl: './grilla.css',
})
export class Grilla implements OnInit {
  categoria?: CategoriaData;
  
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = String(params.get('slug'));
      this.obtenerCategoria(slug);
    });
  }

  private obtenerCategoria(slug: string): void {
    this.categoria = CATEGORIES.find(c => c.slug === slug);

    if(!this.categoria) {
      this.router.navigate(['/404']);
      return;
    }

    this.cdr.detectChanges();
  }
}
