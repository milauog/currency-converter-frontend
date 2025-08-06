import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Currency } from '../models/currency.model';
import { environment } from '../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class CurrencyService {
  

  private apiUrl = environment.apiUrl;


  constructor(private http: HttpClient) {}

  getCurrencies(): Observable<Currency[]> {
  return this.http.get<Currency[]>(`${this.apiUrl}/currencies`).pipe(
    catchError(this.handleError)
  );
}

getAllRates(base: string): Observable<{ [key: string]: number }> {
  return this.http.get<{ [key: string]: number }>(`${this.apiUrl}/rates/${base}`).pipe(
    catchError(this.handleError)
  );
}

getExchangeRate(from: string, to: string): Observable<number> {
  return this.http.get<number>(`${this.apiUrl}/rate/${from}/${to}`).pipe(
    catchError(this.handleError)
  );
}

  // getHistoricalRates(base: string, target: string): Observable<{ date: string, rate: number }[]> {
  //   const endDate = new Date();
  //   const startDate = new Date();
  //   startDate.setDate(endDate.getDate() - 6);
  //   const formattedStart = startDate.toISOString().split('T')[0];
  //   const formattedEnd = endDate.toISOString().split('T')[0];

  //   const url = `https://api.exchangerate.host/timeseries?start_date=${formattedStart}&end_date=${formattedEnd}&base=${base}&symbols=${target}`;
  //   console.log('Requesting URL:', url);

  //   return this.http.get<any>(url).pipe(
  //     map(response => {
  //       if (!response.success) throw new Error('Failed to load historical rates');
  //       const rates = response.rates;
  //       return Object.keys(rates).map(date => ({
  //         date,
  //         rate: rates[date][target]
  //       }));
  //     }),
  //     catchError(this.handleError)
  //   );
  // }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred. Please try again later.';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Client error: ${error.error.message}`;
    } else if (error.error?.message) {
      errorMessage = `Server error: ${error.error.message}`;
    } else {
      errorMessage = `Server error: ${error.status} ${error.statusText}`;
    }
    return throwError(() => new Error(errorMessage));
  }
}
