/**
 * Read-only staff view of the Family Availability picker (Step 10).
 * Reads formData.rawForm.history.availability; old records have none and render nothing.
 */
const DAYS: [string, string][] = [
  ['mon', 'Mon'], ['tue', 'Tue'], ['wed', 'Wed'], ['thu', 'Thu'], ['fri', 'Fri'], ['sat', 'Sat'], ['sun', 'Sun'],
];
const SLOTS: [string, string][] = [
  ['morning', 'Morning'], ['afternoon', 'Afternoon'], ['afterSchool', 'After school'], ['evening', 'Evening'],
];

export const availabilitySummary = (av?: Record<string, any> | null): string => {
  if (!av || typeof av !== 'object') return '';
  const parts = DAYS
    .map(([d, dl]) => {
      const slots = SLOTS.filter(([s]) => av[d]?.[s] === true).map(([, sl]) => sl);
      return slots.length ? `${dl}: ${slots.join(', ')}` : '';
    })
    .filter(Boolean);
  const notes = String(av.notes ?? '').trim();
  return [parts.join(' · '), notes ? `Notes: ${notes}` : ''].filter(Boolean).join(' — ');
};

export function AvailabilityView({ rawForm }: { rawForm?: Record<string, any> | null }) {
  const summary = availabilitySummary(rawForm?.history?.availability);
  if (!summary) return null;
  return (
    <div className="col-span-2 text-xs">
      <span className="text-slate-500 block font-medium">Family Availability</span>
      <p className="text-slate-800">{summary}</p>
    </div>
  );
}
