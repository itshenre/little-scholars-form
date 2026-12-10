import { useFormContext } from 'react-hook-form';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { useLanguage } from '../../lib/i18n';

const textareaClass = "flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none";

/**
 * Medications grid. Stored as OBJECT keys (not an array) so old records, the flattener
 * and the diff code are unaffected:
 *   medical.medicationList.row1.name | dosage | reason | provider   (row1 ... row4)
 * The original free-text field `medical.medications` is kept (relabeled "additional").
 */
const MED_ROWS = ['row1', 'row2', 'row3', 'row4'] as const;
const MED_COLS = ['name', 'dosage', 'reason', 'provider'] as const;

const TEXT = {
  en: {
    diagnosesHeading: 'Diagnoses & Evaluations',
    diagnoses: 'Current diagnoses (if any)',
    diagnosesPh: 'e.g. Autism Spectrum Disorder, ADHD, Sensory Processing Disorder, Speech/Language Delay...',
    diagnosingPhysician: 'Diagnosing physician / specialist',
    diagnosingPhysicianPh: 'Name and specialty',
    evaluations: 'Previous evaluations / assessments',
    evaluationsPh: 'e.g. Psychological evaluation (2023), speech-language evaluation...',
    medsHeading: 'Medications',
    onMedication: 'Child is currently taking medication(s)',
    medsNote: 'List each medication. If you need more space, use the box below the table.',
    medsCols: { name: 'Medication', dosage: 'Dosage', reason: 'Reason for medication', provider: 'Prescribing provider' },
    medsPh: { name: 'e.g. Melatonin', dosage: 'e.g. 3 mg at bedtime', reason: 'e.g. Sleep', provider: 'e.g. Dr. Lee, pediatrician' },
    medications: 'Additional medications or notes',
    medicationsPh: 'e.g. Vitamins, as-needed medications, or anything that did not fit above',
    allergiesHeading: 'Allergies & Medical Conditions',
    allergies: 'Known allergies (food, medication, environmental)',
    allergiesPh: "e.g. Peanuts, penicillin, or 'None known'",
    conditions: 'Other medical conditions or health concerns',
    conditionsPh: 'e.g. Epilepsy, asthma, GI issues, feeding difficulties, vision/hearing concerns...',
    pcp: 'Primary Care Physician',
    pcpPh: 'Dr. Full Name',
    pcpPhone: 'PCP Phone Number',
    specialists: 'Current specialists (name and specialty)',
    specialistsPh: 'e.g. Dr. Smith — Neurologist, Dr. Jones — Developmental Pediatrician',
  },
  es: {
    diagnosesHeading: 'Diagnósticos y Evaluaciones',
    diagnoses: 'Diagnósticos actuales (si los hay)',
    diagnosesPh: 'p. ej., Trastorno del Espectro Autista, TDAH, Trastorno del Procesamiento Sensorial, Retraso del Habla/Lenguaje...',
    diagnosingPhysician: 'Médico / especialista que hizo el diagnóstico',
    diagnosingPhysicianPh: 'Nombre y especialidad',
    evaluations: 'Evaluaciones / valoraciones previas',
    evaluationsPh: 'p. ej., Evaluación psicológica (2023), evaluación del habla y lenguaje...',
    medsHeading: 'Medicamentos',
    onMedication: 'Mi hijo/a toma actualmente medicamento(s)',
    medsNote: 'Anote cada medicamento. Si necesita más espacio, use el cuadro debajo de la tabla.',
    medsCols: { name: 'Medicamento', dosage: 'Dosis', reason: 'Razón para el medicamento', provider: 'Proveedor que recetó' },
    medsPh: { name: 'p. ej., Melatonina', dosage: 'p. ej., 3 mg al acostarse', reason: 'p. ej., Dormir', provider: 'p. ej., Dra. Lee, pediatra' },
    medications: 'Medicamentos adicionales o notas',
    medicationsPh: 'p. ej., Vitaminas, medicamentos que se usan según se necesite, o cualquier cosa que no cupo arriba',
    allergiesHeading: 'Alergias y Condiciones Médicas',
    allergies: 'Alergias conocidas (alimentos, medicamentos, ambientales)',
    allergiesPh: 'p. ej., Cacahuates, penicilina, o "Ninguna conocida"',
    conditions: 'Otras condiciones médicas o problemas de salud',
    conditionsPh: 'p. ej., Epilepsia, asma, problemas gastrointestinales, dificultades para alimentarse, problemas de la vista/audición...',
    pcp: 'Médico de cabecera',
    pcpPh: 'Dr./Dra. Nombre completo',
    pcpPhone: 'Teléfono del médico de cabecera',
    specialists: 'Especialistas actuales (nombre y especialidad)',
    specialistsPh: 'p. ej., Dr. Smith — Neurólogo, Dra. Jones — Pediatra del Desarrollo',
  },
  zh: {
    diagnosesHeading: '診斷與評估',
    diagnoses: '目前的診斷（如有）',
    diagnosesPh: '例如：自閉症譜系障礙、過動症（ADHD）、感覺統合障礙、言語／語言發展遲緩……',
    diagnosingPhysician: '做出診斷的醫師／專科醫師',
    diagnosingPhysicianPh: '姓名與專科',
    evaluations: '過去的評估／檢測',
    evaluationsPh: '例如：心理評估（2023）、言語語言評估……',
    medsHeading: '藥物',
    onMedication: '孩子目前正在服用藥物',
    medsNote: '請逐一列出每種藥物。如需更多空間，請使用表格下方的欄位。',
    medsCols: { name: '藥物名稱', dosage: '劑量', reason: '用藥原因', provider: '開立處方者' },
    medsPh: { name: '例如：褪黑激素', dosage: '例如：睡前 3 毫克', reason: '例如：幫助睡眠', provider: '例如：李醫師（小兒科）' },
    medications: '其他藥物或備註',
    medicationsPh: '例如：維他命、需要時才使用的藥物，或上方放不下的內容',
    allergiesHeading: '過敏與其他醫療狀況',
    allergies: '已知過敏（食物、藥物、環境）',
    allergiesPh: '例如：花生、盤尼西林，或「無已知過敏」',
    conditions: '其他醫療狀況或健康問題',
    conditionsPh: '例如：癲癇、氣喘、腸胃問題、進食困難、視力／聽力問題……',
    pcp: '家庭醫師（主治醫師）',
    pcpPh: '醫師全名',
    pcpPhone: '家庭醫師電話',
    specialists: '目前看診的專科醫師（姓名與專科）',
    specialistsPh: '例如：Smith 醫師—神經科；Jones 醫師—發展小兒科',
  },
};

export function Step6() {
  const { register } = useFormContext();
  const { language } = useLanguage();
  const t = TEXT[language as keyof typeof TEXT] ?? TEXT.en;

  return (
    <div className="space-y-6">
      {/* Diagnoses */}
      <div>
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.diagnosesHeading}</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="diagnoses">{t.diagnoses}</Label>
            <textarea
              id="diagnoses"
              rows={3}
              placeholder={t.diagnosesPh}
              className={textareaClass}
              {...register('medical.diagnoses')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="diagnosingPhysician">{t.diagnosingPhysician}</Label>
            <Input
              id="diagnosingPhysician"
              placeholder={t.diagnosingPhysicianPh}
              {...register('medical.diagnosingPhysician')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="evaluations">{t.evaluations}</Label>
            <textarea
              id="evaluations"
              rows={2}
              placeholder={t.evaluationsPh}
              className={textareaClass}
              {...register('medical.evaluations')}
            />
          </div>
        </div>
      </div>

      {/* Medications */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.medsHeading}</h4>
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <input type="checkbox" id="onMedication" className="w-4 h-4 rounded" {...register('medical.onMedication')} />
            <Label htmlFor="onMedication">{t.onMedication}</Label>
          </div>

          <div className="space-y-2">
            <p className="text-xs text-[var(--color-brand-text)]/70">{t.medsNote}</p>
            <div className="hidden md:grid md:grid-cols-[1.1fr_1fr_1.2fr_1.3fr] gap-3 px-1 text-xs font-medium text-[var(--color-brand-text)]/70">
              {MED_COLS.map((col) => (
                <span key={col}>{t.medsCols[col]}</span>
              ))}
            </div>
            {MED_ROWS.map((row) => (
              <div
                key={row}
                className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr_1.2fr_1.3fr] gap-2 border-b border-[var(--color-brand-text)]/10 pb-3 md:border-0 md:pb-0"
              >
                {MED_COLS.map((col) => (
                  <div key={col}>
                    <span className="md:hidden block mb-1 text-xs text-[var(--color-brand-text)]/70">
                      {t.medsCols[col]}
                    </span>
                    <textarea
                      rows={2}
                      aria-label={`${t.medsCols[col]} ${row.replace('row', '')}`}
                      placeholder={row === 'row1' ? t.medsPh[col] : undefined}
                      className={textareaClass}
                      {...register(`medical.medicationList.${row}.${col}`)}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="medications">{t.medications}</Label>
            <textarea
              id="medications"
              rows={3}
              placeholder={t.medicationsPh}
              className={textareaClass}
              {...register('medical.medications')}
            />
          </div>
        </div>
      </div>

      {/* Allergies */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.allergiesHeading}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="allergies">{t.allergies}</Label>
            <Input
              id="allergies"
              placeholder={t.allergiesPh}
              {...register('medical.allergies')}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="medicalConditions">{t.conditions}</Label>
            <textarea
              id="medicalConditions"
              rows={3}
              placeholder={t.conditionsPh}
              className={textareaClass}
              {...register('medical.conditions')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="primaryCarePhysician">{t.pcp}</Label>
            <Input
              id="primaryCarePhysician"
              placeholder={t.pcpPh}
              {...register('medical.primaryCarePhysician')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pcpPhone">{t.pcpPhone}</Label>
            <Input
              id="pcpPhone"
              type="tel"
              placeholder="(555) 000-0000"
              {...register('medical.pcpPhone')}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="specialists">{t.specialists}</Label>
            <textarea
              id="specialists"
              rows={2}
              placeholder={t.specialistsPh}
              className={textareaClass}
              {...register('medical.specialists')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
