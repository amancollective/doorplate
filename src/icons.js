// Small line icons for the social row, drawn for Doorplate (24x24, current text colour).
// They are simple shapes, not the companies' official logos.

const wrap = (inner) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${inner}</svg>`;

export const ICONS = {
  instagram: wrap('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>'),
  youtube: wrap('<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor"/>'),
  x: wrap('<path d="M4 4l16 16M20 4L4 20"/>'),
  tiktok: wrap('<path d="M14 3.5v11a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3.5c.4 2.6 2.2 4.3 4.8 4.5"/>'),
  linkedin: wrap('<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.8v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16"/>'),
  github: wrap('<path d="M8.5 8l-4 4 4 4M15.5 8l4 4-4 4M13.2 5.5l-2.4 13"/>'),
  spotify: wrap('<circle cx="12" cy="12" r="9"/><path d="M7.5 9.6c3-1 6.5-.7 9.2.8M8.2 12.6c2.4-.7 5.2-.4 7.3.7M8.9 15.4c1.8-.5 3.8-.3 5.4.5"/>'),
  facebook: wrap('<circle cx="12" cy="12" r="9"/><path d="M15 7.5h-1.5A2.5 2.5 0 0 0 11 10v11M8.5 13H15"/>'),
  threads: wrap('<path d="M16.5 11.5c-.6-2.6-2.4-3.8-4.6-3.8-2.9 0-4.6 2-4.6 4.3s1.6 4.3 4.6 4.3c2.2 0 3.6-1.1 3.6-2.7 0-1.4-1.1-2.2-2.9-2.2-1.6 0-2.6.7-2.6 1.8 0 1 .8 1.6 1.9 1.6"/><circle cx="12" cy="12" r="9"/>'),
  pinterest: wrap('<circle cx="12" cy="12" r="9"/><path d="M11 20l1.5-6.5M10.3 13.8c-.8-2.9.6-5.3 3-5.3 1.8 0 2.8 1.3 2.8 3 0 2.3-1.3 4-3 4-.9 0-1.6-.6-1.4-1.5"/>'),
  twitch: wrap('<path d="M5 3.5h14.5v10l-4 4H12l-3 3v-3H5z"/><path d="M11 8v4M15 8v4"/>'),
  discord: wrap('<path d="M7 7.5c3.2-1.4 6.8-1.4 10 0 1.6 2.6 2.4 5.3 2.2 8.3-1.4 1.1-2.9 1.8-4.5 2.2l-1-1.8M7 7.5C5.4 10.1 4.6 12.8 4.8 15.8c1.4 1.1 2.9 1.8 4.5 2.2l1-1.8M8.5 15.2c2.3 1 4.7 1 7 0"/><circle cx="9.5" cy="12.3" r=".9" fill="currentColor"/><circle cx="14.5" cy="12.3" r=".9" fill="currentColor"/>'),
  email: wrap('<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M4 7l8 6 8-6"/>'),
  phone: wrap('<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>'),
  website: wrap('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3z"/>'),
  arrow: wrap('<path d="M7 17L17 7M9 7h8v8"/>'),
};

const DOMAINS = [
  ['instagram.com', 'instagram'],
  ['youtube.com', 'youtube'],
  ['youtu.be', 'youtube'],
  ['x.com', 'x'],
  ['twitter.com', 'x'],
  ['tiktok.com', 'tiktok'],
  ['linkedin.com', 'linkedin'],
  ['github.com', 'github'],
  ['spotify.com', 'spotify'],
  ['facebook.com', 'facebook'],
  ['threads.net', 'threads'],
  ['threads.com', 'threads'],
  ['pinterest.com', 'pinterest'],
  ['twitch.tv', 'twitch'],
  ['discord.gg', 'discord'],
  ['discord.com', 'discord'],
];

/** Guesses which icon fits a link, from its address. Falls back to the globe. */
export function iconFor(url, explicit) {
  if (explicit && ICONS[explicit]) return explicit;
  const u = String(url || '').toLowerCase();
  if (u.startsWith('mailto:')) return 'email';
  if (u.startsWith('tel:')) return 'phone';
  let host = '';
  try {
    host = new URL(u).hostname.replace(/^www\./, '');
  } catch {
    return 'website';
  }
  for (const [d, name] of DOMAINS) {
    if (host === d || host.endsWith('.' + d)) return name;
  }
  return 'website';
}

/** Readable name for a social link, used as its accessible label. */
export const ICON_LABELS = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  x: 'X',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
  github: 'GitHub',
  spotify: 'Spotify',
  facebook: 'Facebook',
  threads: 'Threads',
  pinterest: 'Pinterest',
  twitch: 'Twitch',
  discord: 'Discord',
  email: 'Email',
  phone: 'Phone',
  website: 'Website',
};
