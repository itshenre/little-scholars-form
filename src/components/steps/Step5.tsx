import { useFormContext } from 'react-hook-form';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { useLanguage } from '../../lib/i18n';

const textareaClass = "flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none";

const CONCERN_KEYS = [
  'concernCommunication', 'concernSocial', 'concernBehavior', 'concernAttention',
  'concernSensory', 'concernMotor', 'concernSelfCare', 'concernPlay',
] as const;

const TEXT = {
  en: {
    birthHeading: 'Pregnancy & Birth History',
    gestationalAge: 'Gestational Age at Birth (weeks)',
    gestationalAgePh: 'e.g. 38',
    birthWeight: 'Birth Weight',
    birthWeightPh: 'e.g. 7 lbs 4 oz',
    pregnancyComplications: 'Pregnancy / delivery complications',
    pregnancyComplicationsPh: 'Describe any complications during pregnancy or delivery...',
    nicuStay: 'NICU Stay?',
    yes: 'Yes',
    no: 'No',
    milestonesHeading: 'Developmental Milestones',
    ageWalked: 'Age child walked independently (months)',
    ageFirstWords: 'Age of first words (months)',
    agePhrases: 'Age of 2-word phrases (months)',
    ageToiletTrained: 'Age toilet trained (months)',
    examplePh: (n: number) => `e.g. ${n}`,
    regressions: 'Any developmental regressions?',
    regressionsPh: 'Describe any loss of previously acquired skills...',
    concernsHeading: 'Current Developmental Concerns',
    concerns: {
      concernCommunication: 'Communication / Speech',
      concernSocial: 'Social skills',
      concernBehavior: 'Behavior / tantrums',
      concernAttention: 'Attention / focus',
      concernSensory: 'Sensory sensitivities',
      concernMotor: 'Motor skills / coordination',
      concernSelfCare: 'Self-care / daily living',
      concernPlay: 'Play skills',
    },
    primaryConcern: 'Primary concern / reason for seeking services',
    primaryConcernPh: 'Describe in your own words what prompted you to seek services at this time...',
  },
  es: {
    birthHeading: 'Historial de Embarazo y Nacimiento',
    gestationalAge: 'Edad Gestacional al Nacer (semanas)',
    gestationalAgePh: 'p. ej., 38',
    birthWeight: 'Peso al Nacer',
    birthWeightPh: 'p. ej., 7 lb 4 oz',
    pregnancyComplications: 'Complicaciones durante el embarazo / parto',
    pregnancyComplicationsPh: 'Describa cualquier complicación durante el embarazo o el parto...',
    nicuStay: '¿Estuvo en la Unidad de Cuidados Intensivos Neonatales (NICU)?',
    yes: 'Sí',
    no: 'No',
    milestonesHeading: 'Etapas del Desarrollo',
    ageWalked: 'Edad en que caminó solo(a) (meses)',
    ageFirstWords: 'Edad de sus primeras palabras (meses)',
    agePhrases: 'Edad en que usó frases de 2 palabras (meses)',
    ageToiletTrained: 'Edad en que aprendió a ir al baño (meses)',
    examplePh: (n: number) => `p. ej., ${n}`,
    regressions: '¿Ha tenido alguna regresión en su desarrollo?',
    regressionsPh: 'Describa cualquier pérdida de habilidades que ya había adquirido...',
    concernsHeading: 'Preocupaciones Actuales del Desarrollo',
    concerns: {
      concernCommunication: 'Comunicación / habla',
      concernSocial: 'Habilidades sociales',
      concernBehavior: 'Conducta / berrinches',
      concernAttention: 'Atención / concentración',
      concernSensory: 'Sensibilidades sensoriales',
      concernMotor: 'Habilidades motoras / coordinación',
      concernSelfCare: 'Cuidado personal / vida diaria',
      concernPlay: 'Habilidades de juego',
    },
    primaryConcern: 'Preocupación principal / motivo por el que busca servicios',
    primaryConcernPh: 'Describa con sus propias palabras qué le motivó a buscar servicios en este momento...',
  },
  zh: {
    birthHeading: '懷孕與出生史',
    gestationalAge: '出生時的妊娠週數（週）',
    gestationalAgePh: '例如：38',
    birthWeight: '出生體重',
    birthWeightPh: '例如：7 磅 4 盎司',
    pregnancyComplications: '懷孕／分娩併發症',
    pregnancyComplicationsPh: '請描述懷孕或分娩期間的任何併發症……',
    nicuStay: '是否曾住進新生兒加護病房（NICU）？',
    yes: '是',
    no: '否',
    milestonesHeading: '發展里程碑',
    ageWalked: '孩子獨立走路的年齡（月）',
    ageFirstWords: '說出第一個字詞的年齡（月）',
    agePhrases: '說出兩個字詞短句的年齡（月）',
    ageToiletTrained: '完成如廁訓練的年齡（月）',
    examplePh: (n: number) => `例如：${n}`,
    regressions: '是否有任何發展退化的情況？',
    regressionsPh: '請描述孩子是否失去了先前已學會的技能……',
    concernsHeading: '目前的發展擔憂',
    concerns: {
      concernCommunication: '溝通／說話',
      concernSocial: '社交技能',
      concernBehavior: '行為／發脾氣',
      concernAttention: '注意力／專注力',
      concernSensory: '感官敏感',
      concernMotor: '動作技能／協調',
      concernSelfCare: '自理能力／日常生活',
      concernPlay: '遊戲技能',
    },
    primaryConcern: '主要擔憂／尋求服務的原因',
    primaryConcernPh: '請用您自己的話描述，是什麼原因讓您在此時尋求服務……',
  },
};

export function Step5() {
  const { register } = useFormContext();
  const { language } = useLanguage();
  const t = TEXT[language as keyof typeof TEXT] ?? TEXT.en;

  return (
    <div className="space-y-6">
      {/* Pregnancy & Birth */}
      <div>
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.birthHeading}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="gestationalAge">{t.gestationalAge}</Label>
            <Input
              id="gestationalAge"
              type="number"
              min="20"
              max="45"
              placeholder={t.gestationalAgePh}
              {...register('developmental.gestationalAge')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="birthWeight">{t.birthWeight}</Label>
            <Input
              id="birthWeight"
              placeholder={t.birthWeightPh}
              {...register('developmental.birthWeight')}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="pregnancyComplications">{t.pregnancyComplications}</Label>
            <textarea
              id="pregnancyComplications"
              rows={3}
              placeholder={t.pregnancyComplicationsPh}
              className={textareaClass}
              {...register('developmental.pregnancyComplications')}
            />
          </div>

          <div className="space-y-3 md:col-span-2">
            <Label>{t.nicuStay}</Label>
            <div className="flex gap-6">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" value="yes" {...register('developmental.nicuStay')} />
                <span className="text-sm">{t.yes}</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" value="no" {...register('developmental.nicuStay')} />
                <span className="text-sm">{t.no}</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Developmental Milestones */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.milestonesHeading}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="ageWalked">{t.ageWalked}</Label>
            <Input
              id="ageWalked"
              type="number"
              min="6"
              max="36"
              placeholder={t.examplePh(12)}
              {...register('developmental.ageWalked')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ageFirstWords">{t.ageFirstWords}</Label>
            <Input
              id="ageFirstWords"
              type="number"
              min="6"
              max="48"
              placeholder={t.examplePh(12)}
              {...register('developmental.ageFirstWords')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="agePhrases">{t.agePhrases}</Label>
            <Input
              id="agePhrases"
              type="number"
              min="10"
              max="60"
              placeholder={t.examplePh(24)}
              {...register('developmental.agePhrases')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ageToiletTrained">{t.ageToiletTrained}</Label>
            <Input
              id="ageToiletTrained"
              type="number"
              min="12"
              max="84"
              placeholder={t.examplePh(36)}
              {...register('developmental.ageToiletTrained')}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="regressions">{t.regressions}</Label>
            <textarea
              id="regressions"
              rows={2}
              placeholder={t.regressionsPh}
              className={textareaClass}
              {...register('developmental.regressions')}
            />
          </div>
        </div>
      </div>

      {/* Current Concerns */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.concernsHeading}</h4>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {CONCERN_KEYS.map((key) => (
              <label key={key} className="flex items-center space-x-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded" {...register(`dev.${key}`)} />
                <span className="text-sm">{t.concerns[key]}</span>
              </label>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="primaryConcern">{t.primaryConcern}</Label>
            <textarea
              id="primaryConcern"
              rows={3}
              placeholder={t.primaryConcernPh}
              className={textareaClass}
              {...register('developmental.primaryConcern')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
