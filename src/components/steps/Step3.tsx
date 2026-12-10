import { useFormContext } from 'react-hook-form';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { useLanguage } from '../../lib/i18n';

const textareaClass = "flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none";

const TEXT = {
  en: {
    heading: 'SCHOOL / EDUCATION INFORMATION',
    isEnrolled: 'Is your child currently enrolled in school or daycare?',
    yes: 'Yes',
    no: 'No',
    notSure: 'Not sure',
    schoolName: 'If yes, name of school/daycare:',
    gradeLevel: 'Grade Level / Classroom Type (e.g., general ed, SDC, preschool):',
    hasIep504: 'Does your child have an IEP or 504 Plan?',
    iepTip: "Tip: Not sure what this means? An IEP or 504 Plan is extra support the school provides — like speech services, an aide, a resource room, or extra time on assignments. If your child gets any of these, check 'Yes.'",
    schoolServices: 'If yes, what services are provided through the school?:',
    teacherContact: 'Teacher / School Contact Name & Email (optional):',
    schoolConcerns: 'Any current concerns from school staff?:',
  },
  es: {
    heading: 'INFORMACIÓN ESCOLAR / EDUCATIVA',
    isEnrolled: '¿Su hijo(a) está inscrito(a) actualmente en una escuela o guardería?',
    yes: 'Sí',
    no: 'No',
    notSure: 'No estoy seguro(a)',
    schoolName: 'Si respondió sí, nombre de la escuela/guardería:',
    gradeLevel: 'Grado / Tipo de salón (p. ej., educación general, SDC, preescolar):',
    hasIep504: '¿Su hijo(a) tiene un IEP o Plan 504?',
    iepTip: "Consejo: ¿No está seguro(a) de qué significa? Un IEP o Plan 504 es apoyo adicional que brinda la escuela, como servicios de habla, un asistente, un salón de recursos o tiempo adicional en las tareas. Si su hijo(a) recibe alguno de estos, marque 'Sí'.",
    schoolServices: 'Si respondió sí, ¿qué servicios recibe a través de la escuela?:',
    teacherContact: 'Nombre y correo electrónico del maestro(a) / contacto escolar (opcional):',
    schoolConcerns: '¿El personal escolar ha expresado alguna preocupación actual?:',
  },
  zh: {
    heading: '學校／教育資訊',
    isEnrolled: '您的孩子目前是否就讀學校或托兒所？',
    yes: '是',
    no: '否',
    notSure: '不確定',
    schoolName: '如是，學校／托兒所名稱：',
    gradeLevel: '年級／班級類型（例如：普通班、SDC 特教班、學前班）：',
    hasIep504: '您的孩子是否有 IEP 或 504 計劃？',
    iepTip: '提示：不確定這是什麼意思嗎？IEP 或 504 計劃是學校提供的額外支援，例如言語服務、助理、資源教室或作業延長時間。如果您的孩子有接受其中任何一項，請選「是」。',
    schoolServices: '如是，學校提供哪些服務？：',
    teacherContact: '老師／學校聯絡人姓名及電子郵件（選填）：',
    schoolConcerns: '學校人員目前是否有任何擔憂？：',
  },
};

export function Step3() {
  const { register } = useFormContext();
  const { language } = useLanguage();
  const t = TEXT[language as keyof typeof TEXT] ?? TEXT.en;

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.heading}</h4>

        <div className="space-y-6">
          <div className="space-y-3">
            <Label>{t.isEnrolled}</Label>
            <div className="flex gap-4">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" value="Yes" {...register('school.isEnrolled')} />
                <span className="text-sm">{t.yes}</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" value="No" {...register('school.isEnrolled')} />
                <span className="text-sm">{t.no}</span>
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="schoolName">{t.schoolName}</Label>
            <Input id="schoolName" {...register('school.schoolName')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="gradeLevel">{t.gradeLevel}</Label>
            <Input id="gradeLevel" {...register('school.gradeLevel')} />
          </div>

          <div className="space-y-3">
            <Label>{t.hasIep504}</Label>
            <div className="flex gap-4 mt-1">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" value="Yes" {...register('school.hasIep504')} />
                <span className="text-sm">{t.yes}</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" value="No" {...register('school.hasIep504')} />
                <span className="text-sm">{t.no}</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" value="Not sure" {...register('school.hasIep504')} />
                <span className="text-sm">{t.notSure}</span>
              </label>
            </div>
            <p className="text-xs text-[var(--color-brand-text)]/60 italic mt-1">{t.iepTip}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="schoolServices">{t.schoolServices}</Label>
            <textarea
              id="schoolServices"
              rows={3}
              className={textareaClass}
              {...register('school.providedServices')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="teacherContact">{t.teacherContact}</Label>
            <Input id="teacherContact" {...register('school.teacherContact')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="schoolConcerns">{t.schoolConcerns}</Label>
            <textarea
              id="schoolConcerns"
              rows={3}
              className={textareaClass}
              {...register('school.schoolConcerns')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
