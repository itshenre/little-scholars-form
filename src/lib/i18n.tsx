import { createContext, useContext, useState, type ReactNode } from 'react';

export type FormLanguage = 'en' | 'es' | 'zh';

export const FORM_TRANSLATIONS = {
  en: {
    formTitle: 'New Client Intake Form',
    etaLabel: 'Estimated time to complete: 10–15 minutes.',
    etaBody:
      'This customized form dynamically presents only the sections relevant to the services you request. Please have your insurance card handy. Your progress is saved as you navigate between steps.',
    remoteInviteTitle: 'Secure Parent Intake Invitation',
    remoteInviteWelcome: 'Welcome',
    remoteInviteBody:
      'You are completing this intake remotely via a secure link created by Little Scholars Services',
    previous: 'Previous',
    getStarted: 'Get Started',
    nextStep: 'Next Step',
    submitForm: 'Submit Form',
    submitting: 'Submitting...',
    welcomeBadge: 'Welcome',
    stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
    thankYouReceived: 'Thank You! Your Intake Form Has Been Received',
    thankYouUpdated: (v: number) => `Thank You! Your Intake Form Has Been Updated (v${v})`,
    thankYouBody:
      'Our clinical team at Little Scholars Services has received your submission. A clinician will review your information and reach out within 1–2 business days.',
    needUpdateTitle: 'Need to update information?',
    needUpdateDesc:
      'You can edit your responses (such as insurance or contact details) right now.',
    editSubmission: 'Edit Submission',
    urgentQuestions: 'If you have urgent questions, call our clinic office at',
    steps: {
      welcome: 'Welcome',
      services: 'Services Requested',
      insurance: 'Insurance & Referral',
      school: 'School Information',
      routines: 'Family Routines',
      developmental: 'Developmental History',
      medical: 'Medical History',
      aba: 'Behavior Help (ABA)',
      interview: 'Assessment Interview',
      speech: 'Speech & Language',
      occupational: 'Occupational Therapy',
      goals: 'Prior Services & Goals',
      consent: 'Consent & Signature',
    },
  },
  es: {
    formTitle: 'Formulario de Admisión de Nuevo Cliente',
    etaLabel: 'Tiempo estimado para completar: 10–15 minutos.',
    etaBody:
      'Este formulario personalizado muestra únicamente las secciones relevantes para los servicios que solicita. Por favor tenga su tarjeta de seguro a la mano. Su progreso se guarda al navegar entre los pasos.',
    remoteInviteTitle: 'Invitación Segura de Admisión para Padres',
    remoteInviteWelcome: 'Bienvenido(a)',
    remoteInviteBody:
      'Está completando este formulario de admisión de forma remota mediante un enlace seguro creado por Little Scholars Services',
    previous: 'Anterior',
    getStarted: 'Comenzar',
    nextStep: 'Siguiente Paso',
    submitForm: 'Enviar Formulario',
    submitting: 'Enviando...',
    welcomeBadge: 'Bienvenida',
    stepOf: (step: number, total: number) => `Paso ${step} de ${total}`,
    thankYouReceived: '¡Gracias! Su Formulario de Admisión Ha Sido Recibido',
    thankYouUpdated: (v: number) => `¡Gracias! Su Formulario Ha Sido Actualizado (v${v})`,
    thankYouBody:
      'Nuestro equipo clínico en Little Scholars Services ha recibido su información. Un especialista revisará su solicitud y se comunicará con usted dentro de 1 a 2 días hábiles.',
    needUpdateTitle: '¿Necesita actualizar alguna información?',
    needUpdateDesc:
      'Puede editar sus respuestas (como detalles del seguro o contacto) ahora mismo.',
    editSubmission: 'Editar Envío',
    urgentQuestions: 'Si tiene preguntas urgentes, llame a nuestra oficina al',
    steps: {
      welcome: 'Bienvenida',
      services: 'Servicios Solicitados',
      insurance: 'Seguro Médico y Referencia',
      school: 'Información Escolar',
      routines: 'Rutinas Familiares',
      developmental: 'Historial del Desarrollo',
      medical: 'Historial Médico',
      aba: 'Apoyo Conductual (ABA)',
      interview: 'Entrevista de Evaluación',
      speech: 'Habla y Lenguaje',
      occupational: 'Terapia Ocupacional',
      goals: 'Servicios Previos y Metas',
      consent: 'Consentimiento y Firma',
    },
  },
  zh: {
    formTitle: '新客戶登記表',
    etaLabel: '預計完成時間：10–15 分鐘。',
    etaBody:
      '此客製化表格只會顯示與您所申請服務相關的部分。請準備好您的保險卡。您在各步驟之間切換時，填寫進度會自動儲存。',
    remoteInviteTitle: '安全的家長登記邀請',
    remoteInviteWelcome: '歡迎',
    remoteInviteBody:
      '您正透過 Little Scholars Services 建立的安全連結，遠端填寫此登記表',
    previous: '上一步',
    getStarted: '開始填寫',
    nextStep: '下一步',
    submitForm: '提交表格',
    submitting: '提交中...',
    welcomeBadge: '歡迎',
    stepOf: (step: number, total: number) => `第 ${step} 步，共 ${total} 步`,
    thankYouReceived: '謝謝您！我們已收到您的登記表',
    thankYouUpdated: (v: number) => `謝謝您！您的登記表已更新（v${v}）`,
    thankYouBody:
      'Little Scholars Services 的臨床團隊已收到您提交的資料。臨床人員將審閱您的資料，並於 1–2 個工作天內與您聯絡。',
    needUpdateTitle: '需要更新資料嗎？',
    needUpdateDesc: '您現在可以直接修改您的回答（例如保險或聯絡資料）。',
    editSubmission: '編輯提交內容',
    urgentQuestions: '如有緊急問題，請致電本診所辦公室',
    steps: {
      welcome: '歡迎',
      services: '申請的服務',
      insurance: '保險與轉介',
      school: '學校資訊',
      routines: '家庭日常作息',
      developmental: '發展史',
      medical: '病史',
      aba: '行為輔導 (ABA)',
      interview: '評估訪談',
      speech: '言語與語言',
      occupational: '職能治療',
      goals: '過往服務與目標',
      consent: '同意書與簽名',
    },
  },
} as const;

interface LanguageContextValue {
  language: FormLanguage;
  setLanguage: (lang: FormLanguage) => void;
  t: (typeof FORM_TRANSLATIONS)[FormLanguage];
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'en',
  setLanguage: () => {},
  t: FORM_TRANSLATIONS.en,
});

export function LanguageProvider({
  initialLanguage = 'en',
  children,
}: {
  initialLanguage?: FormLanguage;
  children: ReactNode;
}) {
  const [language, setLanguage] = useState<FormLanguage>(initialLanguage);
  const t = FORM_TRANSLATIONS[language] || FORM_TRANSLATIONS.en;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
