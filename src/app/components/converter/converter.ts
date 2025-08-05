import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatListModule } from '@angular/material/list';
import { CurrencyService } from '../../services/currency.service';
import { Currency } from '../../models/currency.model';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CurrencyInputComponent } from '../currency-input/currency-input';
import { ErrorDisplayComponent } from '../error-display/error-display.component';
import { ComparisonTableComponent } from '../comparison-table/comparison-table';
import { ThemeService } from '../../services/theme.service';
import { Chart, registerables } from 'chart.js';

// Register Chart.js components
Chart.register(...registerables);

@Component({
  selector: 'app-converter',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatExpansionModule,
    MatListModule,
    CurrencyInputComponent,
    ErrorDisplayComponent,
    ComparisonTableComponent
  ],
  templateUrl: './converter.component.html',
  styleUrls: ['./converter.component.css']
})
export class ConverterComponent implements OnInit {
  currencies: Currency[] = [];
  fromCurrency = 'USD';
  toCurrency = 'EUR';
  fromAmount = 1;
  toAmount = 0;
  errorMessage: string | null = null;
  loading = false;
  favorites: { from: string, to: string }[] = [];
  recentConversions: { from: string, to: string, amount: number, result: number }[] = [];
  commonCurrencies: string[] = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'INR', 'BRL', 'ZAR'];
  historicalData: { date: string, rate: number }[] = [];
  lastUpdated: Date = new Date();
  staticRates = [
    { code: 'EUR', rate: 0.92 },
    { code: 'GBP', rate: 0.79 },
    { code: 'JPY', rate: 149.12 },
    { code: 'CAD', rate: 1.39 },
    { code: 'AUD', rate: 1.54 }
  ];
  isDarkMode: boolean = false;
  spotlightRate: number = 0.92;
  faqs = [
    { question: 'How accurate are the exchange rates?', answer: 'Our rates are sourced from reliable financial APIs, updated in real-time for accuracy.' },
    { question: 'Can I save my favorite currency pairs?', answer: 'Yes, use the "Save Favorite" button to store frequently used pairs.' },
    { question: 'Is this converter free to use?', answer: 'Absolutely, our converter is free with no hidden fees.' }
  ];
  newsItems = [
    'USD strengthens against EUR due to recent economic data.',
    'GBP sees volatility amid Brexit negotiations.',
    'JPY remains stable as markets await policy updates.'
  ];

  constructor(
    private currencyService: CurrencyService,
    private themeService: ThemeService
  ) {}

  ngOnInit() {
    this.themeService.loadTheme();
    this.themeService.themeChange$.subscribe(isDarkMode => {
      this.isDarkMode = isDarkMode;
      this.initChart();
      console.log('ConverterComponent: Theme updated to', isDarkMode ? 'dark' : 'light');
    });
    this.loadFavorites();
    this.loadRecentConversions();
    this.currencyService.getCurrencies().pipe(
      catchError(err => {
        this.errorMessage = err.message;
        return of([]);
      })
    ).subscribe(currencies => {
      this.currencies = currencies;
      this.convert();
      this.initChart();
    });
    this.updateSpotlightRate();
  }

  toggleDarkMode() {
    this.themeService.toggleDarkMode();
  }

  initChart() {
    const ctx = document.getElementById('trendChart') as HTMLCanvasElement;
    if (ctx) {
      const existingChart = Chart.getChart(ctx);
      if (existingChart) {
        existingChart.destroy();
      }
      try {
        new Chart(ctx, {
          type: 'line',
          data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
              label: 'USD to EUR Trend',
              data: [0.85, 0.87, 0.86, 0.88, 0.90, 0.92],
              borderColor: this.isDarkMode ? '#60a5fa' : '#2563eb',
              backgroundColor: this.isDarkMode ? 'rgba(96, 165, 250, 0.2)' : 'rgba(37, 99, 235, 0.2)',
              fill: true,
              tension: 0.4
            }]
          },
          options: {
            responsive: true,
            scales: {
              y: {
                beginAtZero: false,
                grid: { color: this.isDarkMode ? '#374151' : '#e5e7eb' },
                ticks: { color: this.isDarkMode ? '#e5e7eb' : '#1f2937' }
              },
              x: {
                grid: { color: this.isDarkMode ? '#374151' : '#e5e7eb' },
                ticks: { color: this.isDarkMode ? '#e5e7eb' : '#1f2937' }
              }
            },
            plugins: {
              legend: { labels: { color: this.isDarkMode ? '#e5e7eb' : '#1f2937' } }
            }
          }
        });
      } catch (error) {
        console.error('Error initializing chart:', error);
      }
    }
  }

  scrollToConverter() {
    const element = document.getElementById('converter');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }

  updateSpotlightRate() {
    this.currencyService.getExchangeRate('USD', 'EUR').pipe(
      catchError(err => {
        this.errorMessage = err.message;
        return of(0.92);
      })
    ).subscribe(rate => {
      this.spotlightRate = rate;
    });
  }

  convert() {
    if (this.fromAmount <= 0) {
      this.toAmount = 0;
      return;
    }
    this.loading = true;
    this.errorMessage = null;
    this.currencyService.getExchangeRate(this.fromCurrency, this.toCurrency).pipe(
      catchError(err => {
        this.errorMessage = err.message;
        this.loading = false;
        return of(0);
      })
    ).subscribe(rate => {
      this.toAmount = this.fromAmount * rate;
      this.loading = false;
      this.lastUpdated = new Date();
      if (this.toAmount > 0) {
        this.recentConversions.unshift({
          from: this.fromCurrency,
          to: this.toCurrency,
          amount: this.fromAmount,
          result: this.toAmount
        });
        this.recentConversions = this.recentConversions.slice(0, 5);
        this.saveRecentConversions();
      }
    });
  }

  swapCurrencies() {
    [this.fromCurrency, this.toCurrency] = [this.toCurrency, this.fromCurrency];
    if (this.toAmount > 0) {
      const temp = this.fromAmount;
      this.fromAmount = this.toAmount;
      this.toAmount = temp;
    }
    this.convert();
  }

  onFromCurrencyChange(currency: string) {
    this.fromCurrency = currency;
    this.convert();
  }

  onToCurrencyChange(currency: string) {
    this.toCurrency = currency;
    this.convert();
  }

  addToFavorites() {
    const exists = this.favorites.find(f => f.from === this.fromCurrency && f.to === this.toCurrency);
    if (!exists) {
      this.favorites.push({ from: this.fromCurrency, to: this.toCurrency });
      this.saveFavorites();
    }
  }

  useFavorite(fav: { from: string, to: string }) {
    this.fromCurrency = fav.from;
    this.toCurrency = fav.to;
    this.convert();
  }

  useCommonCurrency(currency: string) {
    this.fromCurrency = currency;
    this.convert();
  }

  saveFavorites() {
    localStorage.setItem('currencyFavorites', JSON.stringify(this.favorites));
  }

  loadFavorites() {
    const saved = localStorage.getItem('currencyFavorites');
    if (saved) {
      this.favorites = JSON.parse(saved);
    }
  }

  saveRecentConversions() {
    localStorage.setItem('recentConversions', JSON.stringify(this.recentConversions));
  }

  loadRecentConversions() {
    const saved = localStorage.getItem('recentConversions');
    if (saved) {
      this.recentConversions = JSON.parse(saved);
    }
  }

  getFlagEmoji(currencyCode: string): string {
    const codeMap: { [key: string]: string } = {
      'USD': '🇺🇸', 'EUR': '🇪🇺', 'GBP': '🇬🇧', 'CAD': '🇨🇦', 'AUD': '🇦🇺',
      'JPY': '🇯🇵', 'CNY': '🇨🇳', 'INR': '🇮🇳', 'BRL': '🇧🇷', 'ZAR': '🇿🇦',
      'ETB': '🇪🇹'
    };
    return codeMap[currencyCode] || '🏳️';
  }

  getCurrencyName(currencyCode: string): string {
    const currency = this.currencies.find(c => c.code === currencyCode);
    return currency ? currency.name : currencyCode;
  }

  onFromAmountChange(amount: number) {
    this.fromAmount = amount;
    this.convert();
  }
}