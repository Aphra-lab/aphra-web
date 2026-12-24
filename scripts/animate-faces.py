"""Animates Clement's four moon faces by bending the engraving itself: no new drawing."""

import cv2, numpy as np

# Run from the root of the repository: python3 scripts/animate-faces.py (needs numpy and opencv-python).
D = "public/images/"
PAD = 48
N = 16
OUT = 240


def smooth(d):
    d = np.clip(d, 0, 1)
    return 1 - (d * d * (3 - 2 * d))


class Warp:
    """Source coordinates for every output pixel; each move edits them."""

    def __init__(s, w, h):
        s.x, s.y = np.meshgrid(
            np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)
        )
        s.X, s.Y = s.x.copy(), s.y.copy()

    def shut(s, cx, cy, rx, ry, a):
        """a>0 closes what is around cy (an eye), a<0 opens it."""
        v = (s.y - cy) / ry
        u = np.abs(s.x - cx) / rx
        win = smooth((u - 0.45) / 0.55)
        # The eye takes c of the height instead of half of it; the lids share the rest.
        c = (
            np.where(a >= 0, 0.5 - win * a * 0.43, 0.5 - win * a * 0.4)
            if a
            else np.full_like(v, 0.5)
        )
        q = np.abs(v)
        m = q < 1
        g = np.sign(v) * np.where(q < c, q * 0.5 / c, 0.5 + (q - c) * 0.5 / (1 - c))
        s.Y = np.where(m, s.Y + (g - v) * ry, s.Y)

    def push(s, cx, cy, rx, ry, dx, dy):
        w = smooth(np.hypot((s.x - cx) / rx, (s.y - cy) / ry))
        s.X -= w * dx
        s.Y -= w * dy

    def tongue(s, x0, y0, rx, stretch, sway):
        d = np.clip(s.y - y0, 0, None)
        w = smooth((np.abs(s.x - x0) / rx - 0.45) / 0.55)
        s.Y -= w * (d - d / (1 + stretch))
        s.X -= w * sway * (d / 100) ** 1.6


def pulse(t, a, b, c, d):
    if t <= a or t >= d:
        return 0.0
    if t < b:
        k = (t - a) / (b - a)
    elif t <= c:
        return 1.0
    else:
        k = (d - t) / (d - c)
    return k * k * (3 - 2 * k)


def sourire(w, t):
    b = max(pulse(t, 1, 3, 3, 5), 0)
    w.shut(122, 128, 85, 42, 0.95 * b)
    w.shut(313, 128, 62, 42, 0.95 * b)
    s = pulse(t, 5, 8, 11, 14.5)
    w.push(322, 284, 75, 60, 9 * s, -17 * s)
    w.push(128, 280, 70, 60, -9 * s, -17 * s)
    w.push(225, 296, 80, 40, 0, 7 * s)
    w.shut(122, 132, 85, 38, 0.35 * s)
    w.shut(313, 132, 62, 38, 0.35 * s)
    w.push(130, 72, 110, 40, 0, -6 * s)
    w.push(305, 75, 70, 40, 0, -6 * s)


def clin(w, t):
    s = max(pulse(t, 1, 3, 6, 8), pulse(t, 8.5, 10.5, 11.5, 14))
    w.shut(145, 132, 95, 40, 0.95 * s)
    w.push(145, 80, 110, 38, 0, 13 * s)
    w.push(150, 285, 75, 55, -10 * s, -16 * s)
    w.push(300, 300, 55, 45, 6 * s, -7 * s)
    w.push(315, 78, 70, 40, 0, -9 * s)
    w.shut(315, 130, 60, 40, -0.4 * s)


def surprise(w, t):
    s = pulse(t, 1, 4, 9, 12)
    w.shut(148, 146, 80, 46, -0.42 * s)
    w.shut(322, 146, 62, 46, -0.42 * s)
    w.push(140, 85, 120, 48, 0, -15 * s)
    w.push(315, 82, 75, 45, 0, -15 * s)
    w.shut(245, 308, 85, 64, -0.75 * s)
    w.push(245, 350, 90, 45, 0, 9 * s)
    b = pulse(t, 11.5, 13, 13, 14.8)
    w.shut(148, 146, 80, 46, 1 * b)
    w.shut(322, 146, 62, 46, 1 * b)


def langue(w, t):
    s = pulse(t, 1, 4, 11, 14.5)
    w.tongue(255, 322, 88, 0.30 * s, 20 * s * np.sin((t - 3) * 1.35))
    k = pulse(t, 3, 5, 9, 11)
    w.shut(135, 130, 85, 40, 0.95 * k)
    w.push(135, 78, 105, 36, 0, 9 * k)
    w.push(310, 78, 70, 40, 0, -8 * s)


for name, move in (
    ("sourire", sourire),
    ("clin-d-oeil", clin),
    ("surprise", surprise),
    ("langue", langue),
):
    a = cv2.imread(D + f"visage-{name}.webp", cv2.IMREAD_UNCHANGED).astype(np.float32)
    al = a[..., 3:] / 255
    a[..., :3] *= al
    a = cv2.copyMakeBorder(a, 0, PAD, 0, 0, cv2.BORDER_CONSTANT)
    h, w = a.shape[:2]
    oh = round(OUT * h / w)
    strip = []
    for t in range(N):
        W = Warp(w, h)
        if 0 < t < N - 1:
            move(W, t)
        f = cv2.remap(
            a,
            W.X.astype(np.float32),
            W.Y.astype(np.float32),
            cv2.INTER_LINEAR,
            borderMode=cv2.BORDER_CONSTANT,
        )
        f = cv2.resize(f, (OUT, oh), interpolation=cv2.INTER_AREA)
        m = f[..., 3:] / 255
        f[..., :3] = np.where(m > 0.004, f[..., :3] / np.maximum(m, 0.004), 0)
        strip.append(np.clip(f, 0, 255).astype(np.uint8))
    s = np.hstack(strip)
    cv2.imwrite(D + f"visage-{name}-anime.webp", s, [cv2.IMWRITE_WEBP_QUALITY, 60])
