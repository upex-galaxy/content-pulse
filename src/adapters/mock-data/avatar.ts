export function avatarSvg(initials: string): string {
  const label = initials.slice(0, 2).toUpperCase();
  return `<svg viewBox="0 0 40 40" width="40" height="40" role="img" aria-label="${label}"><circle cx="20" cy="20" r="20" fill="currentColor" opacity="0.16"/><circle cx="20" cy="20" r="19" fill="none" stroke="currentColor" stroke-width="2"/><text x="20" y="25" text-anchor="middle" font-size="14" font-weight="600" fill="currentColor" font-family="ui-sans-serif, system-ui, sans-serif">${label}</text></svg>`;
}
