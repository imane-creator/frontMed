import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DoctorService, MedecinRequest, Specialite } from '../services/doctor.service';
import { AuthService } from '../services/auth';
import { NavbarMed } from '../medcin-page/navbar-med/navbar-med';
import { MatIconModule } from '@angular/material/icon';

interface Diplome {
  nom: string;
  ecole: string;
  annee: number;
}

interface Langue {
  nom: string;
  niveau: string;
}

@Component({
  selector: 'app-doctor-profile',
  standalone: true,
  imports: [FormsModule, CommonModule, NavbarMed, MatIconModule],
  templateUrl: './profile.html',
  styleUrls: ['./profile.css']
})
export class DoctorProfileComponent implements OnInit {
  doctor: MedecinRequest = {
    id: 0,
    nom: '',
    prenom: '',
    adresseCabinet: '',
    bio: '',
    specialite: { id: 0, nom: '' },
    telephone: '',
    tarifConsultation: 300,
    anneesExperience: 0,
    photoUrl: '',
    diplomes: [],
    languesParlees: [],
    disponibilites: {},
    utilisateur: {
      email: '',
      motDePasse: '',
      telephone: '',
      role: 'MEDECIN'
    }
  };

  originalDoctor: MedecinRequest = { ...this.doctor };
  specialites: Specialite[] = [];
  
  diplomes: Diplome[] = [];
  langues: Langue[] = [];
  
  error: string | null = null;
  successMessage: string | null = null;
  loading: boolean = false;
  activeTab: string = 'profile';
  isEditing: boolean = false;
  
  showDiplomeModal: boolean = false;
  showLangueModal: boolean = false;
  showDisponibiliteModal: boolean = false;
  
  tempDiplome: Diplome = { nom: '', ecole: '', annee: new Date().getFullYear() };
  tempLangue: Langue = { nom: '', niveau: 'debutant' };
  tempDisponibilite = { jour: 'lundi', heureDebut: '', heureFin: '' };
  
  editingDiplomeIndex: number = -1;
  editingLangueIndex: number = -1;

  joursDisponibles = [
    'lundi', 'mardi', 'mercredi', 'jeudi', 
    'vendredi', 'samedi', 'dimanche'
  ];

  niveauxLangues = [
    { value: 'natif', label: 'Bilingue ou natif' },
    { value: 'courant', label: 'Capacité professionnelle complète' },
    { value: 'intermediaire', label: 'Capacité professionnelle limitée' },
    { value: 'debutant', label: 'Compétences élémentaires' }
  ];

  languesDisponibles = [
    'Arabe', 'Français', 'Anglais', 'Espagnol', 'Allemand', 
    'Italien', 'Portugais', 'Chinois', 'Japonais', 'Russe'
  ];

  constructor(
    private doctorService: DoctorService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadDoctorProfile();
    this.loadSpecialites();
  }

  loadDoctorProfile(): void {
    this.loading = true;
    this.error = null;

    const userId = this.authService.getCurrentUserId();

    this.doctorService.getDoctorByUserId(userId).subscribe({
      next: (data) => {
        this.doctor = data;
        this.originalDoctor = { ...data };
        this.loadDiplomesFromDoctor();
        this.loadLanguesFromDoctor();
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement du profil. Veuillez réessayer.';
        this.loading = false;
        console.error('Erreur chargement profil:', err);
      }
    });
  }

  loadSpecialites(): void {
    this.doctorService.listSpecialites().subscribe({
      next: (specialites) => {
        this.specialites = specialites;
      },
      error: (err) => {
        console.error('Erreur chargement spécialités:', err);
        this.error = 'Erreur lors du chargement des spécialités.';
      }
    });
  }

  loadDiplomesFromDoctor(): void {
    this.diplomes = this.doctor.diplomes.map(diplome => {
      if (typeof diplome === 'string') {
        return { nom: diplome, ecole: '', annee: new Date().getFullYear() };
      }
      return diplome as any;
    });
  }

  loadLanguesFromDoctor(): void {
    this.langues = this.doctor.languesParlees.map(langue => {
      if (typeof langue === 'string') {
        return { nom: langue, niveau: 'courant' };
      }
      return langue as any;
    });
  }

  // Gestion des diplômes
  openDiplomeModal(): void {
    this.tempDiplome = { nom: '', ecole: '', annee: new Date().getFullYear() };
    this.editingDiplomeIndex = -1;
    this.showDiplomeModal = true;
  }

  editDiplome(index: number): void {
    this.tempDiplome = { ...this.diplomes[index] };
    this.editingDiplomeIndex = index;
    this.showDiplomeModal = true;
  }

  saveDiplome(): void {
    if (!this.tempDiplome.nom.trim()) {
      this.error = 'Le nom du diplôme est obligatoire';
      return;
    }

    if (this.editingDiplomeIndex >= 0) {
      this.diplomes[this.editingDiplomeIndex] = { ...this.tempDiplome };
    } else {
      this.diplomes.push({ ...this.tempDiplome });
    }

    this.showDiplomeModal = false;
    this.updateDoctorDiplomes();
  }

  deleteDiplome(index: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce diplôme ?')) {
      this.diplomes.splice(index, 1);
      this.updateDoctorDiplomes();
    }
  }

  updateDoctorDiplomes(): void {
    this.doctor.diplomes = this.diplomes.map(d => d.nom);
    this.updateProfile();
  }

  // Gestion des langues
  openLangueModal(): void {
    this.tempLangue = { nom: '', niveau: 'debutant' };
    this.editingLangueIndex = -1;
    this.showLangueModal = true;
  }

  editLangue(index: number): void {
    this.tempLangue = { ...this.langues[index] };
    this.editingLangueIndex = index;
    this.showLangueModal = true;
  }

  saveLangue(): void {
    if (!this.tempLangue.nom.trim()) {
      this.error = 'Le nom de la langue est obligatoire';
      return;
    }
    if (this.editingLangueIndex >= 0) {
      this.langues[this.editingLangueIndex] = { ...this.tempLangue };
    } else {
      this.langues.push({ ...this.tempLangue });
    }
    this.showLangueModal = false;
    this.updateDoctorLangues();
  }

  deleteLangue(index: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette langue ?')) {
      this.langues.splice(index, 1);
      this.updateDoctorLangues();
    }
  }

  updateDoctorLangues(): void {
    this.doctor.languesParlees = this.langues.map(l => l.nom);
    this.updateProfile();
  }

  // Gestion des disponibilités
  openDisponibiliteModal(): void {
    this.tempDisponibilite = { jour: 'lundi', heureDebut: '', heureFin: '' };
    this.showDisponibiliteModal = true;
  }

  addDisponibilite(): void {
    if (this.tempDisponibilite.heureDebut && this.tempDisponibilite.heureFin) {
      const creneau = `${this.tempDisponibilite.heureDebut}-${this.tempDisponibilite.heureFin}`;
      if (!this.doctor.disponibilites[this.tempDisponibilite.jour]) {
        this.doctor.disponibilites[this.tempDisponibilite.jour] = [];
      }
      this.doctor.disponibilites[this.tempDisponibilite.jour].push(creneau);
      this.showDisponibiliteModal = false;
      this.updateProfile();
    }
  }

  removeDisponibilite(jour: string, index: number): void {
    if (this.doctor.disponibilites[jour]) {
      this.doctor.disponibilites[jour].splice(index, 1);
      if (this.doctor.disponibilites[jour].length === 0) {
        delete this.doctor.disponibilites[jour];
      }
      this.updateProfile();
    }
  }

  // Mise à jour du profil
  updateProfile(): void {
    if (!this.doctor) return;

    this.loading = true;
    this.error = null;
    this.successMessage = null;

    if (this.doctor.specialite.nom) {
      const selectedSpecialite = this.specialites.find(spec => spec.nom === this.doctor.specialite.nom);
      this.doctor.specialite = selectedSpecialite || { id: 0, nom: this.doctor.specialite.nom };
    } else {
      this.doctor.specialite = { id: 0, nom: '' };
    }

    this.doctorService.updateMedecin(this.doctor).subscribe({
      next: (updated) => {
        this.doctor = updated;
        this.originalDoctor = { ...updated };
        this.successMessage = 'Profil mis à jour avec succès !';
        this.loading = false;
        this.isEditing = false;
        setTimeout(() => {
          this.successMessage = null;
        }, 3000);
      },
      error: (err) => {
        this.error = 'Erreur lors de la mise à jour. Vérifiez vos informations.';
        this.loading = false;
        console.error('Erreur mise à jour:', err);
      }
    });
  }

  // Méthodes utilitaires existantes
  toggleEditMode(): void {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      this.resetForm();
    }
  }

  resetForm(): void {
    this.doctor = { ...this.originalDoctor };
    this.error = null;
    this.successMessage = null;
    this.loadDiplomesFromDoctor();
    this.loadLanguesFromDoctor();
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  clearError(): void {
    this.error = null;
  }

  clearSuccess(): void {
    this.successMessage = null;
  }

  hasChanges(): boolean {
    return JSON.stringify(this.doctor) !== JSON.stringify(this.originalDoctor);
  }

  getInitials(): string {
    return `${this.doctor.prenom?.charAt(0) || ''}${this.doctor.nom?.charAt(0) || ''}`.toUpperCase();
  }

  getPricing(): string {
    return this.doctor.tarifConsultation ? this.doctor.tarifConsultation.toString() : '300';
  }

  getExperience(): string {
    return this.doctorService.getExperienceLabel(this.doctor.anneesExperience || 0);
  }

  getProfileCompletion(): number {
    let completion = 0;
    const fields = [
      this.doctor.nom,
      this.doctor.prenom,
      this.doctor.utilisateur.email, // Fixed: Changed from this.doctor.email to this.doctor.utilisateur.email
      this.doctor.specialite?.nom,
      this.doctor.bio,
      this.doctor.adresseCabinet,
      this.doctor.telephone,
      this.diplomes.length > 0 ? 'diplomes' : '',
      this.langues.length > 0 ? 'langues' : '',
      Object.keys(this.doctor.disponibilites).length > 0 ? 'disponibilites' : ''
    ];

    fields.forEach(field => {
      if (field && field.toString().trim()) {
        completion += 100 / fields.length;
      }
    });

    return Math.round(completion);
  }

  // Méthodes pour les modales
  closeDiplomeModal(): void {
    this.showDiplomeModal = false;
  }

  closeLangueModal(): void {
    this.showLangueModal = false;
  }

  closeDisponibiliteModal(): void {
    this.showDisponibiliteModal = false;
  }

  // Méthodes utilitaires pour l'affichage
  getJourLabel(jour: string): string {
    const jours: { [key: string]: string } = {
      'lundi': 'Lundi',
      'mardi': 'Mardi',
      'mercredi': 'Mercredi',
      'jeudi': 'Jeudi',
      'vendredi': 'Vendredi',
      'samedi': 'Samedi',
      'dimanche': 'Dimanche'
    };
    return jours[jour] || jour;
  }

  getNiveauLabel(niveau: string): string {
    return this.doctorService.getLangueNiveauLabel(niveau);
  }

  getDisponibilitesByJour(): { jour: string, creneaux: string[] }[] {
    return Object.entries(this.doctor.disponibilites).map(([jour, creneaux]) => ({
      jour,
      creneaux: creneaux || []
    }));
  }
}