import { Component, OnInit } from '@angular/core';
import { ConverterComponent } from './components/converter/converter';
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ConverterComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  isDarkMode: boolean = false;

  constructor(private themeService: ThemeService) {}

  ngOnInit() {
    this.themeService.loadTheme();
    this.themeService.themeChange$.subscribe(isDarkMode => {
      this.isDarkMode = isDarkMode;
      document.documentElement.classList.toggle('dark', isDarkMode);
      console.log('AppComponent: Theme updated to', isDarkMode ? 'dark' : 'light');
    });
  }
}