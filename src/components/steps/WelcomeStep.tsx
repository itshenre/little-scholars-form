import { useLanguage } from '../../lib/i18n';

const TEXT = {
  en: {
    heading: 'WELCOME TO LITTLE SCHOLARS SERVICES',
    bullets: [
      "Thank you for trusting us to be part of your child's care.",
      "There are no wrong answers here. If a question doesn't apply to your family, just write N/A or leave it blank.",
      'Take your time. Your progress is saved as you navigate between steps.',
    ],
    footer: 'Click "Get Started" below to begin the intake form.',
  },
  es: {
    heading: 'BIENVENIDO(A) A LITTLE SCHOLARS SERVICES',
    bullets: [
      'Gracias por confiarnos ser parte del cuidado de su hijo(a).',
      'No hay respuestas incorrectas. Si una pregunta no aplica a su familia, escriba N/A o déjela en blanco.',
      'Tómese su tiempo. Su progreso se guarda al navegar entre los pasos.',
    ],
    footer: 'Haga clic en "Comenzar" para iniciar el formulario de admisión.',
  },
  zh: {
    heading: '歡迎來到 LITTLE SCHOLARS SERVICES',
    bullets: [
      '感謝您信任我們，讓我們參與您孩子的照護。',
      '這裡沒有錯誤的答案。如果某個問題不適用於您的家庭，請填寫「N/A」或留空。',
      '請慢慢填寫。您在各步驟之間切換時，填寫進度會自動儲存。',
    ],
    footer: '請點擊下方的「開始填寫」開始填寫登記表。',
  },
};

export function WelcomeStep() {
  const { language } = useLanguage();
  const t = TEXT[language as keyof typeof TEXT] ?? TEXT.en;

  return (
    <div className="space-y-6 text-[var(--color-brand-primary)]">
      <div className="bg-[var(--color-brand-accent)]/10 p-6 rounded-lg border border-[var(--color-brand-accent)]/20">
        <h3 className="text-xl font-bold mb-4">{t.heading}</h3>
        <ul className="space-y-3 text-base">
          {t.bullets.map((b) => (
            <li key={b}>• {b}</li>
          ))}
        </ul>
      </div>
      <p className="text-sm italic opacity-80">{t.footer}</p>
    </div>
  );
}
