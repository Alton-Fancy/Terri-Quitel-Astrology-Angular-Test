import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

// Optional: You can use the ChartService from services/chart.service.ts instead of HttpClient directly
// import { ChartService, Chart, CalculateChartRequest } from '../services/chart.service';

// ⚠️ CRITICAL WARNING: DO NOT USE AI TOOLS
// This assessment must be completed WITHOUT using AI tools such as Cursor, ChatGPT, 
// GitHub Copilot, or any other AI coding assistants.
// If you use AI tools to complete this assessment, you will FAIL.

// TODO: Task 2 - Implement this component
// Requirements:
// 1. Create a form with the following fields:
//    - Birth Date (date picker)
//    - Birth Time (time input)
//    - Birth Location (text input)
// 2. Validate all fields are required
// 3. On form submission, send POST request to /api/charts/calculate
// 4. Display the calculated chart result in a nice format
// 5. Show loading state during API call
// 6. Handle errors appropriately
// 7. Reset form after successful submission
// 8. Add form validation messages
// 9. Make the form responsive and user-friendly
//
// Note: A ChartService is available in services/chart.service.ts if you prefer to use it

interface ChartResult {
  id: number;
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  sunSign: string;
  moonSign: string;
  risingSign: string;
  planets: {
    sun: { sign: string; degree: number };
    moon: { sign: string; degree: number };
    mercury: { sign: string; degree: number };
    venus: { sign: string; degree: number };
    mars: { sign: string; degree: number };
  };
}

interface CalculateResponse {
  success: boolean;
  data: any;
}

@Component({
  selector: 'app-task2',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="task2-container">
      <h2>Task 2: Birth Chart Calculator</h2>
      <p class="task-description">
        Enter birth details to calculate and display a natal chart.
      </p>

      <form [formGroup]="chartForm" (ngSubmit)="onSubmit()" novalidate class="chart-form">
        <!-- Birth Date -->
        <div class="form-field">
          <label for="birthDate">Birth Date</label>
          <input
            id="birthDate"
            type="date"
            formControlName="birthDate"
            [class.invalid]="isInvalid('birthDate')"
          />
          <div class="error" *ngIf="isInvalid('birthDate')">
            Birth date is required.
          </div>
        </div>

        <!-- Birth Time -->
        <div class="form-field">
          <label for="birthTime">Birth Time</label>
          <input
            id="birthTime"
            type="time"
            formControlName="birthTime"
            [class.invalid]="isInvalid('birthTime')"
          />
          <div class="error" *ngIf="isInvalid('birthTime')">
            Birth time is required.
          </div>
        </div>

        <!-- Birth Location -->
        <div class="form-field">
          <label for="birthLocation">Birth Location</label>
          <input
            id="birthLocation"
            type="text"
            placeholder="City, Country"
            formControlName="birthLocation"
            [class.invalid]="isInvalid('birthLocation')"
          />
          <div class="error" *ngIf="isInvalid('birthLocation')">
            Birth location is required.
          </div>
        </div>

        <!-- Actions -->
        <div class="form-actions">
          <button type="submit" [disabled]="chartForm.invalid || loading">
            <span *ngIf="!loading">Calculate Chart</span>
            <span *ngIf="loading" class="btn-loading">
              <span class="spinner"></span> Calculating...
            </span>
          </button>
        </div>
      </form>

      <!-- Error message -->
      <div *ngIf="error" class="status status-error">
        {{ error }}
      </div>

      <!-- Result -->
      <div *ngIf="result" class="result-card">
        <header class="result-header">
          <h3>{{ result.name || 'Calculated Birth Chart' }}</h3>
          <p class="birth-info">
            {{ result.birthDate | date: 'mediumDate' }} • {{ result.birthTime }}<br />
            <span class="location">{{ result.birthLocation }}</span>
          </p>
        </header>

        <section class="chart-core">
          <div class="core-item">
            <span class="label">Sun</span>
            <span class="value">{{ result.sunSign }}</span>
          </div>
          <div class="core-item">
            <span class="label">Moon</span>
            <span class="value">{{ result.moonSign }}</span>
          </div>
          <div class="core-item">
            <span class="label">Rising</span>
            <span class="value">{{ result.risingSign }}</span>
          </div>
        </section>

        <section class="chart-planets">
          <h4>Key planets</h4>
          <ul>
            <li>
              <span class="planet-name">Sun</span>
              <span class="planet-value">
                {{ result.planets.sun.sign }} • {{ result.planets.sun.degree }}°
              </span>
            </li>
            <li>
              <span class="planet-name">Moon</span>
              <span class="planet-value">
                {{ result.planets.moon.sign }} • {{ result.planets.moon.degree }}°
              </span>
            </li>
            <li>
              <span class="planet-name">Mercury</span>
              <span class="planet-value">
                {{ result.planets.mercury.sign }} • {{ result.planets.mercury.degree }}°
              </span>
            </li>
            <li>
              <span class="planet-name">Venus</span>
              <span class="planet-value">
                {{ result.planets.venus.sign }} • {{ result.planets.venus.degree }}°
              </span>
            </li>
            <li>
              <span class="planet-name">Mars</span>
              <span class="planet-value">
                {{ result.planets.mars.sign }} • {{ result.planets.mars.degree }}°
              </span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .task2-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 1rem;
    }
    .task-description {
      color: #666;
      margin-bottom: 1.5rem;
    }
    .chart-form {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.25rem 1.5rem;
      padding: 1.5rem;
      border-radius: 12px;
      background: #f9fafb;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.04);
      margin-bottom: 1.5rem;
    }
    .form-field {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .form-field:nth-child(3),
    .form-field:nth-child(4) {
      grid-column: 1 / -1;
    }
    label {
      font-size: 0.9rem;
      font-weight: 600;
      color: #374151;
    }
    input {
      border-radius: 8px;
      border: 1px solid #d1d5db;
      padding: 0.5rem 0.6rem;
      font-size: 0.95rem;
      outline: none;
      transition: border-color 0.15s, box-shadow 0.15s;
      background: #ffffff;
    }
    input:focus {
      border-color: #4f46e5;
      box-shadow: 0 0 0 1px rgba(79, 70, 229, 0.2);
    }
    input.invalid {
      border-color: #dc2626;
      background: #fef2f2;
    }
    .error {
      font-size: 0.8rem;
      color: #b91c1c;
    }
    .form-actions {
      grid-column: 1 / -1;
      display: flex;
      justify-content: flex-end;
      margin-top: 0.5rem;
    }
    button[type="submit"] {
      border: none;
      border-radius: 999px;
      padding: 0.55rem 1.4rem;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      background: #4f46e5;
      color: #fff;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      transition: background 0.15s, transform 0.1s;
    }
    button[type="submit"]:hover:not(:disabled) {
      background: #4338ca;
      transform: translateY(-1px);
    }
    button[type="submit"]:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .btn-loading {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }
    .spinner {
      width: 14px;
      height: 14px;
      border-radius: 999px;
      border: 2px solid rgba(255, 255, 255, 0.5);
      border-top-color: #ffffff;
      animation: spin 0.7s linear infinite;
    }
    .status {
      padding: 1rem 1.25rem;
      border-radius: 10px;
      margin-bottom: 1.25rem;
      font-size: 0.9rem;
    }
    .status-error {
      background: #fef2f2;
      color: #b91c1c;
      border: 1px solid #fecaca;
    }
    .result-card {
      margin-top: 1.5rem;
      border-radius: 16px;
      padding: 1.25rem 1.5rem;
      background: #ffffff;
      box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
      border: 1px solid #eef2ff;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }
    .result-header h3 {
      margin: 0;
      font-size: 1.2rem;
    }
    .birth-info {
      margin: 0.4rem 0 0;
      font-size: 0.85rem;
      color: #6b7280;
    }
    .birth-info .location {
      color: #4b5563;
      font-weight: 500;
    }
    .chart-core {
      display: flex;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.6rem 0.8rem;
      border-radius: 12px;
      background: linear-gradient(135deg, #eef2ff, #fdf2ff);
    }
    .core-item {
      flex: 1;
      text-align: center;
    }
    .core-item .label {
      display: block;
      font-size: 0.75rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #6b7280;
      margin-bottom: 0.15rem;
    }
    .core-item .value {
      font-weight: 600;
      font-size: 0.95rem;
      color: #111827;
    }
    .chart-planets h4 {
      margin: 0 0 0.35rem;
      font-size: 0.9rem;
      color: #4b5563;
    }
    .chart-planets ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .chart-planets li {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.3rem 0;
      font-size: 0.85rem;
      border-bottom: 1px dashed #e5e7eb;
    }
    .chart-planets li:last-child {
      border-bottom: none;
    }
    .planet-name {
      font-weight: 500;
      color: #374151;
    }
    .planet-value {
      color: #4b5563;
      font-variant-numeric: tabular-nums;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    @media (max-width: 640px) {
      .chart-form {
        grid-template-columns: 1fr;
      }
      .task2-container {
        padding: 0.5rem;
      }
      .chart-core {
        flex-direction: column;
      }
    }
  `]
})
export class Task2Component {
  chartForm: FormGroup;
  loading = false;
  error = '';
  result: ChartResult | null = null;
  private submitted = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient
  ) {
    this.chartForm = this.fb.group({
      birthDate: ['', Validators.required],
      birthTime: ['', Validators.required],
      birthLocation: ['', Validators.required],
    });
  }

  isInvalid(controlName: string): boolean {
    const control = this.chartForm.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched || this.submitted);
  }

  onSubmit(): void {
    this.submitted = true;
    this.error = '';
    if (this.chartForm.invalid) {
      return;
    }

    this.loading = true;
    this.result = null;

    const payload = {
      birthDate: this.chartForm.value.birthDate,
      birthTime: this.chartForm.value.birthTime,
      birthLocation: this.chartForm.value.birthLocation,
      notes: this.chartForm.value.notes
    };

    this.http.post<CalculateResponse>('/api/charts/calculate', payload).subscribe({
      next: (res) => {
        if (res && res.success && res.data) {
          const c = res.data as any;
          this.result = {
            id: 0,
            name: c.name || 'Birth Chart',
            birthDate: c.birthDate,
            birthTime: c.birthTime,
            birthLocation: c.birthLocation,
            sunSign: c.sunSign,
            moonSign: c.moonSign,
            risingSign: c.risingSign,
            planets: {
              sun: c.planets?.sun,
              moon: c.planets?.moon,
              mercury: c.planets?.mercury,
              venus: c.planets?.venus,
              mars: c.planets?.mars
            }
          };
        } else {
          this.error = 'Unexpected response from server.';
        }
        this.loading = false;
        this.chartForm.reset();
        this.submitted = false;
      },
      error: () => {
        this.error = 'Failed to calculate chart. Please try again.';
        this.loading = false;
      }
    });
  }
}
