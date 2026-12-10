/**
 * Read-only staff view of the Assessment Interview answers.
 * Reads straight from formData.rawForm.aba.interview, so it works for every
 * record: old records have no `interview` object and render nothing.
 */
const SECTIONS: { title: string; fields: [string, string][] }[] = [
  { title: 'Family & Background', fields: [
    ['siblings', 'Siblings (names and ages)'], ['familySupport', 'Family support'],
    ['familyHistory', 'Family history (medical / behavioral health)'], ['deliveryType', 'Delivery'],
  ] },
  { title: 'Health, Vision & Hearing', fields: [
    ['visionTested', 'Vision tested'], ['visionResults', 'Vision results'],
    ['hearingTested', 'Hearing tested'], ['hearingResults', 'Hearing results'],
    ['eatingConcerns', 'Eating concerns'], ['eatingDetail', 'Eating concerns detail'],
    ['adaptiveDevices', 'Adaptive physical devices'], ['seizures', 'Seizure activity'],
  ] },
  { title: 'General Language & Skills', fields: [
    ['commMode', 'How child communicates'], ['requests', 'Requests / describing events'],
    ['identifyFamily', 'Identifies family / household items'], ['followDirections', 'Follows directions / motor actions'],
    ['puzzles', 'Puzzles / matching / midline'], ['play', 'Play type and duration'],
    ['friends', 'Friends / community activities'], ['motor', 'Gross / fine / oral motor'],
    ['directQuestions', 'Asks direct questions'], ['indirectQuestions', 'Asks indirect questions'],
    ['conversation', 'Sustains conversation (non-preferred topic)'],
  ] },
  { title: 'Self-Help Skills', fields: [
    ['dressing', 'Dressing'], ['teeth', 'Teeth'], ['handWashing', 'Washing hands'], ['chores', 'Chores'],
  ] },
  { title: 'Environmental & Cultural Factors', fields: [['barriers', 'Barriers to progress']] },
  { title: 'Parent / Caregiver Concerns', fields: [
    ['noticeFirst', 'First noticed'], ['mostImportant', 'Most important concerns'], ['typicalDay', 'Typical day'],
    ['difficultSituations', 'Most difficult situations'], ['worries', 'Behaviors / skills of most worry'],
    ['settingsOccur', 'Settings where concerns occur'], ['antecedent', 'What happens right before'],
    ['response', 'How parent responds'], ['betterWorse', 'Makes it better / worse'],
    ['dailyImpact', 'Impact on daily life'], ['struggle', 'Activities struggled with'],
    ['strategies', 'Strategies tried'], ['ifImproved', 'If things improved'],
  ] },
];

/** Answers longer than this take the full row instead of half. */
const LONG_TEXT = 90;

const show = (v: unknown): string => {
  if (v === null || v === undefined) return '';
  const s = String(v).trim();
  if (s === 'yes') return 'Yes';
  if (s === 'no') return 'No';
  if (s === 'natural') return 'Naturally';
  if (s === 'c-section') return 'C-section';
  return s;
};

/**
 * Which answers span both columns. Long answers always do; a short answer
 * left alone in its row (before a long one, or at the end) is widened too,
 * so the two-column grid never has empty holes and keeps question order.
 */
function layoutWide(values: string[]): boolean[] {
  const wide = values.map((v) => v.length > LONG_TEXT);
  let col = 0;
  wide.forEach((w, i) => {
    if (w) {
      if (col === 1) wide[i - 1] = true;
      col = 0;
    } else {
      col = (col + 1) % 2;
    }
  });
  if (col === 1) wide[wide.length - 1] = true;
  return wide;
}

export function AbaInterviewView({ rawForm }: { rawForm?: Record<string, any> | null }) {
  const iv = rawForm?.aba?.interview;
  if (!iv || typeof iv !== 'object') return null;

  const sections = SECTIONS
    .map((s) => ({ ...s, rows: s.fields.map(([k, label]) => [label, show(iv[k])] as const).filter(([, v]) => v) }))
    .filter((s) => s.rows.length > 0)
    .map((s) => ({ ...s, wide: layoutWide(s.rows.map(([, v]) => v)) }));
  if (sections.length === 0) return null;

  return (
    <div className="mt-3 pt-3 border-t border-slate-200 space-y-3 text-xs aba-interview">
      <h5 className="font-bold text-[#1B2B5E] text-sm break-after-avoid">Assessment Interview Answers</h5>
      {sections.map((s) => (
        <section
          key={s.title}
          className="rounded-lg border border-slate-200 overflow-hidden print:border-slate-300"
        >
          <div className="bg-slate-100 px-3 py-1.5 font-semibold text-[#1B2B5E] uppercase tracking-wide text-[11px] border-b border-slate-200 break-after-avoid">
            {s.title}
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-px bg-slate-200">
            {s.rows.map(([label, value], i) => (
              <div
                key={label}
                className={`bg-white px-3 py-2 break-inside-avoid ${
                  s.wide[i] ? 'sm:col-span-2 print:col-span-2' : ''
                }`}
              >
                <dt className="text-[10px] font-medium uppercase tracking-wide text-slate-500">{label}</dt>
                <dd className="mt-0.5 text-slate-900 whitespace-pre-wrap leading-snug">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
