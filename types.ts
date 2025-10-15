
export interface RaeResult {
  bio_osc: number;
  fractal_fb: number;
  triad_sum: number;
  phase_real: number;
  phase_imag: number;
  lorentz_mean: number;
  rae_real: number;
  rae_imag: number;
  mod9: number;
  final_rae: number;
}

export interface HrvDataPoint {
  time: number;
  rr: number;
}
