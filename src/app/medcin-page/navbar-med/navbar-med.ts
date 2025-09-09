import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-navbar-med',
 imports: [
  MatToolbarModule,
  MatButtonModule,
  MatIconModule,
  RouterLink
],
  templateUrl: './navbar-med.html',
  styleUrl: './navbar-med.css'
})
export class NavbarMed {

}
