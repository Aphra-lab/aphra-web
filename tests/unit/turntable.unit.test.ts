import {
  bottleStyle,
  faceStyle,
  front,
  landing,
  offset,
  wordsStyle,
} from '../../src/components/turntable';

describe('turntable', () => {
  it('counts the quarter turns to each recipe, the short way round', () => {
    expect([0, 1, 2, 3].map((i) => offset(i, 0, 4))).toEqual([0, 1, -2, -1]);
    expect(offset(0, 3, 4)).toBe(1);
    expect(offset(3, -1, 4)).toBe(0);
    expect(front(-1, 4)).toBe(3);
    expect(front(5.2, 4)).toBe(1);
  });

  it('shows the front bottle in colour, the sides in grey, hides the back', () => {
    expect(bottleStyle(0)).toMatchObject({
      opacity: '1.000',
      filter: 'grayscale(0.000)',
    });
    expect(bottleStyle(0).transform).toContain('scale(1.0000)');
    expect(bottleStyle(1)).toMatchObject({
      opacity: '0.500',
      filter: 'grayscale(1.000)',
    });
    expect(bottleStyle(1).transform).toContain('translate(38.000cqw');
    expect(bottleStyle(-1).transform).toContain('translate(-38.000cqw');
    expect(bottleStyle(-2).opacity).toBe('0.000');
    expect(Number(bottleStyle(0).zIndex)).toBeGreaterThan(
      Number(bottleStyle(1).zIndex),
    );
  });

  it('never shows two faces or two names at once', () => {
    for (const d of [0.1, 0.3, 0.5, 0.7, 0.9]) {
      expect([faceStyle(d).opacity, faceStyle(d - 1).opacity]).toContain('0');
      expect([wordsStyle(d).opacity, wordsStyle(d - 1).opacity]).toContain(
        '0.000',
      );
    }
  });

  it('lands one bottle further for a flick, further for a long drag', () => {
    expect(landing(0.1, 0, 0)).toBe(0);
    expect(landing(0.6, 0, 0)).toBe(1);
    expect(landing(0.2, 4, 0)).toBe(1);
    expect(landing(0.4, 20, 0)).toBe(1);
    expect(landing(-0.2, -4, 0)).toBe(-1);
    expect(landing(2.1, 0, 0)).toBe(2);
  });
});
