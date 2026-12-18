import { describe, expect, it } from 'vitest';
import {
  FORMULAS,
  fuelRequired,
  groundSpeed,
  sampleFromSeed,
  timeMinutes,
  trueAirspeedApprox,
  windCorrectionAngle,
} from './generators';

const close = (a: number | null, b: number, eps = 0.01) => {
  expect(a).not.toBeNull();
  expect(Math.abs((a ?? NaN) - b)).toBeLessThan(eps);
};

describe('wind triangle', () => {
  it('pure headwind: no correction, GS = TAS − W', () => {
    close(windCorrectionAngle({ windAngle: 0, windSpeed: 20, tas: 100 }), 0);
    close(groundSpeed({ windAngle: 0, windSpeed: 20, tas: 100 }), 80);
  });

  it('pure tailwind: GS = TAS + W', () => {
    close(groundSpeed({ windAngle: 180, windSpeed: 20, tas: 100 }), 120);
  });

  it('pure crosswind: WCA = asin(W/TAS), GS = sqrt(TAS² − W²)', () => {
    close(windCorrectionAngle({ windAngle: 90, windSpeed: 30, tas: 120 }), 14.4775);
    close(groundSpeed({ windAngle: 90, windSpeed: 30, tas: 120 }), Math.sqrt(13500));
  });

  it('returns null when the crosswind exceeds TAS', () => {
    expect(windCorrectionAngle({ windAngle: 90, windSpeed: 130, tas: 120 })).toBeNull();
    expect(groundSpeed({ windAngle: 90, windSpeed: 130, tas: 120 })).toBeNull();
  });
});

describe('other formulas', () => {
  it('TAS approximation adds 2 % per 1000 ft', () => {
    expect(trueAirspeedApprox(100, 5000)).toBeCloseTo(110, 6);
    expect(trueAirspeedApprox(100, 0)).toBe(100);
  });

  it('fuel = (hours + reserve) × burn', () => {
    expect(fuelRequired(2, 300, 0.75)).toBeCloseTo(825, 6);
  });

  it('time = distance / GS × 60', () => {
    expect(timeMinutes(150, 300)).toBeCloseTo(30, 6);
  });
});

describe('formula registry and sampling', () => {
  it('names every formula used by generators.json', () => {
    expect(Object.keys(FORMULAS).sort()).toEqual(
      [
        'fuelRequired',
        'groundSpeed',
        'timeMinutes',
        'trueAirspeedApprox',
        'windCorrectionAngle',
      ].sort(),
    );
  });

  it('samples stay inside range and on step, deterministically per seed', () => {
    const ranges = {
      tas: { min: 90, max: 130, step: 5 },
      windSpeed: { min: 0, max: 40, step: 10 },
    };
    const a = sampleFromSeed(11, ranges);
    expect(a).toEqual(sampleFromSeed(11, ranges));
    const tas = a['tas'] ?? NaN;
    const wind = a['windSpeed'] ?? NaN;
    expect(tas % 5).toBe(0);
    expect(tas).toBeGreaterThanOrEqual(90);
    expect(tas).toBeLessThanOrEqual(130);
    expect(wind % 10).toBe(0);
  });

  it('registry formulas throw on missing variables', () => {
    expect(() => FORMULAS.groundSpeed({ windAngle: 0 })).toThrow('Missing variable');
  });
});
