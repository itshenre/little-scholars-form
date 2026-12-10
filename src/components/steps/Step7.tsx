import { useFormContext } from 'react-hook-form';
import { Label } from '../ui/Label';
import { useLanguage } from '../../lib/i18n';

const textareaClass = "flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none";

const BEHAVIOR_KEYS = [
  'aggression', 'selfInjury', 'tantrums', 'elopement', 'propertyDestruction',
  'noncompliance', 'repetitiveBehaviors', 'selfStimulation', 'pica', 'toiletingIssues',
] as const;

const SKILL_KEYS = [
  'skillCommunication', 'skillSocial', 'skillPlaySkills', 'skillSelfCare',
  'skillAcademic', 'skillToileting', 'skillEmotional', 'skillTransitions',
] as const;

const ENV_KEYS = ['home', 'clinic', 'school', 'community'] as const;

const TEXT = {
  en: {
    infoTitle: 'ABA (Applied Behavior Analysis)',
    infoBody: ' focuses on understanding and improving socially significant behaviors. These questions help our BCBAs design the most effective treatment plan.',
    behaviorsHeading: 'Behaviors of Concern',
    behaviors: {
      aggression: 'Aggression (hitting, biting, kicking)',
      selfInjury: 'Self-injurious behavior',
      tantrums: 'Tantrums / meltdowns',
      elopement: 'Elopement / running away',
      propertyDestruction: 'Property destruction',
      noncompliance: 'Non-compliance / refusal',
      repetitiveBehaviors: 'Repetitive / stereotypic behaviors',
      selfStimulation: 'Self-stimulatory behaviors (stimming)',
      pica: 'Pica (eating non-food items)',
      toiletingIssues: 'Toileting issues',
    },
    behaviorDescription: 'Describe the behaviors of most concern in detail',
    behaviorDescriptionPh: 'Describe the behavior, how often it occurs, what typically triggers it, and how you currently respond...',
    skillsHeading: 'Skills to Build',
    skills: {
      skillCommunication: 'Communication / requesting',
      skillSocial: 'Social skills / peer interaction',
      skillPlaySkills: 'Play skills',
      skillSelfCare: 'Self-care / independence',
      skillAcademic: 'Pre-academic / academic skills',
      skillToileting: 'Toileting / potty training',
      skillEmotional: 'Emotional regulation',
      skillTransitions: 'Coping with transitions',
    },
    goalsHeading: 'Parent Priorities & Goals',
    parentGoals: 'What are your top 3 goals for ABA therapy?',
    parentGoalsPh: '1. Reduce aggression at home\n2. Learn to request needs verbally\n3. ...',
    serviceLocation: 'Where would you like services to occur?',
    envs: { home: 'Home', clinic: 'Clinic', school: 'School', community: 'Community' },
  },
  es: {
    infoTitle: 'ABA (Análisis Conductual Aplicado)',
    infoBody: ' se enfoca en comprender y mejorar conductas socialmente importantes. Estas preguntas ayudan a nuestros BCBA a diseñar el plan de tratamiento más eficaz.',
    behaviorsHeading: 'Conductas que Preocupan',
    behaviors: {
      aggression: 'Agresión (golpear, morder, patear)',
      selfInjury: 'Conducta autolesiva',
      tantrums: 'Berrinches / crisis emocionales',
      elopement: 'Fuga / salirse corriendo',
      propertyDestruction: 'Destrucción de propiedad',
      noncompliance: 'No cumplimiento / rechazo',
      repetitiveBehaviors: 'Conductas repetitivas / estereotipadas',
      selfStimulation: 'Conductas autoestimulatorias (stimming)',
      pica: 'Pica (comer objetos no comestibles)',
      toiletingIssues: 'Problemas para ir al baño',
    },
    behaviorDescription: 'Describa en detalle las conductas que más le preocupan',
    behaviorDescriptionPh: 'Describa la conducta, con qué frecuencia ocurre, qué suele desencadenarla y cómo responde usted actualmente...',
    skillsHeading: 'Habilidades por Desarrollar',
    skills: {
      skillCommunication: 'Comunicación / pedir lo que necesita',
      skillSocial: 'Habilidades sociales / interacción con compañeros',
      skillPlaySkills: 'Habilidades de juego',
      skillSelfCare: 'Autocuidado / independencia',
      skillAcademic: 'Habilidades preacadémicas / académicas',
      skillToileting: 'Control de esfínteres / entrenamiento para ir al baño',
      skillEmotional: 'Regulación emocional',
      skillTransitions: 'Manejo de transiciones',
    },
    goalsHeading: 'Prioridades y Metas de los Padres',
    parentGoals: '¿Cuáles son sus 3 metas principales para la terapia ABA?',
    parentGoalsPh: '1. Reducir la agresión en casa\n2. Aprender a pedir lo que necesita verbalmente\n3. ...',
    serviceLocation: '¿Dónde le gustaría que se brinden los servicios?',
    envs: { home: 'Hogar', clinic: 'Clínica', school: 'Escuela', community: 'Comunidad' },
  },
  zh: {
    infoTitle: 'ABA（應用行為分析）',
    infoBody: '著重於了解並改善具有社會意義的行為。這些問題可協助我們的 BCBA（認證行為分析師）設計最有效的治療計畫。',
    behaviorsHeading: '需要關注的行為',
    behaviors: {
      aggression: '攻擊行為（打、咬、踢）',
      selfInjury: '自傷行為',
      tantrums: '發脾氣／情緒崩潰',
      elopement: '跑開／走失行為',
      propertyDestruction: '破壞物品',
      noncompliance: '不服從／拒絕',
      repetitiveBehaviors: '重複性／刻板行為',
      selfStimulation: '自我刺激行為（stimming）',
      pica: '異食癖（吃非食物的東西）',
      toiletingIssues: '如廁問題',
    },
    behaviorDescription: '請詳細描述最令您擔心的行為',
    behaviorDescriptionPh: '請描述該行為、發生的頻率、通常的誘因，以及您目前如何回應……',
    skillsHeading: '希望培養的能力',
    skills: {
      skillCommunication: '溝通／表達需求',
      skillSocial: '社交能力／同儕互動',
      skillPlaySkills: '遊戲能力',
      skillSelfCare: '自理／獨立',
      skillAcademic: '學前／學業能力',
      skillToileting: '如廁／如廁訓練',
      skillEmotional: '情緒調節',
      skillTransitions: '應對轉換／改變',
    },
    goalsHeading: '家長的優先事項與目標',
    parentGoals: '您對 ABA 治療最重視的三個目標是什麼？',
    parentGoalsPh: '1. 減少在家中的攻擊行為\n2. 學會用口語表達需求\n3. ……',
    serviceLocation: '您希望在哪裡接受服務？',
    envs: { home: '家中', clinic: '診所', school: '學校', community: '社區' },
  },
};

export function Step7() {
  const { register } = useFormContext();
  const { language } = useLanguage();
  const t = TEXT[language as keyof typeof TEXT] ?? TEXT.en;

  return (
    <div className="space-y-6">
      <div className="bg-[var(--color-brand-accent)]/10 p-4 rounded-lg border border-[var(--color-brand-accent)]/20">
        <p className="text-sm text-[var(--color-brand-primary)]">
          <strong>{t.infoTitle}</strong>{t.infoBody}
        </p>
      </div>

      {/* Target Behaviors */}
      <div>
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.behaviorsHeading}</h4>
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {BEHAVIOR_KEYS.map((key) => (
              <label key={key} className="flex items-center space-x-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded" {...register(`aba.${key}` as any)} />
                <span className="text-sm">{t.behaviors[key]}</span>
              </label>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="behaviorDescription">{t.behaviorDescription}</Label>
            <textarea
              id="behaviorDescription"
              rows={4}
              placeholder={t.behaviorDescriptionPh}
              className={textareaClass}
              {...register('aba.behaviorDescription')}
            />
          </div>
        </div>
      </div>

      {/* Skills to Build */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.skillsHeading}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {SKILL_KEYS.map((key) => (
            <label key={key} className="flex items-center space-x-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded" {...register(`aba.${key}` as any)} />
              <span className="text-sm">{t.skills[key]}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Parent Goals */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.goalsHeading}</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="abaParentGoals">{t.parentGoals}</Label>
            <textarea
              id="abaParentGoals"
              rows={4}
              placeholder={t.parentGoalsPh}
              className={textareaClass}
              {...register('aba.parentGoals')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="abaEnvironment">{t.serviceLocation}</Label>
            <div className="flex flex-wrap gap-4 mt-2">
              {ENV_KEYS.map((env) => (
                <label key={env} className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded" {...register(`aba.environment.${env}` as any)} />
                  <span className="text-sm">{t.envs[env]}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
