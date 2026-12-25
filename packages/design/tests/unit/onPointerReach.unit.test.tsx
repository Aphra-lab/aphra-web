import { fireEvent, render, screen } from '@testing-library/react';

import { onPointerReach, sounds } from '@aphralab/design';

describe('onPointerReach', () => {
  const play = vi.spyOn(sounds, 'play').mockImplementation(() => undefined);
  const now = vi.spyOn(performance, 'now');
  beforeEach(() => play.mockClear());
  afterAll(() => vi.restoreAllMocks());

  function reach(at: number, pointerType = 'mouse') {
    now.mockReturnValue(at);
    fireEvent.pointerEnter(screen.getByText('Gin'), { pointerType });
  }

  it('plays the sound for a mouse, not for a finger', () => {
    const then = vi.fn();
    render(<p onPointerEnter={onPointerReach('glass', then, 1.2)}>Gin</p>);

    reach(1000);
    expect(play).toHaveBeenCalledExactlyOnceWith('glass', 0, 1.2);

    reach(2000, 'touch');
    expect(play).toHaveBeenCalledOnce();
    expect(then).toHaveBeenCalledTimes(2);
  });

  it('makes one sound when several things are crossed at once', () => {
    render(<p onPointerEnter={onPointerReach('hover')}>Gin</p>);

    reach(5000);
    reach(5030);
    expect(play).toHaveBeenCalledOnce();
    reach(5200);
    expect(play).toHaveBeenCalledTimes(2);
  });
});
