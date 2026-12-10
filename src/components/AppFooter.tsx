import { getVersionString } from '../lib/version';

export function AppFooter() {
  return (
    <div className="mt-8 pt-4 border-t border-slate-200 text-center text-xs text-slate-400">
      <p>&copy; 2026 Little Scholars Services • {getVersionString()}</p>
    </div>
  );
}
