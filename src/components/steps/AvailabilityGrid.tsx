import { useFormContext } from 'react-hook-form';
import { Label } from '../ui/Label';
import { useLanguage } from '../../lib/i18n';

const textareaClass = "flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none";

/**
 * Family availability picker.
 * Stored as plain booleans under English keys (object keys, not an array):
 *   history.availability.mon.morning = true
 *   history.availability.notes       = "free text"
 * The staff dashboard turns this into a readable line at display time.
 */
const BASE = 'history.availability';
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const SLOTS = ['morning', 'afternoon', 'afterSchool', 'evening'] as const;

const TEXT = {
  en: {
    heading: 'Family Availability',
    intro: 'Tap the times your family could attend sessions or parent training.',
    days: { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' },
    slots: { morning: 'Morning', afternoon: 'Afternoon', afterSchool: 'After school', evening: 'Evening' },
    notes: 'Anything else about your schedule?',
    notesPh: 'e.g. Not available before 3:30 pm; Fridays vary',
  },
  es: {
    heading: 'Disponibilidad de la Familia',
    intro: 'Toque los horarios en que su familia podría asistir a las sesiones o a la capacitación para padres.',
    days: { mon: 'Lunes', tue: 'Martes', wed: 'Miércoles', thu: 'Jueves', fri: 'Viernes', sat: 'Sábado', sun: 'Domingo' },
    slots: { morning: 'Mañana', afternoon: 'Tarde', afterSchool: 'Después de la escuela', evening: 'Noche' },
    notes: '¿Algo más sobre su horario?',
    notesPh: 'p. ej., No disponible antes de las 3:30 p. m.; los viernes varían',
  },
  zh: {
    heading: '家庭可配合的時間',
    intro: '請點選您的家人可以參加治療或家長訓練的時段。',
    days: { mon: '星期一', tue: '星期二', wed: '星期三', thu: '星期四', fri: '星期五', sat: '星期六', sun: '星期日' },
    slots: { morning: '上午', afternoon: '下午', afterSchool: '放學後', evening: '晚上' },
    notes: '關於您的時間安排還有其他補充嗎？',
    notesPh: '例如：下午 3:30 前不方便；週五時間不一定',
  },
};

export function AvailabilityGrid() {
  const { register } = useFormContext();
  const { language } = useLanguage();
  const t = TEXT[language as keyof typeof TEXT] ?? TEXT.en;

  return (
    <div>
      <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-1">{t.heading}</h4>
      <p className="text-sm text-[var(--color-brand-text)]/70 mb-4">{t.intro}</p>

      <div className="space-y-3 sm:space-y-2">
        {DAYS.map((day) => (
          <div key={day} className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
            <span className="w-28 shrink-0 text-sm font-medium text-[var(--color-brand-primary)]">{t.days[day]}</span>
            <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
              {SLOTS.map((slot) => (
                <label key={slot} className="cursor-pointer">
                  <input
                    type="checkbox"
                    className="peer sr-only"
                    aria-label={`${t.days[day]} ${t.slots[slot]}`}
                    {...register(`${BASE}.${day}.${slot}`)}
                  />
                  <span className="flex h-10 items-center justify-center rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-2 text-center text-sm transition hover:border-[var(--color-brand-accent)] peer-checked:border-[var(--color-brand-accent)] peer-checked:bg-[var(--color-brand-accent)] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-brand-accent)] peer-focus-visible:ring-offset-2">
                    {t.slots[slot]}
                  </span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-2">
        <Label htmlFor="availabilityNotes">{t.notes}</Label>
        <textarea
          id="availabilityNotes"
          rows={2}
          placeholder={t.notesPh}
          className={textareaClass}
          {...register(`${BASE}.notes`)}
        />
      </div>
    </div>
  );
}
