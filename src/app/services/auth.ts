import { Injectable, PLATFORM_ID, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8081/auth';
  private currentUser: { id: number; name?: string } | null = null; // Add name to the type

  constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId: Object) {
    if (isPlatformBrowser(this.platformId)) {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        this.currentUser = JSON.parse(storedUser);
      }
    }
  }

  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials).pipe(
      tap((response: any) => {
        // Assuming the response contains { id, email, name, role, ... }
        this.currentUser = { id: response.id, name: response.name }; // Store name
        if (isPlatformBrowser(this.platformId)) {
          localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        }
      })
    );
  }

  registerPatient(user: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register-patient`, user);
  }

  registerAdmin(user: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register-admin`, user);
  }

  getCurrentUserId(): number {
    if (!this.currentUser) {
      throw new Error('Utilisateur non connecté');
    }
    return this.currentUser.id;
  }

  // New method to get the user's name
  getCurrentUserName(): string {
    if (!this.currentUser || !this.currentUser.name) {
      return 'Docteur'; // Fallback if no name is available
    }
    return this.currentUser.name;
  }

  logout(): void {
    this.currentUser = null;
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('currentUser');
    }
  }
}