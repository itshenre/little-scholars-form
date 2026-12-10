import { useFormContext } from 'react-hook-form';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';
import { useLanguage } from '../../lib/i18n';

const TEXT = {
  en: {
    heading: 'INSURANCE & REFERRAL INFORMATION',
    primaryInsurance: 'Primary Insurance / Payer (e.g., Medi-Cal, CHOC Health Alliance, Blue Shield, Molina):',
    memberId: 'Member / Subscriber ID Number:',
    memberIdTip: "Tip: Your Member ID is usually printed on the front of your insurance card, often labeled 'Member ID' or 'Subscriber ID.'",
    policyHolder: 'Policy Holder Name:',
    secondaryInsurance: 'Secondary Insurance (if applicable):',
    regionalCenterClient: 'Regional Center Client?',
    yes: 'Yes',
    no: 'No',
    serviceCoordinator: 'Regional Center (if applicable) & Service Coordinator Name:',
    authorization: 'Authorization Number(s) on File (if known):',
    referralSource: 'Referral Source (physician, regional center, school, self-referral, etc.):',
  },
  es: {
    heading: 'INFORMACIÓN DE SEGURO Y REFERENCIA',
    primaryInsurance: 'Seguro Principal / Pagador (p. ej., Medi-Cal, CHOC Health Alliance, Blue Shield, Molina):',
    memberId: 'Número de Miembro / Suscriptor:',
    memberIdTip: "Consejo: El número de miembro generalmente está impreso al frente de su tarjeta de seguro, a menudo con la etiqueta 'Member ID' o 'Subscriber ID'.",
    policyHolder: 'Nombre del Titular de la Póliza:',
    secondaryInsurance: 'Seguro Secundario (si aplica):',
    regionalCenterClient: '¿Es cliente del Centro Regional?',
    yes: 'Sí',
    no: 'No',
    serviceCoordinator: 'Centro Regional (si aplica) y Nombre del Coordinador de Servicios:',
    authorization: 'Número(s) de Autorización en Archivo (si lo conoce):',
    referralSource: 'Fuente de Referencia (médico, centro regional, escuela, usted mismo(a), etc.):',
  },
  zh: {
    heading: '保險與轉介資料',
    primaryInsurance: '主要保險／付款方（例如：Medi-Cal、CHOC Health Alliance、Blue Shield、Molina）：',
    memberId: '會員／投保人編號：',
    memberIdTip: '提示：會員編號通常印在保險卡正面，常標示為「Member ID」或「Subscriber ID」。',
    policyHolder: '保單持有人姓名：',
    secondaryInsurance: '次要保險（如適用）：',
    regionalCenterClient: '是否為 Regional Center 個案？',
    yes: '是',
    no: '否',
    serviceCoordinator: 'Regional Center（如適用）及服務協調員姓名：',
    authorization: '已備案的授權編號（如已知）：',
    referralSource: '轉介來源（醫師、Regional Center、學校、自行轉介等）：',
  },
};

export function Step2() {
  const { register } = useFormContext();
  const { language } = useLanguage();
  const t = TEXT[language as keyof typeof TEXT] ?? TEXT.en;

  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">{t.heading}</h4>

        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="primaryInsurance">{t.primaryInsurance}</Label>
            <Input id="primaryInsurance" {...register('insurance.primaryPayer')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="memberId">{t.memberId}</Label>
            <Input id="memberId" {...register('insurance.memberId')} />
            <p className="text-xs text-[var(--color-brand-text)]/60 italic mt-1">{t.memberIdTip}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="policyHolderName">{t.policyHolder}</Label>
            <Input id="policyHolderName" {...register('insurance.policyHolderName')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="secondaryInsurance">{t.secondaryInsurance}</Label>
            <Input id="secondaryInsurance" {...register('insurance.secondaryInsurance')} />
          </div>

          <div className="space-y-3">
            <Label>{t.regionalCenterClient}</Label>
            <div className="flex gap-4">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" value="Yes" {...register('insurance.regionalCenterClient')} />
                <span className="text-sm">{t.yes}</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" value="No" {...register('insurance.regionalCenterClient')} />
                <span className="text-sm">{t.no}</span>
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="serviceCoordinatorName">{t.serviceCoordinator}</Label>
            <Input id="serviceCoordinatorName" {...register('insurance.serviceCoordinatorName')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="authorizationNumber">{t.authorization}</Label>
            <Input id="authorizationNumber" {...register('insurance.authorizationNumber')} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="referralSource">{t.referralSource}</Label>
            <Input id="referralSource" {...register('insurance.referralSource')} />
          </div>
        </div>
      </div>
    </div>
  );
}
