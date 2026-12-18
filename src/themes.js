// Doorplate themes. Each one is a full colour set, checked for readable contrast.
// bg: page background. surface: card background. ink: headings and main text.
// body: secondary text. accent: the plate and highlights. onAccent: text on the accent.
// button: main button colour. onButton: text on the main button.

export const THEMES = {
  coral: {
    label: 'Coral',
    bg: '#FFF3EC',
    surface: '#FFFFFF',
    ink: '#2D1E2F',
    body: '#5A4650',
    line: '#F3DCCD',
    accent: '#FF9B71',
    onAccent: '#2D1E2F',
    button: '#2D1E2F',
    onButton: '#FFF3EC',
  },
  plum: {
    label: 'Plum (dark)',
    bg: '#2D1E2F',
    surface: '#3A2A3C',
    ink: '#FFF3EC',
    body: '#DCCBCF',
    line: '#4B394E',
    accent: '#FFB591',
    onAccent: '#2D1E2F',
    button: '#FF9B71',
    onButton: '#2D1E2F',
  },
  sage: {
    label: 'Sage',
    bg: '#EEF5EF',
    surface: '#FFFFFF',
    ink: '#1F3328',
    body: '#45584C',
    line: '#D3E4D7',
    accent: '#7FB89A',
    onAccent: '#1F3328',
    button: '#1F3328',
    onButton: '#EEF5EF',
  },
  iris: {
    label: 'Iris',
    bg: '#F3F0FF',
    surface: '#FFFFFF',
    ink: '#221650',
    body: '#4A4170',
    line: '#E0DAFB',
    accent: '#8B7CF6',
    onAccent: '#221650',
    button: '#221650',
    onButton: '#F3F0FF',
  },
};

export const DEFAULT_THEME = 'coral';

/** Returns the colour set for a theme name, with an optional accent colour swapped in. */
export function resolveTheme(name, accent) {
  const base = THEMES[name] || THEMES[DEFAULT_THEME];
  const theme = { ...base };
  if (accent) {
    theme.accent = accent;
    theme.onAccent = readableOn(accent, base.ink, '#FFFFFF');
  }
  return theme;
}

// ---- contrast helpers (WCAG 2.1) ----

export function hexToRgb(hex) {
  let h = String(hex).replace('#', '').trim();
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Picks whichever of the two text colours reads better on the given background. */
export function readableOn(bg, dark, light) {
  return contrast(bg, dark) >= contrast(bg, light) ? dark : light;
}
