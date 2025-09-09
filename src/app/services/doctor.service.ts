import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Doctor } from '../models/doctor';
import { Ville } from '../models/Ville';

export interface UtilisateurRequest {
  email: string;
  motDePasse: string;
  nom?: string; // Optional, as nom is also in Medecin
  telephone?: string; // Optional, as telephone is also in Medecin
  role?: string; // Optional, can default to 'MEDECIN'
}

export interface MedecinRequest {
  id?: number;
  nom: string;
  prenom: string;
  adresseCabinet?: string;
  lat?: number;
  lng?: number;
  bio?: string;
  telephone: string;
  tarifConsultation: number;
  anneesExperience: number;
  photoUrl?: string;
  diplomes: string[];
  languesParlees: string[];
  disponibilites: { [key: string]: string[] };
  specialite: {
    id: number;
    nom: string;
  };
  utilisateur: UtilisateurRequest; // Nested utilisateur object
}

export interface Specialite {
  id: number;
  nom: string;
}

export interface Diplome {
  nom: string;
  ecole: string;
  annee: number;
}

export interface Langue {
  nom: string;
  niveau: string;
}

export interface DisponibiliteJour {
  jour: string;
  creneaux: string[];
}

@Injectable({
  providedIn: 'root'
})
export class DoctorService {
  private readonly baseUrl = 'http://localhost:8081/api';
  private readonly apiUrl = 'http://localhost:8081/api/medecins';

  private readonly nominatimUrl = 'https://nominatim.openstreetmap.org/search';

  private readonly fallbackDoctors: Doctor[] = [
    { id: 1, nom: 'Dr. A.', prenom: 'Ali', specialite: { id: 1, nom: 'Généraliste' } },
    { id: 2, nom: 'Dr. B.', prenom: 'Sara', specialite: { id: 2, nom: 'Pédiatre' } }
  ];

  constructor(private http: HttpClient) { }


  getCities(): Observable<Ville[]> {
    return this.http.get<Ville[]>(`${this.apiUrl}/cities`).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Erreur lors du chargement des villes:', error.message);
        return of([]);
      })
    );
  }

  getNearbyMedecins(lat: number, lng: number, query?: string, limit: number = 10, radius: number = 50): Observable<Doctor[]> {
    let url = `${ this.apiUrl }/nearest?lat=${lat}&lng=${lng}&limit=${limit}&radius=${radius}`;
    if (query && query.trim()) {
      url += `&query=${ encodeURIComponent(query) }`;
    }
    return this.http.get<Doctor[]>(url).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('API Error on nearest:', error.message);
        console.log('Using fallback data');
        return of(this.fallbackDoctors);
      })
    );
  }
  /**
   * Add a new doctor
   */
  addDoctor(doctor: MedecinRequest): Observable<MedecinRequest> {
    return this.http.post<MedecinRequest>(`${this.baseUrl}/medecins`, doctor).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Error adding doctor:', error.message);
        return throwError(() => new Error('Failed to add doctor'));
      })
    );
  }

  /**
   * Update an existing doctor
   */
  updateMedecin(medecin: MedecinRequest): Observable<MedecinRequest> {
    return this.http.put<MedecinRequest>(`${this.baseUrl}/medecins/${medecin.id}`, medecin).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Error updating doctor:', error.message);
        return throwError(() => new Error('Failed to update doctor'));
      })
    );
  }

  /**
   * Add a diploma for a doctor
   */
  addDiplome(medecinId: number, diplome: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/medecins/${medecinId}/diplomes`, { diplome }).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Error adding diploma:', error.message);
        return throwError(() => new Error('Failed to add diploma'));
      })
    );
  }

  /**
   * Remove a diploma for a doctor
   */
  removeDiplome(medecinId: number, diplome: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/medecins/${medecinId}/diplomes/${encodeURIComponent(diplome)}`).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Error removing diploma:', error.message);
        return throwError(() => new Error('Failed to remove diploma'));
      })
    );
  }

  /**
   * Update languages for a doctor
   */
  updateLangues(medecinId: number, langues: string[]): Observable<any> {
    return this.http.put(`${this.baseUrl}/medecins/${medecinId}/langues`, { langues }).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Error updating languages:', error.message);
        return throwError(() => new Error('Failed to update languages'));
      })
    );
  }

  /**
   * Update availability for a doctor
   */
  updateDisponibilites(medecinId: number, disponibilites: { [key: string]: string[] }): Observable<any> {
    return this.http.put(`${this.baseUrl}/medecins/${medecinId}/disponibilites`, { disponibilites }).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Error updating availability:', error.message);
        return throwError(() => new Error('Failed to update availability'));
      })
    );
  }

  /**
   * Add availability for a specific date
   */
  addDisponibilite(medecinId: number, date: string, creneaux: string[]): Observable<any> {
    return this.http.post(`${this.baseUrl}/medecins/${medecinId}/disponibilites`, { date, creneaux }).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Error adding availability:', error.message);
        return throwError(() => new Error('Failed to add availability'));
      })
    );
  }

  /**
   * Remove availability for a specific date
   */
  removeDisponibilite(medecinId: number, date: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/medecins/${medecinId}/disponibilites/${date}`).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Error removing availability:', error.message);
        return throwError(() => new Error('Failed to remove availability'));
      })
    );
  }

  /**
   * List all specialties
   */
  listSpecialites(): Observable<Specialite[]> {
    return this.http.get<Specialite[]>(`${this.baseUrl}/specialites`).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Error fetching specialties:', error.message);
        return of([]);
      })
    );
  }

  /**
   * Get all doctors
   */
  getDoctors(): Observable<MedecinRequest[]> {
    return this.http.get<any[]>(`${this.baseUrl}/medecins`).pipe(
      map(doctors => doctors.map(data => ({
        id: data.id || 0,
        nom: data.nom || '',
        prenom: data.prenom || '',
        adresseCabinet: data.adresseCabinet || '',
        lat: data.lat,
        lng: data.lng,
        bio: data.bio || '',
        specialite: data.specialite || { id: 0, nom: '' },
        telephone: data.telephone || '',
        tarifConsultation: data.tarifConsultation || 0,
        anneesExperience: data.anneesExperience || 0,
        photoUrl: data.photoUrl || '',
        diplomes: data.diplomes || [],
        languesParlees: data.languesParlees || [],
        disponibilites: data.disponibilites || {},
        utilisateur: {
          email: data.utilisateur?.email || '',
          motDePasse: '', // ne jamais exposer le mdp
          telephone: data.utilisateur?.telephone || '',
          role: data.utilisateur?.role || 'MEDECIN'
        }
      }))),
      catchError((error: HttpErrorResponse) => {
        console.error('Error fetching doctors:', error.message);
        return of([]);
      })
    );
  }


  /**
   * Get doctor name
   */
  getDoctorName(doctor: MedecinRequest): string {
    return `${doctor.nom} ${doctor.prenom}`;
  }

  /**
   * Get doctor specialty
   */
  getDoctorSpecialty(doctor: MedecinRequest): string {
    return doctor.specialite?.nom || '';
  }

  /**
   * Get doctor address
   */
  getDoctorAddress(doctor: MedecinRequest): string {
    return doctor.adresseCabinet || '';
  }

  /**
   * Delete a doctor
   */
  deleteDoctor(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/medecins/${id}`).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('Error deleting doctor:', error.message);
        return throwError(() => new Error('Failed to delete doctor'));
      })
    );
  }

  /**
   * Get doctors with fallback data
   */
  getMedecins(): Observable<Doctor[]> {
    return this.http.get<Doctor[]>(`${this.baseUrl}/medecins`).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('API Error:', error.message);
        console.log('Using fallback data');
        return of(this.fallbackDoctors);
      })
    );
  }

  /**
   * Get a doctor by user ID
   */
  getDoctorByUserId(userId: number): Observable<MedecinRequest> {
    return this.http.get<any>(`${this.baseUrl}/medecins/${userId}`).pipe(
      map(data => ({
        id: data.id || 0,
        nom: data.nom || '',
        prenom: data.prenom || '',
        adresseCabinet: data.adresseCabinet || '',
        lat: data.lat || undefined,
        lng: data.lng || undefined,
        bio: data.bio || '',
        specialite: data.specialite || { id: 0, nom: '' },
        telephone: data.telephone || '',
        tarifConsultation: data.tarifConsultation || 0,
        anneesExperience: data.anneesExperience || 0,
        photoUrl: data.photoUrl || '',
        diplomes: data.diplomes || [],
        languesParlees: data.languesParlees || [],
        disponibilites: data.disponibilites || {},
        utilisateur: {
          email: data.utilisateur?.email || '',
          motDePasse: '', // Password should not be returned
          telephone: data.utilisateur?.telephone || '',
          role: data.utilisateur?.role || 'MEDECIN'
        }
      })),
      catchError((error: HttpErrorResponse) => {
        console.error('Error fetching doctor by user ID:', error.message);
        return throwError(() => new Error('Failed to fetch doctor'));
      })
    );
  }

  /**
   * Get nearby doctors based on location
   */
  

  /**
   * Get experience label based on years
   */
  getExperienceLabel(years: number): string {
    if (years <= 2) return '0-2 ans d\'expérience';
    if (years <= 5) return '3-5 ans d\'expérience';
    if (years <= 10) return '5-10 ans d\'expérience';
    return '10+ ans d\'expérience';
  }

  /**
   * Get language proficiency label
   */
  getLangueNiveauLabel(niveau: string): string {
    const niveaux: { [key: string]: string } = {
      'natif': 'Bilingue ou natif',
      'courant': 'Capacité professionnelle complète',
      'intermediaire': 'Capacité professionnelle limitée',
      'debutant': 'Compétences élémentaires'
    };
    return niveaux[niveau] || niveau;
  }

  /**
   * Get French day names
   */
  getJoursFrancais(): string[] {
    return ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  }

  /**
   * Format time slot
   */
  formatCreneau(debut: string, fin: string): string {
    return `${debut}-${fin}`;
  }
}