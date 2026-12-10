import { useFormContext } from 'react-hook-form';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';

export function Step11() {
  const { register, formState: { errors } } = useFormContext();
  const consentErrors = errors.consent as any;

  return (
    <div className="space-y-6">
      {/* Consent Notices */}
      <div className="space-y-4">
        <div className="bg-[var(--color-brand-bg)] border border-[var(--color-brand-text)]/20 rounded-lg p-4 text-sm text-[var(--color-brand-text)]/80 leading-relaxed">
          <h4 className="font-semibold text-[var(--color-brand-primary)] mb-2">Consent to Treat</h4>
          <p>
            I hereby authorize Little Scholars Services to provide evaluation and treatment services to my child. I understand that I may withdraw this consent at any time by notifying the clinic in writing.
          </p>
        </div>

        <div className="bg-[var(--color-brand-bg)] border border-[var(--color-brand-text)]/20 rounded-lg p-4 text-sm text-[var(--color-brand-text)]/80 leading-relaxed">
          <h4 className="font-semibold text-[var(--color-brand-primary)] mb-2">Release of Information</h4>
          <p>
            I authorize Little Scholars Services to exchange information with my child's physicians, school, and other treatment providers as necessary to coordinate care. I understand that my child's records will be kept confidential in accordance with HIPAA regulations.
          </p>
        </div>

        <div className="bg-[var(--color-brand-bg)] border border-[var(--color-brand-text)]/20 rounded-lg p-4 text-sm text-[var(--color-brand-text)]/80 leading-relaxed">
          <h4 className="font-semibold text-[var(--color-brand-primary)] mb-2">Financial Policy</h4>
          <p>
            I understand that I am responsible for all co-pays, deductibles, and any services not covered by insurance. I agree to provide accurate and complete insurance information and to notify Little Scholars of any changes in coverage.
          </p>
        </div>

        <div className="bg-[var(--color-brand-bg)] border border-[var(--color-brand-text)]/20 rounded-lg p-4 text-sm text-[var(--color-brand-text)]/80 leading-relaxed">
          <h4 className="font-semibold text-[var(--color-brand-primary)] mb-2">Cancellation Policy</h4>
          <p>
            I understand that 24-hour advance notice is required for cancellations. Late cancellations or no-shows may be subject to a cancellation fee per the clinic's policy.
          </p>
        </div>
      </div>

      {/* Consent Checkboxes */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6 space-y-4">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-2">Acknowledgements</h4>

        <label className="flex items-start space-x-3 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 rounded mt-0.5 flex-shrink-0"
            {...register('consent.treatmentConsent', { required: 'You must consent to treatment to proceed' })}
          />
          <span className="text-sm">
            I consent to evaluation and treatment services for my child at Little Scholars Services. *
          </span>
        </label>
        {consentErrors?.treatmentConsent && <p className="text-sm text-red-500 ml-7">{consentErrors.treatmentConsent.message as string}</p>}

        <label className="flex items-start space-x-3 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 rounded mt-0.5 flex-shrink-0"
            {...register('consent.releaseConsent', { required: 'You must consent to release of information to proceed' })}
          />
          <span className="text-sm">
            I authorize the release of information to coordinate my child's care as described above. *
          </span>
        </label>
        {consentErrors?.releaseConsent && <p className="text-sm text-red-500 ml-7">{consentErrors.releaseConsent.message as string}</p>}

        <label className="flex items-start space-x-3 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 rounded mt-0.5 flex-shrink-0"
            {...register('consent.financialPolicy', { required: 'You must acknowledge the financial policy to proceed' })}
          />
          <span className="text-sm">
            I have read and agree to the financial policy and cancellation policy. *
          </span>
        </label>
        {consentErrors?.financialPolicy && <p className="text-sm text-red-500 ml-7">{consentErrors.financialPolicy.message as string}</p>}

        <label className="flex items-start space-x-3 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 rounded mt-0.5 flex-shrink-0"
            {...register('consent.hipaaAcknowledgement')}
          />
          <span className="text-sm">
            I acknowledge receipt of the Notice of Privacy Practices (HIPAA).
          </span>
        </label>
      </div>

      {/* Signature */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">Signature</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="signatoryName">Full Legal Name (Parent / Guardian) *</Label>
            <Input
              id="signatoryName"
              placeholder="Type your full name as your legal signature"
              {...register('consent.signatoryName', { required: 'Your full name is required as a signature' })}
            />
            {consentErrors?.signatoryName && <p className="text-sm text-red-500">{consentErrors.signatoryName.message as string}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="signatoryRelationship">Relationship to Child *</Label>
            <select
              id="signatoryRelationship"
              className="flex h-10 w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2"
              {...register('consent.signatoryRelationship', { required: 'Relationship is required' })}
            >
              <option value="">Select relationship</option>
              <option value="mother">Mother</option>
              <option value="father">Father</option>
              <option value="legal_guardian">Legal Guardian</option>
              <option value="other">Other</option>
            </select>
            {consentErrors?.signatoryRelationship && <p className="text-sm text-red-500">{consentErrors.signatoryRelationship.message as string}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="signatureDate">Date *</Label>
            <Input
              id="signatureDate"
              type="date"
              {...register('consent.signatureDate', { required: 'Date is required' })}
            />
            {consentErrors?.signatureDate && <p className="text-sm text-red-500">{consentErrors.signatureDate.message as string}</p>}
          </div>
        </div>
      </div>

      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-4">
        <p className="text-sm text-green-800">
          🎉 <strong>Almost done!</strong> Once you click "Submit Form," your intake information will be securely submitted to Little Scholars Services. Our team will contact you within 1–2 business days to schedule your first appointment.
        </p>
      </div>
    </div>
  );
}
