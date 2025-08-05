import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { Currency } from '../../models/currency.model';
import { map, startWith } from 'rxjs/operators';

@Component({
  selector: 'app-currency-input',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatInputModule,
    MatAutocompleteModule
  ],
  templateUrl: './currency-input.component.html',
  styleUrls: ['./currency-input.component.css']
})
export class CurrencyInputComponent implements OnInit {
  @Input() currencies: Currency[] = [];
  @Input() selectedCurrency: string = '';
  @Input() amount: number = 0;
  @Output() currencyChange = new EventEmitter<string>();
  @Output() amountChange = new EventEmitter<number>();

  amountControl = new FormControl<number | null>(null, [Validators.required, Validators.min(0)]);
  currencySearchControl = new FormControl<string>('');
  filteredCurrencies: Currency[] = [];
  selectedCurrencyInfo: Currency | null = null;

  ngOnInit() {
    this.amountControl.setValue(this.amount);
    this.currencySearchControl.setValue(this.selectedCurrency);

    this.currencySearchControl.valueChanges.pipe(
      startWith(''),
      map(value => value?.toLowerCase() || ''),
      map(value =>
        this.currencies.filter(c =>
          c.code.toLowerCase().includes(value) || c.name.toLowerCase().includes(value)
        )
      )
    ).subscribe(filtered => this.filteredCurrencies = filtered);
  }

  onCurrencyChange(currency: string) {
    this.currencyChange.emit(currency);
    this.selectedCurrencyInfo = this.currencies.find(c => c.code === currency) || null;
  }

  onAmountChange() {
    const value = this.amountControl.value ?? 0;
    if (this.amountControl.valid) {
      this.amountChange.emit(value);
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
}