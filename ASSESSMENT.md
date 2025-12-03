# Terri Quitel Astrology Angular Assessment

## Overview

This assessment implements two standalone Angular components:

- **Task 1 – Astrological Charts List**  
  Fetch and display a list of astrological charts from `/api/charts`.
- **Task 2 – Birth Chart Calculator**  
  Collect birth details via a form, call `/api/charts/calculate`, and display the resulting chart.

Both tasks focus on clean UX, clear loading/error states, and responsive layouts suitable for desktop and mobile.

---

## Tech & Structure

- **Angular standalone components**
  - `Task1Component`
  - `Task2Component`
- **Modules used**
  - `CommonModule`
  - `ReactiveFormsModule`
  - `HttpClient` from `@angular/common/http`
- **Styling**
  - Plain CSS inside `styles` array of each component
  - Flexbox + CSS Grid for layout
  - Responsive behavior via media queries (`max-width: 600px / 640px`)

---

## Task 1 – Display Astrological Charts

**File:** `task1.component.ts` (selector: `app-task1`)

### Features

1. **Fetch data from API**

   - Endpoint: `GET /api/charts`
   - Expected response structure:

     ```ts
     interface ChartResponse {
       success: boolean;
       count: number;
       total: number;
       page: number;
       pages: number;
       data: Chart[];
     }
     ```

   - `Chart` comes from `../services/chart.service`.

   ```ts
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
   ```

2. **State management**

   - `charts: Chart[] = [];`
   - `loading = false;`
   - `error = '';`

   Logic in `fetchCharts()`:

   - Set `loading = true`, clear `error`
   - On success: set `charts`, `loading = false`
   - On error: set `error` message, `loading = false`

3. **UI States**

   - **Loading state**

     ```html
     <div *ngIf="loading" class="status status-loading">
       <div class="spinner"></div>
       <span>Loading charts...</span>
     </div>
     ```

   - **Error state**

     ```html
     <div *ngIf="!loading && error" class="status status-error">
       <p>{{ error }}</p>
       <button (click)="fetchCharts()">Try again</button>
     </div>
     ```

   - **Empty state**

     ```html
     <div *ngIf="!loading && !error && charts.length === 0" class="status status-empty">
       <p>No charts found.</p>
     </div>
     ```

   - **Data state (charts grid)**

     ```html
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
     ```

4. **Displayed information per chart**

   - **Header**
     - Name
     - Birth date (formatted with Angular `date` pipe)
     - Birth time
     - Birth location

   - **Core signs**
     - Sun sign
     - Moon sign
     - Rising sign

   - **Planets**
     - Sun, Moon, Mercury, Venus, Mars
     - Each with `sign` and `degree`

5. **Styling & Responsiveness**

   - Uses CSS Grid for the cards:

     ```css
     .charts-grid {
       display: grid;
       gap: 1.5rem;
       grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
     }
     ```

   - Card styling with shadow and rounded corners for a modern look.
   - `@media (max-width: 600px)`:
     - Adds padding
     - Stacks core sign items vertically for mobile.

---

## Task 2 – Birth Chart Calculator

**File:** `task2.component.ts` (selector: `app-task2`)

### Features

1. **Reactive Form**

   - Fields:
     - `birthDate: string` (required)
     - `birthTime: string` (required)
     - `birthLocation: string` (required)

   ```ts
   this.chartForm = this.fb.group({
     birthDate: ['', Validators.required],
     birthTime: ['', Validators.required],
     birthLocation: ['', Validators.required],
   });
   ```

2. **Validation & Error Messages**

   - Utility method:

     ```ts
     isInvalid(controlName: string): boolean {
       const control = this.chartForm.get(controlName);
       return !!control && control.invalid && (control.dirty || control.touched || this.submitted);
     }
     ```

   - Shows inline error messages when:
     - Control is invalid AND
     - Either touched/dirty or form submitted.

   Example (birth date):

   ```html
   <input
     id="birthDate"
     type="date"
     formControlName="birthDate"
     [class.invalid]="isInvalid('birthDate')"
   />
   <div class="error" *ngIf="isInvalid('birthDate')">
     Birth date is required.
   </div>
   ```

3. **Submit Logic**

   - `onSubmit()`:

     - Marks form as submitted.
     - If invalid → return early.
     - Builds a payload:

       ```ts
       const payload = {
         birthDate: this.chartForm.value.birthDate,
         birthTime: this.chartForm.value.birthTime,
         birthLocation: this.chartForm.value.birthLocation,
         notes: this.chartForm.value.notes
       };
       ```

     - Calls:

       ```ts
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
       ```

4. **API Types**

   ```ts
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
   ```

5. **UI States**

   - **Submit button with loading state**

     ```html
     <button type="submit" [disabled]="chartForm.invalid || loading">
       <span *ngIf="!loading">Calculate Chart</span>
       <span *ngIf="loading" class="btn-loading">
         <span class="spinner"></span> Calculating...
       </span>
     </button>
     ```

   - **Global error for API failures**

     ```html
     <div *ngIf="error" class="status status-error">
       {{ error }}
     </div>
     ```

   - **Result card**

     - Mirrors styling and structure of Task 1:
       - Birth info
       - Core signs (Sun/Moon/Rising)
       - Planets list.

6. **Styling & Responsiveness**

   - Form layout uses CSS Grid:

     ```css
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
     ```

   - On small screens (`max-width: 640px`), the form becomes a single-column stack.
   - Consistent button styling, focus states, and error coloring.

---

## How to Run the Project

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the backend/server (must expose):

   - `GET /api/charts`
   - `POST /api/charts/calculate`

3. Run the Angular app:

   ```bash
   npm start
   # or
   ng serve
   ```

4. Open in browser:

   ```text
   http://localhost:4200
   ```

5. Navigate to the routes/components where `app-task1` and `app-task2` are used (depending on routing setup in the main app).

---

## Assumptions & Notes

- API endpoints:
  - `GET /api/charts` returns a `ChartResponse` with `data: Chart[]`.
  - `POST /api/charts/calculate` returns `CalculateResponse` with the calculated chart in `data`.
- The UI uses a subset of planets (Sun, Moon, Mercury, Venus, Mars) as "key planets" for brevity, but the structure can be easily extended.
- `ChartService` mentioned in comments is not used; `HttpClient` is injected directly for clarity and to keep the example self-contained.

---

## Possible Improvements

If there were more time, potential enhancements could include:

- Extracting shared chart card UI into a reusable component (used by both Task 1 and Task 2).
- Using the provided `ChartService` to centralize API logic and types.
- Adding skeleton loaders instead of simple spinners.
- More robust error handling:
  - Distinguish between network errors and validation/server errors.
- Add unit tests for:
  - State transitions (loading/error/success).
  - Form validation logic.
  - HTTP calls via `HttpTestingController`.
