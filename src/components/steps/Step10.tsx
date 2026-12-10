import { useFormContext } from 'react-hook-form';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { AvailabilityGrid } from './AvailabilityGrid';
import { useLanguage } from '../../lib/i18n';

const textareaClass = "flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none";

const PRIOR_KEYS = [
  'priorABA', 'priorSpeech', 'priorOT', 'priorPT',
  'priorMentalHealth', 'priorFloortime', 'priorSocialSkills', 'priorEarlyIntervention',
] as const;

const TEXT = {
  en: {
    priorHeading: 'Prior Therapy & Services',
    priorTherapy: 'Has your child previously received therapy services?',
    yes: 'Yes',
    no: 'No',
    prior: {
      priorABA: 'ABA Therapy',
      priorSpeech: 'Speech Therapy',
      priorOT: 'Occupational Therapy',
      priorPT: 'Physical Therapy',
      priorMentalHealth: 'Mental health / counseling',
      priorFloortime: 'Floortime / DIR',
      priorSocialSkills: 'Social skills groups',
      priorEarlyIntervention: 'Early Intervention (birth–3)',
    },
    priorServicesDetail: 'Describe prior services (provider, duration, outcomes)',
    priorServicesDetailPh: 'e.g. Speech therapy with ABC clinic from 2021–2023, focused on expressive language. Made good progress with single words...',
    whyEnding: 'Why did prior services end (if applicable)?',
    whyEndingPh: 'e.g. Goals were met, provider moved, insurance change, COVID...',
    goalsHeading: 'Overall Family Goals',
    longTermGoals: 'What are your long-term goals for your child?',
    longTermGoalsPh: "Share your vision for your child's future — what skills, independence, and quality of life would you like to see...",
    shortTermGoals: 'What do you hope to achieve in the next 6 months?',
    shortTermGoalsPh: "Specific, measurable goals you'd like to work on in the near term...",
    childStrengths: "What are your child's biggest strengths?",
    childStrengthsPh: 'e.g. Loves music, great memory, very affectionate, motivated by praise...',
    additionalInfo: "Is there anything else you'd like us to know?",
    additionalInfoPh: 'Any additional information that would help us serve your family better...',
    emergencyHeading: 'Emergency Contact',
    emergencyName: 'Emergency Contact Name *',
    emergencyNamePh: 'Full name',
    emergencyRelationship: 'Relationship to Child',
    emergencyRelationshipPh: 'e.g. Grandmother, Aunt, Family friend',
    emergencyPhone: 'Emergency Contact Phone *',
  },
  es: {
    priorHeading: 'Terapias y Servicios Previos',
    priorTherapy: '¿Su hijo(a) ha recibido servicios de terapia anteriormente?',
    yes: 'Sí',
    no: 'No',
    prior: {
      priorABA: 'Terapia ABA',
      priorSpeech: 'Terapia del habla',
      priorOT: 'Terapia ocupacional',
      priorPT: 'Terapia física',
      priorMentalHealth: 'Salud mental / consejería',
      priorFloortime: 'Floortime / DIR',
      priorSocialSkills: 'Grupos de habilidades sociales',
      priorEarlyIntervention: 'Intervención temprana (0–3 años)',
    },
    priorServicesDetail: 'Describa los servicios previos (proveedor, duración, resultados)',
    priorServicesDetailPh: 'p. ej., terapia del habla con la clínica ABC de 2021 a 2023, enfocada en lenguaje expresivo. Avanzó bien con palabras sueltas...',
    whyEnding: '¿Por qué terminaron los servicios previos (si aplica)?',
    whyEndingPh: 'p. ej., se cumplieron las metas, el proveedor se mudó, cambio de seguro, COVID...',
    goalsHeading: 'Metas Generales de la Familia',
    longTermGoals: '¿Cuáles son sus metas a largo plazo para su hijo(a)?',
    longTermGoalsPh: 'Comparta cómo imagina el futuro de su hijo(a): qué habilidades, independencia y calidad de vida le gustaría ver...',
    shortTermGoals: '¿Qué espera lograr en los próximos 6 meses?',
    shortTermGoalsPh: 'Metas específicas y medibles en las que le gustaría trabajar a corto plazo...',
    childStrengths: '¿Cuáles son las mayores fortalezas de su hijo(a)?',
    childStrengthsPh: 'p. ej., le encanta la música, tiene muy buena memoria, es muy cariñoso(a), le motivan los elogios...',
    additionalInfo: '¿Hay algo más que le gustaría que supiéramos?',
    additionalInfoPh: 'Cualquier información adicional que nos ayude a servir mejor a su familia...',
    emergencyHeading: 'Contacto de Emergencia',
    emergencyName: 'Nombre del Contacto de Emergencia *',
    emergencyNamePh: 'Nombre completo',
    emergencyRelationship: 'Relación con el Niño(a)',
    emergencyRelationshipPh: 'p. ej., abuela, tía, amigo(a) de la familia',
    emergencyPhone: 'Teléfono del Contacto de Emergencia *',
  },
  zh: {
    priorHeading: '過往治療與服務',
    priorTherapy: '您的孩子過去是否接受過治療服務？',
    yes: '是',
    no: '否',
    prior: {
      priorABA: 'ABA 治療',
      priorSpeech: '言語治療',
      priorOT: '職能治療',
      priorPT: '物理治療',
      priorMentalHealth: '心理健康／諮商',
      priorFloortime: 'Floortime／DIR',
      priorSocialSkills: '社交技能小組',
      priorEarlyIntervention: '早期療育（出生至 3 歲）',
    },
    priorServicesDetail: '請描述過往的服務（提供者、期間、成效）',
    priorServicesDetailPh: '例如：2021–2023 年在 ABC 診所接受言語治療，著重表達性語言。在單一字詞方面進步良好……',
    whyEnding: '過往服務為何結束（如適用）？',
    whyEndingPh: '例如：已達成目標、治療師搬走、保險變更、COVID……',
    goalsHeading: '家庭整體目標',
    longTermGoals: '您對孩子的長期目標是什麼？',
    longTermGoalsPh: '請分享您對孩子未來的期望，例如希望孩子具備哪些技能、獨立程度及生活品質……',
    shortTermGoals: '您希望在未來 6 個月內達成什麼？',
    shortTermGoalsPh: '您希望近期內努力的具體、可衡量的目標……',
    childStrengths: '您孩子最大的優點是什麼？',
    childStrengthsPh: '例如：喜歡音樂、記憶力很好、很有感情、受到稱讚會更有動力……',
    additionalInfo: '還有其他事情想讓我們知道嗎？',
    additionalInfoPh: '任何能幫助我們更好地服務您家庭的其他資訊……',
    emergencyHeading: '緊急聯絡人',
    emergencyName: '緊急聯絡人姓名 *',
    emergencyNamePh: '全名',
    emergencyRelationship: '與孩子的關係',
    emergencyRelationshipPh: '例如：祖母、阿姨、家庭朋友',
    emergencyPhone: '緊急聯絡人電話 *',
  },
};

export function Step10() {
  const { register } = useFormContext();
  const { language } = useLanguage();
  const t = TEXT[language as keyof typeof TEXT] ?? TEXT.en;

  return (
    <div className="space-y-6">
      {/* Prior Therapy */}
      <div>
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.priorHeading}</h4>
        <div className="space-y-4">
          <div className="space-y-3">
            <Label>{t.priorTherapy}</Label>
            <div className="flex gap-6 mt-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" value="yes" {...register('history.priorTherapy')} />
                <span className="text-sm">{t.yes}</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" value="no" {...register('history.priorTherapy')} />
                <span className="text-sm">{t.no}</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PRIOR_KEYS.map((key) => (
              <label key={key} className="flex items-center space-x-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded" {...register(`history.${key}`)} />
                <span className="text-sm">{t.prior[key]}</span>
              </label>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="priorServicesDetail">{t.priorServicesDetail}</Label>
            <textarea
              id="priorServicesDetail"
              rows={4}
              placeholder={t.priorServicesDetailPh}
              className={textareaClass}
              {...register('history.priorServicesDetail')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="whyEnding">{t.whyEnding}</Label>
            <textarea
              id="whyEnding"
              rows={2}
              placeholder={t.whyEndingPh}
              className={textareaClass}
              {...register('history.whyServicesEnded')}
            />
          </div>
        </div>
      </div>

      {/* Family Goals */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.goalsHeading}</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="longTermGoals">{t.longTermGoals}</Label>
            <textarea
              id="longTermGoals"
              rows={4}
              placeholder={t.longTermGoalsPh}
              className={textareaClass}
              {...register('history.longTermGoals')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="shortTermGoals">{t.shortTermGoals}</Label>
            <textarea
              id="shortTermGoals"
              rows={3}
              placeholder={t.shortTermGoalsPh}
              className={textareaClass}
              {...register('history.shortTermGoals')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="familyStrengths">{t.childStrengths}</Label>
            <textarea
              id="familyStrengths"
              rows={3}
              placeholder={t.childStrengthsPh}
              className={textareaClass}
              {...register('history.childStrengths')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="additionalInfo">{t.additionalInfo}</Label>
            <textarea
              id="additionalInfo"
              rows={3}
              placeholder={t.additionalInfoPh}
              className={textareaClass}
              {...register('history.additionalInfo')}
            />
          </div>
        </div>
      </div>

      {/* Family Availability */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <AvailabilityGrid />
      </div>

      {/* Emergency Contact */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.emergencyHeading}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="emergencyContactName">{t.emergencyName}</Label>
            <Input
              id="emergencyContactName"
              placeholder={t.emergencyNamePh}
              {...register('history.emergencyContactName')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="emergencyContactRelationship">{t.emergencyRelationship}</Label>
            <Input
              id="emergencyContactRelationship"
              placeholder={t.emergencyRelationshipPh}
              {...register('history.emergencyContactRelationship')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="emergencyContactPhone">{t.emergencyPhone}</Label>
            <Input
              id="emergencyContactPhone"
              type="tel"
              placeholder="(555) 000-0000"
              {...register('history.emergencyContactPhone')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
