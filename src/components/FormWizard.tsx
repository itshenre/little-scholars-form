import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Globe, AlertCircle } from 'lucide-react';
import logo from '../assets/logo.png';
import { flattenFormData } from '../lib/flattenFormData';
import { LanguageProvider, useLanguage, type FormLanguage } from '../lib/i18n';
import { AppFooter } from './AppFooter';
import { BugReportModal } from './BugReportModal';

// Steps imports
import { WelcomeStep } from './steps/WelcomeStep';
import { Step1 } from './steps/Step1';
import { Step2 } from './steps/Step2';
import { Step3 } from './steps/Step3';
import { Step4 } from './steps/Step4';
import { Step5 } from './steps/Step5';
import { Step6 } from './steps/Step6';
import { Step7 } from './steps/Step7';
import { StepInterview } from './steps/StepInterview';
import { Step8 } from './steps/Step8';
import { Step9 } from './steps/Step9';
import { Step10 } from './steps/Step10';
import { Step11 } from './steps/Step11';

const LANGUAGE_OPTIONS: { code: FormLanguage; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'zh', label: '中文' },
];

const ALL_STEPS = [
  { id: 0, key: 'welcome', title: 'Welcome', component: WelcomeStep },
  { id: 1, key: 'services', title: 'Services Requested', component: Step1 },
  { id: 2, key: 'insurance', title: 'Insurance & Referral', component: Step2 },
  { id: 3, key: 'school', title: 'School Information', component: Step3 },
  { id: 4, key: 'routines', title: 'Family Routines', component: Step4 },
  { id: 5, key: 'developmental', title: 'Developmental History', component: Step5 },
  { id: 6, key: 'medical', title: 'Medical History', component: Step6 },
  { id: 7, key: 'aba', title: 'Behavior Help (ABA)', component: Step7, requiredService: 'aba' },
  { id: 12, key: 'interview', title: 'Assessment Interview', component: StepInterview, requiredService: 'aba' },
  { id: 8, key: 'speech', title: 'Speech & Language', component: Step8, requiredService: 'speech' },
  { id: 9, key: 'occupational', title: 'Occupational Therapy', component: Step9, requiredService: 'occupational' },
  { id: 10, key: 'goals', title: 'Prior Services & Goals', component: Step10 },
  { id: 11, key: 'consent', title: 'Consent & Signature', component: Step11 },
];

export function FormWizard(props: { 
  onOpenStaff?: () => void;
  currentUser?: { name: string; email: string; role: string } | null;
  onBackToDashboard?: () => void;
  parentInvite?: {
    token: string;
    mode?: 'create' | 'edit';
    preferredLanguage?: FormLanguage;
    submissionId?: string | null;
    parentName?: string;
    parentEmail?: string;
    childName?: string;
    createdByStaffName?: string;
    expiresAt?: string;
  } | null;
  initialSubmission?: {
    _id: string;
    formData: Record<string, any>;
    version?: number;
  } | null;
}) {
  return (
    <LanguageProvider initialLanguage={props.parentInvite?.preferredLanguage || 'en'}>
      <FormWizardInner {...props} />
    </LanguageProvider>
  );
}

function FormWizardInner({ 
  onOpenStaff,
  currentUser,
  onBackToDashboard,
  parentInvite,
  initialSubmission,
}: { 
  onOpenStaff?: () => void;
  currentUser?: { name: string; email: string; role: string } | null;
  onBackToDashboard?: () => void;
  parentInvite?: {
    token: string;
    mode?: 'create' | 'edit';
    preferredLanguage?: FormLanguage;
    submissionId?: string | null;
    parentName?: string;
    parentEmail?: string;
    childName?: string;
    createdByStaffName?: string;
    expiresAt?: string;
  } | null;
  initialSubmission?: {
    _id: string;
    formData: Record<string, any>;
    version?: number;
  } | null;
}) {
  const { language, setLanguage, t } = useLanguage();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(false);
  const [savedSubmissionId, setSavedSubmissionId] = useState<string | null>(initialSubmission?._id || null);
  const [savedVersion, setSavedVersion] = useState<number>(initialSubmission?.version || 1);
  const [isBugModalOpen, setIsBugModalOpen] = useState(false);
  
  const rawInitial = initialSubmission?.formData?.rawForm;
  const methods = useForm<any>({
    mode: 'onTouched',
    defaultValues: rawInitial
      ? rawInitial
      : {
          client: {
            parentGuardianName: parentInvite?.parentName || '',
            emailAddress: parentInvite?.parentEmail || '',
            childFirstName: parentInvite?.childName ? parentInvite.childName.split(' ')[0] : '',
            childLastName: parentInvite?.childName ? parentInvite.childName.split(' ').slice(1).join(' ') : '',
          },
        },
  });
  
  const watchedServices: Record<string, any> = methods.watch('services') || {};

  // Dynamically filter steps based on selected services
  const activeSteps = ALL_STEPS.filter((step) => {
    if (!step.requiredService) return true;
    return Boolean(watchedServices[step.requiredService]);
  });

  // Clamp current step index if activeSteps list changes
  const safeStepIndex = Math.min(currentStepIndex, activeSteps.length - 1);
  const currentStepData = activeSteps[safeStepIndex] || activeSteps[0];
  const totalSteps = activeSteps.length;
  const StepComponent = currentStepData.component;

  const nextStep = async () => {
    const isStepValid = await methods.trigger();
    if (isStepValid && safeStepIndex < totalSteps - 1) {
      setCurrentStepIndex(safeStepIndex + 1);
    }
  };

  const prevStep = () => {
    if (safeStepIndex > 0) {
      setCurrentStepIndex(safeStepIndex - 1);
    }
  };

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    const formData = flattenFormData(data);
    
    try {
      const isRemote = Boolean(parentInvite?.token);
      const actorName = isRemote
        ? `Parent: ${data.client?.parentGuardianName || parentInvite?.parentName || 'Remote Parent'}`
        : currentUser?.name || 'Staff Member';
      const actorEmail = isRemote
        ? (data.client?.emailAddress || parentInvite?.parentEmail || '')
        : currentUser?.email || '';
      const actorRole = isRemote ? 'Parent / Remote' : (currentUser?.role || 'Staff');

      if (savedSubmissionId) {
        const response = await fetch('/api/submissions', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: savedSubmissionId,
            action: 'edit_submission',
            formData: {
              ...formData,
              rawForm: data,
            },
            editedBy: actorName,
            editedByEmail: actorEmail,
            editedByRole: actorRole,
            inviteToken: parentInvite?.token || null,
          }),
        });

        const resData = await response.json().catch(() => null);
        if (!response.ok) {
          throw new Error(resData?.details || resData?.error || 'Failed to update intake form');
        }

        if (resData?.version) {
          setSavedVersion(resData.version);
        }
        setIsSubmittedSuccess(true);
        if (onBackToDashboard && !isRemote) {
          alert(`Submission updated to Version ${resData?.version || savedVersion + 1}!`);
          onBackToDashboard();
        }
        return;
      }

      const response = await fetch('/api/submit-intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          rawForm: data,
          inviteToken: parentInvite?.token || null,
          isRemoteParent: isRemote,
          intakeConductedBy: actorName,
          intakeStaffEmail: actorEmail,
          intakeStaffRole: actorRole,
        }),
      });

      const resData = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(resData?.details || resData?.error || 'Failed to submit intake form');
      }

      if (resData?.id) {
        setSavedSubmissionId(resData.id);
        setSavedVersion(1);
      }
      setIsSubmittedSuccess(true);
      if (onBackToDashboard && !isRemote) {
        alert(`Intake form successfully submitted and attributed to ${currentUser?.name || 'Staff'}!`);
        onBackToDashboard();
      }
    } catch (error: any) {
      console.error("Submission failed:", error);
      alert(error.message || "An error occurred while submitting the form. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmittedSuccess && parentInvite) {
    return (
      <div className="w-full max-w-2xl mx-auto py-16 px-4 text-center">
        <div className="bg-white rounded-2xl p-8 shadow-xl border border-slate-200 space-y-5">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-3xl">
            ✓
          </div>
          <h2 className="text-2xl font-bold text-[#1B2B5E]" style={{ fontFamily: "'Quicksand', sans-serif" }}>
            {savedVersion > 1 ? t.thankYouUpdated(savedVersion) : t.thankYouReceived}
          </h2>
          <p className="text-slate-600 text-sm leading-relaxed max-w-md mx-auto">
            {t.thankYouBody}
          </p>
          {savedSubmissionId && (
            <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
              <div className="text-xs text-indigo-950">
                <strong className="block font-semibold">{t.needUpdateTitle}</strong>
                <span className="text-indigo-700">{t.needUpdateDesc}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsSubmittedSuccess(false);
                  setCurrentStepIndex(0);
                }}
                className="px-4 py-2 bg-[#1B2B5E] hover:bg-[#253975] text-white rounded-lg text-xs font-semibold whitespace-nowrap transition shadow-sm"
              >
                {t.editSubmission}
              </button>
            </div>
          )}
          <div className="pt-4 border-t border-slate-100 text-xs text-slate-500">
            <p>{t.urgentQuestions} <strong>(951) 268-0489</strong>.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto py-8 px-4">
      {/* Remote Parent Welcome Notice */}
      {parentInvite && (
        <div className="mb-6 bg-emerald-50/80 border border-emerald-200 rounded-xl p-4 text-emerald-900 shadow-sm flex items-start space-x-3">
          <span className="text-xl">📋</span>
          <div className="text-xs">
            <strong className="block text-sm font-semibold text-emerald-950 mb-0.5">
              {t.remoteInviteTitle}
            </strong>
            <span className="text-emerald-800">
              {t.remoteInviteWelcome}{parentInvite.parentName ? ` ${parentInvite.parentName}` : ''}! {t.remoteInviteBody}
              {parentInvite.createdByStaffName ? ` (${parentInvite.createdByStaffName})` : ''}.
            </span>
          </div>
        </div>
      )}

      {/* Staff Session Status Banner */}
      {!parentInvite && currentUser && (
        <div className="mb-6 bg-white border border-indigo-200 rounded-xl p-3.5 shadow-sm flex flex-col sm:row items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <div className="text-xs">
              <span className="text-slate-500">Conducting intake as: </span>
              <strong className="text-[#1B2B5E] font-semibold">{currentUser.name}</strong>{' '}
              <span className="text-slate-400 capitalize">({currentUser.role})</span>
            </div>
          </div>
          {onBackToDashboard && (
            <button
              type="button"
              onClick={onBackToDashboard}
              className="text-xs font-medium text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition"
            >
              ← Return to Submissions Dashboard
            </button>
          )}
        </div>
      )}

      <div className="mb-8 text-center">
        <img
          src={logo}
          alt="Little Scholars Services Logo"
          className="mx-auto mb-4"
          style={{ width: 96, height: 96, objectFit: 'contain' }}
        />
        <h1 style={{ fontFamily: "'Quicksand', sans-serif", color: '#1B2B5E', fontWeight: 700, fontSize: '2rem', lineHeight: 1.2 }}>
          Little Scholars Services
        </h1>
        <p style={{ fontFamily: "'Quicksand', sans-serif", color: '#1B2B5E', opacity: 0.65, marginTop: '0.375rem', fontWeight: 500 }}>
          {t.formTitle}
        </p>
        {/* Language Toggle: centered under the title, above any text a parent must read */}
        <div className="mt-4 flex justify-center">
          <div
            role="group"
            aria-label="Language / Idioma / 语言"
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1 pl-3 shadow-sm text-sm font-semibold"
          >
            <Globe className="w-4 h-4 text-[#1B2B5E] mr-1" aria-hidden />
            {LANGUAGE_OPTIONS.map(({ code, label }) => (
              <button
                key={code}
                type="button"
                onClick={() => setLanguage(code)}
                aria-pressed={language === code}
                className={`px-3.5 py-1.5 rounded-full transition ${
                  language === code ? 'bg-[#1B2B5E] text-white' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ETA Disclaimer */}
      <div style={{ background: '#f0f4ff', border: '1px solid #c7d4f5', borderRadius: '0.75rem', padding: '0.875rem 1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
        <span style={{ fontSize: '1.25rem', lineHeight: 1, flexShrink: 0 }}>⏱️</span>
        <p style={{ margin: 0, fontSize: '0.875rem', color: '#1B2B5E', fontFamily: "'Quicksand', sans-serif", fontWeight: 500, lineHeight: 1.5 }}>
          <strong>{t.etaLabel}</strong>{' '}
          {t.etaBody}
        </p>
      </div>

      <div className="mb-8 flex gap-2 overflow-x-auto pb-4 custom-scrollbar">
        {activeSteps.map((s, idx) => (
          <div 
            key={s.key} 
            className={`flex-shrink-0 h-2 w-16 rounded-full transition-all duration-200 ${idx <= safeStepIndex ? 'bg-[var(--color-brand-accent)]' : 'bg-[var(--color-brand-text)]/10'}`}
            title={`${idx + 1}. ${t.steps[s.key as keyof typeof t.steps] || s.title}`}
          />
        ))}
      </div>

      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          <Card className="border-t-4 border-t-[var(--color-brand-accent)]">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-[var(--color-brand-accent)] mb-1">
                    {safeStepIndex === 0 ? t.welcomeBadge : t.stepOf(safeStepIndex, totalSteps - 1)}
                  </p>
                  <CardTitle>{t.steps[currentStepData?.key as keyof typeof t.steps] || currentStepData?.title}</CardTitle>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <StepComponent />
            </CardContent>
            <CardFooter className="flex justify-between border-t border-[var(--color-brand-text)]/10 pt-6">
              <Button 
                type="button" 
                variant="outline" 
                onClick={prevStep}
                disabled={safeStepIndex === 0}
              >
                {t.previous}
              </Button>
              {safeStepIndex < totalSteps - 1 ? (
                <Button type="button" onClick={nextStep}>
                  {safeStepIndex === 0 ? t.getStarted : t.nextStep}
                </Button>
              ) : (
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? t.submitting : t.submitForm}
                </Button>
              )}
            </CardFooter>
          </Card>
        </form>
      </FormProvider>

      <div className="mt-12 text-center text-sm text-[var(--color-brand-text)]/60" style={{ fontFamily: "'Quicksand', sans-serif" }}>
        <p>23361 Madero. Ste. 105 Mission Viejo, CA 92691</p>
        <p>Ph.: (951) 268-0489 | Fax: (714) 849-5851</p>
        <p>info@scholars-services.org</p>

        {onOpenStaff && (
          <div className="mt-2">
            <button
              type="button"
              onClick={onOpenStaff}
              className="text-[11px] text-slate-400 hover:text-slate-600 transition underline underline-offset-2"
            >
              Staff Portal
            </button>
          </div>
        )}

        {/* Bug Report Button */}
        <div className="mt-4 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setIsBugModalOpen(true)}
            className="text-[11px] text-orange-600 hover:text-orange-700 transition underline underline-offset-2 flex items-center gap-1"
          >
            <AlertCircle className="w-3 h-3" />
            Report a Bug
          </button>
        </div>
      </div>

      <AppFooter />

      {/* Bug Report Modal */}
      <BugReportModal
        isOpen={isBugModalOpen}
        onClose={() => setIsBugModalOpen(false)}
        userRole="parent"
      />
    </div>
  );
}
