
import type { RaeResult, HrvDataPoint } from '../types';

// --- Math Utilities ---

const mean = (arr: number[]): number => arr.reduce((a, b) => a + b, 0) / arr.length;
const std = (arr: number[]): number => {
  const mu = mean(arr);
  const diffArr = arr.map(a => (a - mu) ** 2);
  return Math.sqrt(mean(diffArr));
};

// Box-Muller transform to get a standard normal distribution from Math.random()
const boxMullerTransform = (): [number, number] => {
  let u = 0, v = 0;
  while(u === 0) u = Math.random();
  while(v === 0) v = Math.random();
  const R = Math.sqrt(-2.0 * Math.log(u));
  const Theta = 2.0 * Math.PI * v;
  return [R * Math.cos(Theta), R * Math.sin(Theta)];
};

const randn = (n: number): number[] => {
    const result: number[] = [];
    for (let i = 0; i < n / 2; i++) {
        result.push(...boxMullerTransform());
    }
    if (n % 2 !== 0) {
        result.push(boxMullerTransform()[0]);
    }
    return result.slice(0, n);
};

// Simple linear regression for slope (equivalent to np.polyfit(..., 1)[0])
const linearRegressionSlope = (x: number[], y: number[]): number => {
  const n = x.length;
  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.map((xi, i) => xi * y[i]).reduce((a, b) => a + b, 0);
  const sumXX = x.map(xi => xi * xi).reduce((a, b) => a + b, 0);
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  return slope;
};

// Trapezoidal rule for numerical integration (equivalent to np.trapz)
const trapezoidal = (y: number[], x: number[]): number => {
  let area = 0.0;
  for (let i = 0; i < y.length - 1; i++) {
    area += (y[i] + y[i+1]) * (x[i+1] - x[i]) / 2.0;
  }
  return area;
};

// --- ODE Solver (Runge-Kutta 4th Order) ---
type ODESystem = (t: number, y: number[]) => number[];

const solveODE = (system: ODESystem, y0: number[], tSpan: [number, number], dt: number): { t: number[], y: number[][] } => {
    const t: number[] = [];
    const y: number[][] = [[]];
    y0.forEach((val, idx) => y[idx] = [val]);

    let currentTime = tSpan[0];
    let currentY = [...y0];
    t.push(currentTime);

    while (currentTime < tSpan[1]) {
        const k1 = system(currentTime, currentY).map(val => val * dt);
        const y_k1 = currentY.map((val, i) => val + 0.5 * k1[i]);
        const k2 = system(currentTime + 0.5 * dt, y_k1).map(val => val * dt);
        const y_k2 = currentY.map((val, i) => val + 0.5 * k2[i]);
        const k3 = system(currentTime + 0.5 * dt, y_k2).map(val => val * dt);
        const y_k3 = currentY.map((val, i) => val + k3[i]);
        const k4 = system(currentTime + dt, y_k3).map(val => val * dt);
        
        currentY = currentY.map((val, i) => val + (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) / 6);
        currentTime += dt;

        t.push(currentTime);
        currentY.forEach((val, idx) => y[idx].push(val));
    }
    return { t, y };
};

const lorentzSystem: ODESystem = (t, y) => {
    const [x, y_val, z] = y;
    const sigma = 10, rho = 28, beta = 8/3;
    const dx = sigma * (y_val - x);
    const dy = x * (rho - z) - y_val;
    const dz = x * y_val - beta * z;
    return [dx, dy, dz];
};

// --- RAE Core Logic ---

export const generateMockHrvData = (): { rrIntervals: number[], chartData: HrvDataPoint[] } => {
  const nPoints = 300;
  const t = Array.from({ length: nPoints }, (_, i) => i);
  const rr_mean = 0.8;
  const randomNoise = randn(nPoints);

  const rrIntervals = t.map((time, i) => 
    rr_mean + 0.05 * Math.sin(2 * Math.PI * 0.25 * time) + 0.02 * randomNoise[i]
  );
  
  const chartData = rrIntervals.map((rr, i) => ({ time: i, rr }));
  
  return { rrIntervals, chartData };
};

export const computeRae = (rr_intervals: number[]): RaeResult => {
  // BioOscillationΨ: HRV integral
  const t = Array.from({ length: rr_intervals.length }, (_, i) => i);
  const bio_osc = trapezoidal(rr_intervals, t);

  // FractalBioFeedbackΨ: Hurst exponent (simplified R/S)
  const hurst_exp = (ts: number[]): number => {
    const lags = Array.from({ length: 18 }, (_, i) => i + 2); // range(2, 20)
    const rs = lags.map(lag => {
        const chunks = [];
        for (let i = 0; i < ts.length; i += lag) {
            chunks.push(ts.slice(i, i + lag));
        }
        const meanCorrected = chunks.map(chunk => {
            const m = mean(chunk);
            return chunk.map(val => val - m);
        });
        const cumulative = meanCorrected.map(chunk => {
            const c: number[] = [];
            chunk.reduce((a, b, i) => c[i] = a + b, 0);
            return c;
        });
        const R = cumulative.map(chunk => Math.max(...chunk) - Math.min(...chunk));
        const S = chunks.map(chunk => std(chunk));
        const rs_vals = R.map((r, i) => S[i] > 0 ? r / S[i] : 0).filter(v => v > 0);
        return mean(rs_vals);
    });

    const logLags = lags.map(l => Math.log(l));
    const logRs = rs.map(r => Math.log(r));
    return linearRegressionSlope(logLags, logRs);
  };
  // Simplified Hurst from original prompt's Python for compatibility
  const hurst_exp_simplified = (ts: number[]): number => {
      const lags = Array.from({ length: 18 }, (_, i) => i + 2); // range(2, 20)
      const rs_values = lags.map(i => Math.sqrt(std(ts.slice(i)) * std(ts.slice(0, ts.length - i))));
      const valid_indices = rs_values.map((v, idx) => !isNaN(v) && isFinite(v) ? idx : -1).filter(idx => idx !== -1);
      const filtered_lags = valid_indices.map(idx => lags[idx]);
      const filtered_rs = valid_indices.map(idx => rs_values[idx]);
      return linearRegressionSlope(filtered_lags.map(Math.log), filtered_rs.map(Math.log));
  }
  const fractal_fb = hurst_exp_simplified(rr_intervals);

  // Solfeggio mapping
  const solf_map = { 3: 396, 6: 528, 9: 963 };
  
  // Triad Sum
  let triad_sum = 0;
  for (const n of [3, 6, 9]) {
    const solf_n = solf_map[n as keyof typeof solf_map];
    const term = bio_osc * solf_n * fractal_fb;
    triad_sum += term;
  }
  
  // Phase Rotation e(i · 432Hz)
  const theta = 2 * Math.PI * 432;
  const phase = { real: Math.cos(theta), imag: Math.sin(theta) };
  
  // Lorentz(IntentΨ): Mean X from ODE
  const sol = solveODE(lorentzSystem, [1, 1, 1], [0, 10], 0.1); // 100 steps
  const lorentz_mean = mean(sol.y[0]);

  // RAE Core
  // triad_sum * phase / lorentz_mean
  const rae_core = {
    real: (triad_sum * phase.real) / lorentz_mean,
    imag: (triad_sum * phase.imag) / lorentz_mean,
  };

  // Mod 9 × φ
  const phi = (1 + Math.sqrt(5)) / 2;
  let mod9 = rae_core.real % 9;
  if(mod9 < 0) mod9 += 9;
  if (mod9 === 0) mod9 = 9;

  const final_rae = mod9 * phi;
  
  return {
    bio_osc,
    fractal_fb,
    triad_sum,
    phase_real: phase.real,
    phase_imag: phase.imag,
    lorentz_mean,
    rae_real: rae_core.real,
    rae_imag: rae_core.imag,
    mod9,
    final_rae
  };
};
