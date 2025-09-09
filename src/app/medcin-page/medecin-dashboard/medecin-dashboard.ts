import { Component } from '@angular/core';
import { AuthService } from '../../services/auth';
import { RouterLink } from '@angular/router';
import { NavbarMed } from '../navbar-med/navbar-med';
import { DoctorProfileComponent } from '../../profile/profile';


@Component({
  selector: 'app-medecin-dashboard',
  imports: [RouterLink ,NavbarMed,DoctorProfileComponent],
  templateUrl: './medecin-dashboard.html',
  styleUrl: './medecin-dashboard.css'
})
export class MedecinDashboard {
  constructor(private authService: AuthService) {}
  
  getCurrentDoctorName(): string {
    // Retourne le nom du médecin connecté
    return this.authService.getCurrentUserName() || 'Docteur';
  }

}
