import { useFormContext } from 'react-hook-form';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { useLanguage } from '../../lib/i18n';

const textareaClass = "flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none";

const LEVEL_KEYS = ['nonverbal', 'single_words', 'two_word', 'short_phrases', 'sentences', 'conversational'] as const;

const CONCERN_KEYS = [
  'concernArticulation', 'concernFluency', 'concernVoice', 'concernReceptive',
  'concernExpressive', 'concernPragmatic', 'concernAAC', 'concernFeeding',
] as const;

const TEXT = {
  en: {
    infoTitle: 'Speech & Language Therapy',
    infoBody: ' addresses communication skills including speaking, understanding language, social communication, and feeding/swallowing.',
    profileHeading: 'Current Communication Profile',
    communicationLevel: 'Current communication level',
    selectLevel: 'Select level',
    levels: {
      nonverbal: 'Non-verbal',
      single_words: 'Single words',
      two_word: '2-word combinations',
      short_phrases: 'Short phrases (3+ words)',
      sentences: 'Full sentences',
      conversational: 'Conversational',
    },
    vocabularySize: 'Approximate vocabulary size',
    vocabularySizePh: 'e.g. 50 words, 200+ words',
    concernsLabel: 'Communication concerns (check all that apply)',
    concerns: {
      concernArticulation: 'Articulation (unclear speech sounds)',
      concernFluency: 'Fluency / stuttering',
      concernVoice: 'Voice / vocal quality',
      concernReceptive: 'Receptive language (understanding)',
      concernExpressive: 'Expressive language (talking)',
      concernPragmatic: 'Pragmatic / social communication',
      concernAAC: 'Needs AAC / alternative communication',
      concernFeeding: 'Feeding / swallowing difficulties',
    },
    feedingHeading: 'Feeding & Swallowing (if applicable)',
    feedingConcerns: 'Describe any feeding or swallowing concerns',
    feedingConcernsPh: 'e.g. picky eating, texture aversions, choking, reflux, restricted diet...',
    foodTextures: 'Accepted food textures',
    foodTexturesPh: 'e.g. pureed only, soft foods, crunchy',
    numberOfFoods: 'Approximate number of accepted foods',
    numberOfFoodsPh: 'e.g. 10',
    goalsHeading: 'Speech & Language Goals',
    speechGoals: 'What are your goals for speech therapy?',
    speechGoalsPh: 'Describe what you hope your child will be able to do after speech therapy...',
  },
  es: {
    infoTitle: 'La Terapia del Habla y Lenguaje',
    infoBody: ' trabaja las habilidades de comunicación, incluyendo hablar, comprender el lenguaje, la comunicación social y la alimentación/deglución.',
    profileHeading: 'Perfil de Comunicación Actual',
    communicationLevel: 'Nivel de comunicación actual',
    selectLevel: 'Seleccione el nivel',
    levels: {
      nonverbal: 'No verbal',
      single_words: 'Palabras sueltas',
      two_word: 'Combinaciones de 2 palabras',
      short_phrases: 'Frases cortas (3 o más palabras)',
      sentences: 'Oraciones completas',
      conversational: 'Mantiene conversaciones',
    },
    vocabularySize: 'Tamaño aproximado del vocabulario',
    vocabularySizePh: 'p. ej., 50 palabras, más de 200 palabras',
    concernsLabel: 'Preocupaciones de comunicación (marque todas las que apliquen)',
    concerns: {
      concernArticulation: 'Articulación (sonidos del habla poco claros)',
      concernFluency: 'Fluidez / tartamudeo',
      concernVoice: 'Voz / calidad vocal',
      concernReceptive: 'Lenguaje receptivo (comprensión)',
      concernExpressive: 'Lenguaje expresivo (hablar)',
      concernPragmatic: 'Lenguaje pragmático / comunicación social',
      concernAAC: 'Necesita CAA / comunicación alternativa',
      concernFeeding: 'Dificultades para comer / tragar',
    },
    feedingHeading: 'Alimentación y Deglución (si aplica)',
    feedingConcerns: 'Describa cualquier preocupación sobre la alimentación o la deglución',
    feedingConcernsPh: 'p. ej., come muy selectivamente, rechaza ciertas texturas, se atraganta, reflujo, dieta restringida...',
    foodTextures: 'Texturas de alimentos que acepta',
    foodTexturesPh: 'p. ej., solo en puré, alimentos blandos, crujientes',
    numberOfFoods: 'Número aproximado de alimentos que acepta',
    numberOfFoodsPh: 'p. ej., 10',
    goalsHeading: 'Metas de Habla y Lenguaje',
    speechGoals: '¿Cuáles son sus metas para la terapia del habla?',
    speechGoalsPh: 'Describa lo que espera que su hijo(a) pueda hacer después de la terapia del habla...',
  },
  zh: {
    infoTitle: '言語與語言治療',
    infoBody: '著重於溝通能力，包括說話、理解語言、社交溝通，以及進食／吞嚥。',
    profileHeading: '目前的溝通概況',
    communicationLevel: '目前的溝通程度',
    selectLevel: '請選擇程度',
    levels: {
      nonverbal: '無口語',
      single_words: '單一字詞',
      two_word: '兩個字詞的組合',
      short_phrases: '短句（3 個字詞以上）',
      sentences: '完整句子',
      conversational: '能夠對話',
    },
    vocabularySize: '大約的詞彙量',
    vocabularySizePh: '例如：50 個字詞、200 個以上字詞',
    concernsLabel: '溝通方面的擔憂（可複選）',
    concerns: {
      concernArticulation: '構音（發音不清楚）',
      concernFluency: '流暢度／口吃',
      concernVoice: '嗓音／音質',
      concernReceptive: '接收性語言（理解）',
      concernExpressive: '表達性語言（說話）',
      concernPragmatic: '語用／社交溝通',
      concernAAC: '需要 AAC／輔助溝通',
      concernFeeding: '進食／吞嚥困難',
    },
    feedingHeading: '進食與吞嚥（如適用）',
    feedingConcerns: '請描述任何進食或吞嚥方面的擔憂',
    feedingConcernsPh: '例如：挑食、排斥某些口感、嗆到、胃食道逆流、飲食受限……',
    foodTextures: '可接受的食物質地',
    foodTexturesPh: '例如：只吃泥狀食物、軟質食物、酥脆食物',
    numberOfFoods: '大約可接受的食物種類數量',
    numberOfFoodsPh: '例如：10',
    goalsHeading: '言語與語言目標',
    speechGoals: '您對言語治療有什麼目標？',
    speechGoalsPh: '請描述您希望孩子在接受言語治療後能夠做到的事……',
  },
};

export function Step8() {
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

      {/* Communication Profile */}
      <div>
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.profileHeading}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="communicationLevel">{t.communicationLevel}</Label>
            <select
              id="communicationLevel"
              className="flex h-10 w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2"
              {...register('speech.communicationLevel')}
            >
              <option value="">{t.selectLevel}</option>
              {LEVEL_KEYS.map((key) => (
                <option key={key} value={key}>{t.levels[key]}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="vocabularySize">{t.vocabularySize}</Label>
            <Input
              id="vocabularySize"
              placeholder={t.vocabularySizePh}
              {...register('speech.vocabularySize')}
            />
          </div>
        </div>

        <div className="space-y-3 mt-4">
          <Label>{t.concernsLabel}</Label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
            {CONCERN_KEYS.map((key) => (
              <label key={key} className="flex items-center space-x-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded" {...register(`speech.${key}`)} />
                <span className="text-sm">{t.concerns[key]}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Feeding */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.feedingHeading}</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="feedingConcerns">{t.feedingConcerns}</Label>
            <textarea
              id="feedingConcerns"
              rows={3}
              placeholder={t.feedingConcernsPh}
              className={textareaClass}
              {...register('speech.feedingConcerns')}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="foodTextures">{t.foodTextures}</Label>
              <Input
                id="foodTextures"
                placeholder={t.foodTexturesPh}
                {...register('speech.foodTextures')}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="numberOfFoods">{t.numberOfFoods}</Label>
              <Input
                id="numberOfFoods"
                type="number"
                min="0"
                placeholder={t.numberOfFoodsPh}
                {...register('speech.numberOfFoods')}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Goals */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.goalsHeading}</h4>
        <div className="space-y-2">
          <Label htmlFor="speechGoals">{t.speechGoals}</Label>
          <textarea
            id="speechGoals"
            rows={4}
            placeholder={t.speechGoalsPh}
            className={textareaClass}
            {...register('speech.goals')}
          />
        </div>
      </div>
    </div>
  );
}
