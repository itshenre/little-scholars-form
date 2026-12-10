/**
 * Read-only staff view of the Assessment Interview answers.
 * Reads straight from formData.rawForm.aba.interview, so it works for every
 * record: old records have no `interview` object and render nothing.
 */
const SECTIONS: { title: string; fields: [string, string][] }[] = [
  {
    title: 'Family & Background', fields: [
      ['siblings', 'Siblings (names and ages)'], ['familySupport', 'Family support'],
      ['familyHistory', 'Family history (medical / behavioral health)'], ['deliveryType', 'Delivery'],
    ]
  },
  {
    title: 'Health, Vision & Hearing', fields: [
      ['visionTested', 'Vision tested'], ['visionResults', 'Vision results'],
      ['hearingTested', 'Hearing tested'], ['hearingResults', 'Hearing results'],
      ['eatingConcerns', 'Eating concerns'], ['eatingDetail', 'Eating concerns detail'],
      ['adaptiveDevices', 'Adaptive physical devices'], ['seizures', 'Seizure activity'],
    ]
  },
  {
    title: 'General Language & Skills', fields: [
      ['commMode', 'How child communicates'], ['requests', 'Requests / describing events'],
      ['identifyFamily', 'Identifies family / household items'], ['followDirections', 'Follows directions / motor actions'],
      ['puzzles', 'Puzzles / matching / midline'], ['play', 'Play type and duration'],
      ['friends', 'Friends / community activities'], ['motor', 'Gross / fine / oral motor'],
      ['directQuestions', 'Asks direct questions'], ['indirectQuestions', 'Asks indirect questions'],
      ['conversation', 'Sustains conversation (non-preferred topic)'],
    ]
  },
  {
    title: 'Self-Help Skills', fields: [
      ['dressing', 'Dressing'], ['teeth', 'Teeth'], ['handWashing', 'Washing hands'], ['chores', 'Chores'],
    ]
  },
  { title: 'Environmental & Cultural Factors', fields: [['barriers', 'Barriers to progress']] },
  {
    title: 'Parent / Caregiver Concerns', fields: [
      ['noticeFirst', 'First noticed'], ['mostImportant', 'Most important concerns'], ['typicalDay', 'Typical day'],
      ['difficultSituations', 'Most difficult situations'], ['worries', 'Behaviors / skills of most worry'],
      ['settingsOccur', 'Settings where concerns occur'], ['antecedent', 'What happens right before'],
      ['response', 'How parent responds'], ['betterWorse', 'Makes it better / worse'],
      ['dailyImpact', 'Impact on daily life'], ['struggle', 'Activities struggled with'],
      ['strategies', 'Strategies tried'], ['ifImproved', 'If things improved'], ['familyAvailability', 'Family availability'],
    ]
  },
];

const show = (v: unknown): string => {
  if (v === null || v === undefined) return '';
  const s = String(v).trim();
  if (s === 'yes') return 'Yes';
  if (s === 'no') return 'No';
  if (s === 'natural') return 'Naturally';
  if (s === 'c-section') return 'C-section';
  return s;
};

export function AbaInterviewView({ rawForm }: { rawForm?: Record<string, any> | null }) {
  const iv = rawForm?.aba?.interview;
  if (!iv || typeof iv !== 'object') return null;

  const sections = SECTIONS
    .map((s) => ({ ...s, rows: s.fields.map(([k, label]) => [label, show(iv[k])] as const).filter(([, v]) => v) }))
    .filter((s) => s.rows.length > 0);
  if (sections.length === 0) return null;

  return (
    <div className="mt-3 pt-3 border-t border-slate-200 space-y-3 text-xs">
      <h5 className="font-bold text-[#1B2B5E]">Assessment Interview Answers</h5>
      {sections.map((s) => (
        <div key={s.title}>
          <div className="font-semibold text-slate-700 mb-1">{s.title}</div>
          <dl className="space-y-1">
            {s.rows.map(([label, value]) => (
              <div key={label}>
                <dt className="text-slate-500">{label}</dt>
                <dd className="text-slate-800 whitespace-pre-wrap">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}