import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  constructor(private router: Router) {}

  goTo(role: 'admin' | 'user'): void {
    this.router.navigate([role === 'admin' ? '/admin' : '/shop']);
  }
}