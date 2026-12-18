import { createRng, type Rng } from './random';

/**
 * Calculation-question formulas (04 §3.3, AK-17). Each function is named so that
 * generators.json can refer to it by `formula`. Units are noted per function.
 *
 * Source: every formula is standard navigation / performance arithmetic that the
 * EASA ATPL syllabus (subjects 031–033) covers; the source ids are listed in
 * data/shared/sources.json once the researcher adds them (A2-02). Until then the
 * generator is not used by any approved question.
 */

/** Wind triangle. windAngle = angle between the wind direction (from) and the track, degrees (0 = headwind). */
export interface WindInput {
  windAngle: number; // deg
  windSpeed: number; // kt
  tas: number; // kt
}

/** Wind correction angle in degrees: sin(WCA) = W·sin(θ) / TAS. Returns null when the wind is too strong for the TAS. */
export function windCorrectionAngle({ windAngle, windSpeed, tas }: WindInput): number | null {
  const s = (windSpeed * Math.sin(toRad(windAngle))) / tas;
  if (Math.abs(s) > 1) return null;
  return toDeg(Math.asin(s));
}

/** Ground speed in kt: GS = TAS·cos(WCA) − W·cos(θ). Null when the wind triangle has no solution. */
export function groundSpeed(input: WindInput): number | null {
  const wca = windCorrectionAngle(input);
  if (wca === null) return null;
  return input.tas * Math.cos(toRad(wca)) - input.windSpeed * Math.cos(toRad(input.windAngle));
}

/**
 * True airspeed from calibrated airspeed, simple approximation: TAS ≈ CAS × (1 + 0.02 × altitude/1000 ft).
 * Rule of thumb (2 % per 1000 ft); it is an approximation, so the tolerance is set per question (AK-17).
 */
export function trueAirspeedApprox(cas: number, altitudeFt: number): number {
  return cas * (1 + (0.02 * altitudeFt) / 1000);
}

/** Fuel in the same unit as burn: (hours + reserve hours) × burn per hour. */
export function fuelRequired(hours: number, burnPerHour: number, reserveHours: number): number {
  return (hours + reserveHours) * burnPerHour;
}

/** Time in minutes: distance (NM) / ground speed (kt) × 60. */
export function timeMinutes(distanceNm: number, groundSpeedKt: number): number {
  return (distanceNm / groundSpeedKt) * 60;
}

export const FORMULAS = {
  windCorrectionAngle: (v: Record<string, number>) =>
    windCorrectionAngle({
      windAngle: req(v, 'windAngle'),
      windSpeed: req(v, 'windSpeed'),
      tas: req(v, 'tas'),
    }),
  groundSpeed: (v: Record<string, number>) =>
    groundSpeed({
      windAngle: req(v, 'windAngle'),
      windSpeed: req(v, 'windSpeed'),
      tas: req(v, 'tas'),
    }),
  trueAirspeedApprox: (v: Record<string, number>) =>
    trueAirspeedApprox(req(v, 'cas'), req(v, 'altitudeFt')),
  fuelRequired: (v: Record<string, number>) =>
    fuelRequired(req(v, 'hours'), req(v, 'burnPerHour'), req(v, 'reserveHours')),
  timeMinutes: (v: Record<string, number>) =>
    timeMinutes(req(v, 'distanceNm'), req(v, 'groundSpeedKt')),
} satisfies Record<string, (v: Record<string, number>) => number | null>;

export type FormulaName = keyof typeof FORMULAS;

export interface VariableRange {
  min: number;
  max: number;
  step: number;
}

/** Picks one value per variable from its range; same seed → same values (testable). */
export function sampleVariables(
  rng: Rng,
  ranges: Record<string, VariableRange>,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [name, r] of Object.entries(ranges)) {
    const steps = Math.floor((r.max - r.min) / r.step);
    out[name] = r.min + r.step * Math.floor(rng() * (steps + 1));
  }
  return out;
}

export function sampleFromSeed(seed: number, ranges: Record<string, VariableRange>) {
  return sampleVariables(createRng(seed), ranges);
}

function req(v: Record<string, number>, key: string): number {
  const x = v[key];
  if (x === undefined) throw new Error(`Missing variable: ${key}`);
  return x;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}
