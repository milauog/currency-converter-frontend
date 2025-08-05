import { Component, Input, OnInit, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { CurrencyService } from '../../services/currency.service';
import { Currency } from '../../models/currency.model';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-comparison-table',
  standalone: true,
  imports: [CommonModule, MatTableModule],
  template: `
    <table mat-table [dataSource]="comparisonData" class="w-full bg-light-card dark:bg-dark-card text-light-text dark:text-dark-text shadow-lg rounded-lg">
      <ng-container matColumnDef="flag">
        <th mat-header-cell *matHeaderCellDef class="bg-light-header dark:bg-dark-header text-light-header-text dark:text-dark-header-text text-base sm:text-lg p-3 sm:p-4">Flag</th>
        <td mat-cell *matCellDef="let row" class="flag-cell"><span class="flag">{{ getFlagEmoji(row.code) }}</span></td>
      </ng-container>
      <ng-container matColumnDef="code">
        <th mat-header-cell *matHeaderCellDef class="bg-light-header dark:bg-dark-header text-light-header-text dark:text-dark-header-text text-base sm:text-lg p-3 sm:p-4">Currency</th>
        <td mat-cell *matCellDef="let row" class="text-base sm:text-lg p-3 sm:p-4">{{ row.code }}</td>
      </ng-container>
      <ng-container matColumnDef="name">
        <th mat-header-cell *matHeaderCellDef class="bg-light-header dark:bg-dark-header text-light-header-text dark:text-dark-header-text text-base sm:text-lg p-3 sm:p-4">Name</th>
        <td mat-cell *matCellDef="let row" class="text-base sm:text-lg p-3 sm:p-4">{{ row.name }}</td>
      </ng-container>
      <ng-container matColumnDef="rate">
        <th mat-header-cell *matHeaderCellDef class="bg-light-header dark:bg-dark-header text-light-header-text dark:text-dark-header-text text-base sm:text-lg p-3 sm:p-4">Rate (1 {{ baseCurrency }})</th>
        <td mat-cell *matCellDef="let row" class="text-base sm:text-lg p-3 sm:p-4">{{ row.rate | number:'1.2-2' }}</td>
      </ng-container>
      <tr mat-header-row *matHeaderRowDef="displayedColumns" class="bg-light-header dark:bg-dark-header"></tr>
      <tr mat-row *matRowDef="let row; columns: displayedColumns;" class="hover:bg-light-button-hover dark:hover:bg-dark-button-hover"></tr>
    </table>
  `,
  styles: [`
    :host {
      display: block;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      box-shadow: var(--light-shadow);
      border-radius: 0.5rem;
      overflow: hidden;
    }
    .dark table {
      box-shadow: var(--dark-shadow);
    }
    th, td {
      text-align: left;
      padding: 0.75rem;
      border-bottom: 1px solid var(--light-border);
    }
    .dark th, .dark td {
      border-bottom: 1px solid var(--dark-border);
    }
    th {
      font-weight: 600;
    }
    .flag-cell {
      padding: 0.75rem;
    }
    .flag {
      display: inline-block;
      padding: 0.3rem;
      border-radius: 0.3rem;
      background-color: var(--flag-bg-light);
      font-size: 1.2rem;
    }
    .dark .flag {
      background-color: var(--flag-bg-dark);
    }
    @media (min-width: 640px) {
      th, td {
        padding: 1rem;
      }
      .flag-cell {
        padding: 1rem;
      }
    }
  `]
})
export class ComparisonTableComponent implements OnInit, OnChanges {
  @Input() baseCurrency: string = 'USD';
  @Input() currencies: Currency[] = [];
  comparisonData: { code: string, name: string, rate: number }[] = [];
  displayedColumns: string[] = ['flag', 'code', 'name', 'rate'];
  topCurrencies: string[] = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'INR', 'BRL', 'ZAR'];

  constructor(private currencyService: CurrencyService) {}

  ngOnInit() {
    this.fetchComparisonData();
  }

  ngOnChanges() {
    this.fetchComparisonData();
  }

  fetchComparisonData() {
    this.currencyService.getAllRates(this.baseCurrency).pipe(
      catchError(err => {
        console.error(err);
        return of({} as { [key: string]: number });
      })
    ).subscribe((rates: { [key: string]: number }) => {
      this.comparisonData = this.topCurrencies
        .filter(code => rates[code] && this.currencies.find(c => c.code === code))
        .map(code => ({
          code,
          name: this.currencies.find(c => c.code === code)?.name || code,
          rate: rates[code]
        }));
    });
  }

  getFlagEmoji(currencyCode: string): string {
    const codeMap: { [key: string]: string } = {
      'USD': '🇺🇸', 'EUR': '🇪🇺', 'GBP': '🇬🇧', 'CAD': '🇨🇦', 'AUD': '🇦🇺',
      'JPY': '🇯🇵', 'CNY': '🇨🇳', 'INR': '🇮🇳', 'BRL': '🇧🇷', 'ZAR': '🇿🇦',
      'ETB': '🇪🇹'
    };
    return codeMap[currencyCode] || '🏳️';
  }
}