/**
 * App versioning for display in the UI.
 * Update manually whenever you deploy a new version.
 */

export const APP_VERSION = '1.0.0';

/** Format version with today's date for display */
export function getVersionString(): string {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  const year = today.getFullYear();
  return `v${APP_VERSION} • ${month}/${day}/${year}`;
}
