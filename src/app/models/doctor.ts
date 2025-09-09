import { Specialite } from './specialite';
import { Ville } from './Ville';

export interface Doctor {
  id?: number;
  nom?: string;
  prenom?: string;
  adresseCabinet?: string; 
  lat?: number;
  lng?: number;
  bio?: string;
  specialite?: Specialite; 
  ville?: Ville;
  telephone?: string;
  tarifConsultation?: number; 
  anneesExperience?: number; 
  photoUrl?: string; 
  diplomes?: string[]; 
  languesParlees?: string[];  
  disponibilites?: { [date: string]: string[] }; 
  rating?: number; 
  distance?: string; 
  email?: string;  
  drivingDuration?: string; // min en voiture
  walkingDuration?: string; // min à pied

}
