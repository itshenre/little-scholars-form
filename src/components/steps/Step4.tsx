import { useFormContext } from 'react-hook-form';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { useLanguage } from '../../lib/i18n';

const textareaClass = "flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none";

const TEXT = {
  en: {
    householdHeading: 'Household Information',
    primaryLanguage: 'Primary Language Spoken at Home *',
    primaryLanguagePh: 'e.g. English, Spanish',
    secondaryLanguage: 'Other Languages Spoken',
    secondaryLanguagePh: 'e.g. Spanish, Mandarin',
    numberOfSiblings: 'Number of Siblings',
    householdMembers: 'Who lives in the household?',
    householdMembersPh: 'e.g. Mother, Father, sibling (age 5)',
    routinesHeading: 'Daily Routines',
    morningRoutine: "Describe the child's morning routine",
    morningRoutinePh: 'e.g. Wake-up time, getting dressed, breakfast, leaving for school...',
    eveningRoutine: "Describe the child's evening routine",
    eveningRoutinePh: 'e.g. After school activities, homework, dinner, bedtime routine...',
    sleepRoutine: 'Sleep habits / concerns',
    sleepRoutinePh: 'e.g. Bedtime, how many hours, sleep difficulties...',
    activitiesHeading: 'Activities & Interests',
    favoriteActivities: 'Favorite activities / hobbies',
    favoriteActivitiesPh: 'e.g. Playing with trains, drawing, outdoor play, TV shows...',
    screenTime: 'Average daily screen time (hours)',
    screenTimePh: 'e.g. 2',
    socialActivities: 'Extracurricular / social activities',
    socialActivitiesPh: 'e.g. Soccer, Sunday school, play dates, swimming...',
  },
  es: {
    householdHeading: 'Información del Hogar',
    primaryLanguage: 'Idioma Principal que se Habla en Casa *',
    primaryLanguagePh: 'p. ej., inglés, español',
    secondaryLanguage: 'Otros Idiomas que se Hablan',
    secondaryLanguagePh: 'p. ej., español, mandarín',
    numberOfSiblings: 'Número de Hermanos',
    householdMembers: '¿Quiénes viven en el hogar?',
    householdMembersPh: 'p. ej., madre, padre, hermano(a) (5 años)',
    routinesHeading: 'Rutinas Diarias',
    morningRoutine: 'Describa la rutina de la mañana del niño(a)',
    morningRoutinePh: 'p. ej., hora de despertarse, vestirse, desayuno, salida a la escuela...',
    eveningRoutine: 'Describa la rutina de la tarde/noche del niño(a)',
    eveningRoutinePh: 'p. ej., actividades después de la escuela, tarea, cena, rutina para dormir...',
    sleepRoutine: 'Hábitos de sueño / preocupaciones',
    sleepRoutinePh: 'p. ej., hora de dormir, cuántas horas duerme, dificultades para dormir...',
    activitiesHeading: 'Actividades e Intereses',
    favoriteActivities: 'Actividades / pasatiempos favoritos',
    favoriteActivitiesPh: 'p. ej., jugar con trenes, dibujar, jugar al aire libre, programas de TV...',
    screenTime: 'Tiempo promedio diario frente a pantallas (horas)',
    screenTimePh: 'p. ej., 2',
    socialActivities: 'Actividades extracurriculares / sociales',
    socialActivitiesPh: 'p. ej., fútbol, catecismo, citas de juego, natación...',
  },
  zh: {
    householdHeading: '家庭資料',
    primaryLanguage: '家中主要使用的語言 *',
    primaryLanguagePh: '例如：英語、西班牙語',
    secondaryLanguage: '家中使用的其他語言',
    secondaryLanguagePh: '例如：西班牙語、普通話',
    numberOfSiblings: '兄弟姊妹人數',
    householdMembers: '家中有哪些成員同住？',
    householdMembersPh: '例如：母親、父親、兄弟姊妹（5 歲）',
    routinesHeading: '日常作息',
    morningRoutine: '請描述孩子早上的作息',
    morningRoutinePh: '例如：起床時間、穿衣、早餐、出門上學……',
    eveningRoutine: '請描述孩子傍晚／晚上的作息',
    eveningRoutinePh: '例如：課後活動、功課、晚餐、睡前習慣……',
    sleepRoutine: '睡眠習慣／相關擔憂',
    sleepRoutinePh: '例如：就寢時間、睡幾個小時、睡眠困難……',
    activitiesHeading: '活動與興趣',
    favoriteActivities: '最喜歡的活動／嗜好',
    favoriteActivitiesPh: '例如：玩火車、畫畫、戶外遊戲、電視節目……',
    screenTime: '平均每天使用螢幕的時間（小時）',
    screenTimePh: '例如：2',
    socialActivities: '課外／社交活動',
    socialActivitiesPh: '例如：足球、主日學、和朋友玩、游泳……',
  },
};

export function Step4() {
  const { register } = useFormContext();
  const { language } = useLanguage();
  const t = TEXT[language as keyof typeof TEXT] ?? TEXT.en;

  return (
    <div className="space-y-6">
      {/* Household */}
      <div>
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.householdHeading}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="primaryLanguage">{t.primaryLanguage}</Label>
            <Input
              id="primaryLanguage"
              placeholder={t.primaryLanguagePh}
              {...register('family.primaryLanguage')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="secondaryLanguage">{t.secondaryLanguage}</Label>
            <Input
              id="secondaryLanguage"
              placeholder={t.secondaryLanguagePh}
              {...register('family.secondaryLanguage')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="numberOfSiblings">{t.numberOfSiblings}</Label>
            <Input
              id="numberOfSiblings"
              type="number"
              min="0"
              placeholder="0"
              {...register('family.numberOfSiblings')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="householdMembers">{t.householdMembers}</Label>
            <Input
              id="householdMembers"
              placeholder={t.householdMembersPh}
              {...register('family.householdMembers')}
            />
          </div>
        </div>
      </div>

      {/* Daily Routines */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.routinesHeading}</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="morningRoutine">{t.morningRoutine}</Label>
            <textarea
              id="morningRoutine"
              rows={3}
              placeholder={t.morningRoutinePh}
              className={textareaClass}
              {...register('family.morningRoutine')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="eveningRoutine">{t.eveningRoutine}</Label>
            <textarea
              id="eveningRoutine"
              rows={3}
              placeholder={t.eveningRoutinePh}
              className={textareaClass}
              {...register('family.eveningRoutine')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sleepRoutine">{t.sleepRoutine}</Label>
            <textarea
              id="sleepRoutine"
              rows={2}
              placeholder={t.sleepRoutinePh}
              className={textareaClass}
              {...register('family.sleepRoutine')}
            />
          </div>
        </div>
      </div>

      {/* Activities */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.activitiesHeading}</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="favoriteActivities">{t.favoriteActivities}</Label>
            <textarea
              id="favoriteActivities"
              rows={2}
              placeholder={t.favoriteActivitiesPh}
              className={textareaClass}
              {...register('family.favoriteActivities')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="screenTime">{t.screenTime}</Label>
            <Input
              id="screenTime"
              type="number"
              min="0"
              max="24"
              step="0.5"
              placeholder={t.screenTimePh}
              {...register('family.screenTime')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="socialActivities">{t.socialActivities}</Label>
            <textarea
              id="socialActivities"
              rows={2}
              placeholder={t.socialActivitiesPh}
              className={textareaClass}
              {...register('family.socialActivities')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
