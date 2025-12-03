import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Chart } from '../services/chart.service';

// Optional: You can use the ChartService from services/chart.service.ts instead of HttpClient directly
// import { ChartService, Chart } from '../services/chart.service';

// ⚠️ CRITICAL WARNING: DO NOT USE AI TOOLS
// This assessment must be completed WITHOUT using AI tools such as Cursor, ChatGPT, 
// GitHub Copilot, or any other AI coding assistants.
// If you use AI tools to complete this assessment, you will FAIL.

// TODO: Task 1 - Implement this component
// Requirements:
// 1. Fetch astrological charts from the API endpoint: GET /api/charts
// 2. Display the charts in a visually appealing card layout
// 3. Each card should show:
//    - Chart name
//    - Birth date, time, and location
//    - Sun sign, Moon sign, and Rising sign
//    - List of planets with their signs and degrees
// 4. Add loading state while fetching data
// 5. Handle error states gracefully
// 6. Make it responsive for mobile devices
// 7. Add some styling to make it look modern and professional
//
// Note: A ChartService is available in services/chart.service.ts if you prefer to use it

interface ChartResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  pages: number;
  data: Chart[];
}

@Component({
  selector: 'app-task1',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="task1-container">
      <h2>Task 1: Display Astrological Charts</h2>
      <p class="task-description">
        Fetch and display astrological charts from the API. 
        Implement the component according to the requirements in the code comments.
      </p>
      
      <div class="placeholder">
        <!-- Loading state -->
        <div *ngIf="loading" class="status status-loading">
          <div class="spinner"></div>
          <span>Loading charts...</span>
        </div>

        <!-- Error state -->
        <div *ngIf="!loading && error" class="status status-error">
          <p>{{ error }}</p>
          <button (click)="fetchCharts()">Try again</button>
        </div>

        <!-- Empty state -->
        <div *ngIf="!loading && !error && charts.length === 0" class="status status-empty">
          <p>No charts found.</p>
        </div>
        
        <!-- Charts grid -->
        <div *ngIf="!loading && !error && charts.length > 0" class="charts-grid">
          <article *ngFor="let chart of charts" class="chart-card">
            <header class="chart-header">
              <h3>{{ chart.name }}</h3>
              <p class="birth-info">
                {{ chart.birthDate | date:'mediumDate' }} • {{ chart.birthTime }}<br />
                <span class="location">{{ chart.birthLocation }}</span>
              </p>
            </header>

            <section class="chart-core">
              <div class="core-item">
                <span class="label">Sun</span>
                <span class="value">{{ chart.sunSign }}</span>
              </div>
              <div class="core-item">
                <span class="label">Moon</span>
                <span class="value">{{ chart.moonSign }}</span>
              </div>
              <div class="core-item">
                <span class="label">Rising</span>
                <span class="value">{{ chart.risingSign }}</span>
              </div>
            </section>

            <section class="chart-planets">
              <h4>Key planets</h4>
              <ul>
                <li>
                  <span class="planet-name">Sun</span>
                  <span class="planet-value">
                    {{ chart.planets.sun.sign }} • {{ chart.planets.sun.degree }}°
                  </span>
                </li>
                <li>
                  <span class="planet-name">Moon</span>
                  <span class="planet-value">
                    {{ chart.planets.moon.sign }} • {{ chart.planets.moon.degree }}°
                  </span>
                </li>
                <li>
                  <span class="planet-name">Mercury</span>
                  <span class="planet-value">
                    {{ chart.planets.mercury.sign }} • {{ chart.planets.mercury.degree }}°
                  </span>
                </li>
                <li>
                  <span class="planet-name">Venus</span>
                  <span class="planet-value">
                    {{ chart.planets.venus.sign }} • {{ chart.planets.venus.degree }}°
                  </span>
                </li>
                <li>
                  <span class="planet-name">Mars</span>
                  <span class="planet-value">
                    {{ chart.planets.mars.sign }} • {{ chart.planets.mars.degree }}°
                  </span>
                </li>
              </ul>
            </section>
          </article>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .task1-container {
      max-width: 1000px;
      margin: 0 auto;
    }
    .task-description {
      color: #666;
      margin-bottom: 2rem;
    }
    .placeholder {
      padding: 3rem;
      text-align: center;
      background: #f5f5f5;
      border-radius: 8px;
      color: #999;
    }
    .status {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      padding: 2rem;
      border-radius: 12px;
      border: 1px solid #e0e0e0;
      background: #fafafa;
      gap: 0.75rem;
      text-align: center;
      margin-bottom: 1.5rem;
    }

    .status-loading .spinner {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: 3px solid #ddd;
      border-top-color: #4f46e5;
      animation: spin 0.8s linear infinite;
    }

    .status-error {
      border-color: #fecaca;
      background: #fef2f2;
      color: #b91c1c;
    }

    .status-error button {
      padding: 0.4rem 0.9rem;
      border-radius: 999px;
      border: none;
      background: #b91c1c;
      color: #fff;
      font-size: 0.9rem;
      cursor: pointer;
    }

    .status-error button:hover {
      background: #991b1b;
    }

    .charts-grid {
      display: grid;
      gap: 1.5rem;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    }

    .chart-card {
      border-radius: 16px;
      padding: 1.25rem 1.5rem;
      background: #ffffff;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.06);
      display: flex;
      flex-direction: column;
      gap: 1rem;
      border: 1px solid #eef2ff;
    }

    .chart-header h3 {
      margin: 0;
      font-size: 1.1rem;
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

    @media (max-width: 600px) {
      .task1-container {
        padding: 1rem;
      }
      .chart-core {
        flex-direction: column;
      }
    }
  `]
})
export class Task1Component implements OnInit {
  charts: Chart[] = [];
  loading = false;
  error = '';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.fetchCharts();
  }

  fetchCharts() {
    this.loading = true;
    this.error = '';

    this.http.get<ChartResponse>('/api/charts').subscribe({
      next: (res) => {
        this.charts = res.data || [];
        this.loading = false;
        console.log('Loaded charts:', this.charts);
      },
      error: (err) => {
        console.error('Error loading charts', err);
        this.error = 'Failed to load charts. Please try again.';
        this.loading = false;
      }
    });
  }
}
