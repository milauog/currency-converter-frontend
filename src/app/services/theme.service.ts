import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private themeChange = new Subject<boolean>();
  themeChange$ = this.themeChange.asObservable();

  toggleDarkMode() {
    const isDarkMode = localStorage.getItem('theme') !== 'dark';
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', isDarkMode);
    this.themeChange.next(isDarkMode);
    console.log('ThemeService: Toggled to', isDarkMode ? 'dark' : 'light');
  }

  loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    const isDarkMode = savedTheme === 'dark';
    document.documentElement.classList.toggle('dark', isDarkMode);
    this.themeChange.next(isDarkMode);
    console.log('ThemeService: Loaded theme', isDarkMode ? 'dark' : 'light');
  }
}