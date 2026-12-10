import { useFormContext } from 'react-hook-form';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { useLanguage } from '../../lib/i18n';

const TEXT = {
  en: {
    servicesHeading: 'SERVICES REQUESTED',
    servicesLabel: 'Which service(s) are you hoping to start with? (check all that apply)',
    services: {
      aba: 'ABA Therapy',
      speech: 'Speech-Language Therapy',
      occupational: 'Occupational Therapy',
      educational: 'Educational Therapy',
      diagnostic: 'Diagnostic Evaluation',
      iep: 'IEP / 504 Plan Consultation',
    },
    servicesTip:
      "Tip: Not sure which services your child needs? That's okay — just check what you know, and our team will help you figure out the rest.",
    settingLabel: 'Preferred setting(s) (clinic / home / school / community)',
    settings: { clinic: 'Clinic', home: 'Home', school: 'School', community: 'Community' },
    howDidYouHear: 'How did you hear about Little Scholars Services?',
    clientHeading: 'CLIENT INFORMATION',
    firstName: "Child's First Name *",
    firstNamePh: 'First Name',
    middleName: "Child's Middle Name",
    middleNamePh: 'Middle Name',
    lastName: "Child's Last Name *",
    lastNamePh: 'Last Name',
    preferredName: 'Preferred Name / Nickname',
    dob: 'Date of Birth *',
    age: 'Age',
    gender: 'Gender',
    genders: { Male: 'Male', Female: 'Female', 'Other / Prefer not to say': 'Other / Prefer not to say' },
    homeAddress: 'Home Address',
    homeAddressPh: 'Street, City, State, ZIP',
    primaryLanguage: 'Primary Language Spoken at Home',
    otherLanguages: 'Other Languages Spoken in the Home',
    parentName: 'Parent/Guardian Name(s) *',
    relationship: 'Relationship to Child',
    primaryPhone: 'Primary Phone Number *',
    secondaryPhone: 'Secondary Phone Number',
    email: 'Email Address *',
    contactMethod: 'Preferred Method of Contact',
    contactMethods: { Call: 'Call', Text: 'Text', Email: 'Email' },
    errors: {
      firstName: 'First name is required',
      lastName: 'Last name is required',
      dob: 'Date of birth is required',
      parentName: 'Parent/Guardian name is required',
      phone: 'Phone is required',
      email: 'Email is required',
    },
  },
  es: {
    servicesHeading: 'SERVICIOS SOLICITADOS',
    servicesLabel: '¿Con cuál(es) servicio(s) desea comenzar? (marque todos los que apliquen)',
    services: {
      aba: 'Terapia ABA',
      speech: 'Terapia del Habla y Lenguaje',
      occupational: 'Terapia Ocupacional',
      educational: 'Terapia Educativa',
      diagnostic: 'Evaluación Diagnóstica',
      iep: 'Consulta sobre IEP / Plan 504',
    },
    servicesTip:
      'Consejo: ¿No está seguro(a) de qué servicios necesita su hijo(a)? No hay problema: marque lo que sepa y nuestro equipo le ayudará con el resto.',
    settingLabel: 'Lugar(es) preferido(s) (clínica / hogar / escuela / comunidad)',
    settings: { clinic: 'Clínica', home: 'Hogar', school: 'Escuela', community: 'Comunidad' },
    howDidYouHear: '¿Cómo se enteró de Little Scholars Services?',
    clientHeading: 'INFORMACIÓN DEL CLIENTE',
    firstName: 'Primer Nombre del Niño(a) *',
    firstNamePh: 'Primer Nombre',
    middleName: 'Segundo Nombre del Niño(a)',
    middleNamePh: 'Segundo Nombre',
    lastName: 'Apellido(s) del Niño(a) *',
    lastNamePh: 'Apellido(s)',
    preferredName: 'Nombre Preferido / Apodo',
    dob: 'Fecha de Nacimiento *',
    age: 'Edad',
    gender: 'Género',
    genders: { Male: 'Masculino', Female: 'Femenino', 'Other / Prefer not to say': 'Otro / Prefiero no decir' },
    homeAddress: 'Domicilio',
    homeAddressPh: 'Calle, Ciudad, Estado, Código Postal',
    primaryLanguage: 'Idioma Principal que se Habla en Casa',
    otherLanguages: 'Otros Idiomas que se Hablan en Casa',
    parentName: 'Nombre(s) del Padre/Madre/Tutor *',
    relationship: 'Parentesco con el Niño(a)',
    primaryPhone: 'Teléfono Principal *',
    secondaryPhone: 'Teléfono Secundario',
    email: 'Correo Electrónico *',
    contactMethod: 'Método de Contacto Preferido',
    contactMethods: { Call: 'Llamada', Text: 'Mensaje de texto', Email: 'Correo electrónico' },
    errors: {
      firstName: 'El primer nombre es obligatorio',
      lastName: 'El apellido es obligatorio',
      dob: 'La fecha de nacimiento es obligatoria',
      parentName: 'El nombre del padre/madre/tutor es obligatorio',
      phone: 'El teléfono es obligatorio',
      email: 'El correo electrónico es obligatorio',
    },
  },
  zh: {
    servicesHeading: '申請的服務',
    servicesLabel: '您希望先開始哪些服務？（可複選）',
    services: {
      aba: 'ABA 治療',
      speech: '言語與語言治療',
      occupational: '職能治療',
      educational: '教育治療',
      diagnostic: '診斷評估',
      iep: 'IEP / 504 計畫諮詢',
    },
    servicesTip:
      '提示：不確定孩子需要哪些服務嗎？沒關係，請勾選您已知的項目，其餘由我們的團隊協助您釐清。',
    settingLabel: '偏好的服務地點（診所／家中／學校／社區）',
    settings: { clinic: '診所', home: '家中', school: '學校', community: '社區' },
    howDidYouHear: '您是如何得知 Little Scholars Services 的？',
    clientHeading: '個案資料',
    firstName: '孩子的名字 *',
    firstNamePh: '名字',
    middleName: '孩子的中間名',
    middleNamePh: '中間名',
    lastName: '孩子的姓氏 *',
    lastNamePh: '姓氏',
    preferredName: '慣用名／暱稱',
    dob: '出生日期 *',
    age: '年齡',
    gender: '性別',
    genders: { Male: '男', Female: '女', 'Other / Prefer not to say': '其他／不願透露' },
    homeAddress: '家庭住址',
    homeAddressPh: '街道、城市、州、郵遞區號',
    primaryLanguage: '家中主要使用語言',
    otherLanguages: '家中使用的其他語言',
    parentName: '家長／監護人姓名 *',
    relationship: '與孩子的關係',
    primaryPhone: '主要電話號碼 *',
    secondaryPhone: '備用電話號碼',
    email: '電子郵件地址 *',
    contactMethod: '偏好的聯絡方式',
    contactMethods: { Call: '電話', Text: '簡訊', Email: '電子郵件' },
    errors: {
      firstName: '請填寫名字',
      lastName: '請填寫姓氏',
      dob: '請填寫出生日期',
      parentName: '請填寫家長／監護人姓名',
      phone: '請填寫電話號碼',
      email: '請填寫電子郵件地址',
    },
  },
};

export function Step1() {
  const { register, formState: { errors } } = useFormContext();
  const { language } = useLanguage();
  const t = TEXT[language as keyof typeof TEXT] ?? TEXT.en;
  const clientErrors = errors.client as any;

  const serviceKeys = ['aba', 'speech', 'occupational', 'educational', 'diagnostic', 'iep'] as const;
  const settingKeys = ['Clinic', 'Home', 'School', 'Community'] as const;
  const genderValues = ['Male', 'Female', 'Other / Prefer not to say'] as const;
  const contactValues = ['Call', 'Text', 'Email'] as const;

  return (
    <div className="space-y-6">

      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.servicesHeading}</h4>

        <div className="space-y-4">
          <div>
            <Label>{t.servicesLabel}</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
              {serviceKeys.map((key) => (
                <label key={key} className="flex items-center space-x-3 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded text-[var(--color-brand-accent)] focus:ring-[var(--color-brand-accent)]" {...register(`services.${key}` as any)} />
                  <span className="text-sm">{t.services[key]}</span>
                </label>
              ))}
            </div>
            <p className="text-xs text-[var(--color-brand-text)]/60 mt-2 italic">{t.servicesTip}</p>
          </div>

          <div className="space-y-2">
            <Label>{t.settingLabel}</Label>
            <div className="flex flex-wrap gap-4 mt-2">
              {settingKeys.map((env) => (
                <label key={env} className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded text-[var(--color-brand-accent)] focus:ring-[var(--color-brand-accent)]" {...register(`services.preferredSetting.${env.toLowerCase()}` as any)} />
                  <span className="text-sm">{t.settings[env.toLowerCase() as keyof typeof t.settings]}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="howDidYouHear">{t.howDidYouHear}</Label>
            <Input id="howDidYouHear" {...register('services.howDidYouHear')} />
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--color-brand-text)]/10 pt-6 mt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.clientHeading}</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="childFirstName">{t.firstName}</Label>
            <Input
              id="childFirstName"
              placeholder={t.firstNamePh}
              {...register('client.childFirstName', { required: t.errors.firstName })}
            />
            {clientErrors?.childFirstName && <p className="text-sm text-red-500">{clientErrors.childFirstName.message as string}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="childMiddleName">{t.middleName}</Label>
            <Input
              id="childMiddleName"
              placeholder={t.middleNamePh}
              {...register('client.childMiddleName')}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="childLastName">{t.lastName}</Label>
            <Input
              id="childLastName"
              placeholder={t.lastNamePh}
              {...register('client.childLastName', { required: t.errors.lastName })}
            />
            {clientErrors?.childLastName && <p className="text-sm text-red-500">{clientErrors.childLastName.message as string}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="childPreferredName">{t.preferredName}</Label>
            <Input id="childPreferredName" {...register('client.childPreferredName')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="dateOfBirth">{t.dob}</Label>
            <Input
              id="dateOfBirth"
              type="date"
              {...register('client.dateOfBirth', { required: t.errors.dob })}
            />
            {clientErrors?.dateOfBirth && <p className="text-sm text-red-500">{clientErrors.dateOfBirth.message as string}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="age">{t.age}</Label>
            <Input id="age" {...register('client.age')} />
          </div>

          <div className="space-y-2">
            <Label>{t.gender}</Label>
            <div className="flex gap-4 mt-2">
              {genderValues.map((g) => (
                <label key={g} className="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" value={g} className="text-[var(--color-brand-accent)] focus:ring-[var(--color-brand-accent)]" {...register('client.gender')} />
                  <span className="text-sm">{t.genders[g]}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="homeAddress">{t.homeAddress}</Label>
            <Input id="homeAddress" placeholder={t.homeAddressPh} {...register('client.homeAddress')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="primaryLanguage">{t.primaryLanguage}</Label>
            <Input id="primaryLanguage" {...register('client.primaryLanguage')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="otherLanguages">{t.otherLanguages}</Label>
            <Input id="otherLanguages" {...register('client.otherLanguages')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="parentGuardianName">{t.parentName}</Label>
            <Input id="parentGuardianName" {...register('client.parentGuardianName', { required: t.errors.parentName })} />
            {clientErrors?.parentGuardianName && <p className="text-sm text-red-500">{clientErrors.parentGuardianName.message as string}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="relationshipToChild">{t.relationship}</Label>
            <Input id="relationshipToChild" {...register('client.relationshipToChild')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="primaryPhone">{t.primaryPhone}</Label>
            <Input id="primaryPhone" type="tel" {...register('client.primaryPhone', { required: t.errors.phone })} />
            {clientErrors?.primaryPhone && <p className="text-sm text-red-500">{clientErrors.primaryPhone.message as string}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="secondaryPhone">{t.secondaryPhone}</Label>
            <Input id="secondaryPhone" type="tel" {...register('client.secondaryPhone')} />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="emailAddress">{t.email}</Label>
            <Input id="emailAddress" type="email" {...register('client.emailAddress', { required: t.errors.email })} />
            {clientErrors?.emailAddress && <p className="text-sm text-red-500">{clientErrors.emailAddress.message as string}</p>}
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label>{t.contactMethod}</Label>
            <div className="flex gap-4 mt-2">
              {contactValues.map((method) => (
                <label key={method} className="flex items-center space-x-2 cursor-pointer">
                  <input type="checkbox" value={method} className="text-[var(--color-brand-accent)] focus:ring-[var(--color-brand-accent)]" {...register('client.preferredContactMethod')} />
                  <span className="text-sm">{t.contactMethods[method]}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
