import { useFormContext } from 'react-hook-form';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';

export function Step6() {
  const { register } = useFormContext();

  return (
    <div className="space-y-6">
      {/* Diagnoses */}
      <div>
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">Diagnoses & Evaluations</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="diagnoses">Current diagnoses (if any)</Label>
            <textarea
              id="diagnoses"
              rows={3}
              placeholder="e.g. Autism Spectrum Disorder, ADHD, Sensory Processing Disorder, Speech/Language Delay..."
              className="flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none"
              {...register('medical.diagnoses')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="diagnosingPhysician">Diagnosing physician / specialist</Label>
            <Input
              id="diagnosingPhysician"
              placeholder="Name and specialty"
              {...register('medical.diagnosingPhysician')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="evaluations">Previous evaluations / assessments</Label>
            <textarea
              id="evaluations"
              rows={2}
              placeholder="e.g. Psychological evaluation (2023), speech-language evaluation..."
              className="flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none"
              {...register('medical.evaluations')}
            />
          </div>
        </div>
      </div>

      {/* Medications */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">Medications</h4>
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <input type="checkbox" id="onMedication" className="w-4 h-4 rounded" {...register('medical.onMedication')} />
            <Label htmlFor="onMedication">Child is currently taking medication(s)</Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="medications">List all current medications and dosages</Label>
            <textarea
              id="medications"
              rows={3}
              placeholder="Medication name — dosage — frequency (e.g. Adderall XR — 10mg — once daily)"
              className="flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none"
              {...register('medical.medications')}
            />
          </div>
        </div>
      </div>

      {/* Allergies */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">Allergies & Medical Conditions</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="allergies">Known allergies (food, medication, environmental)</Label>
            <Input
              id="allergies"
              placeholder="e.g. Peanuts, penicillin, or 'None known'"
              {...register('medical.allergies')}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="medicalConditions">Other medical conditions or health concerns</Label>
            <textarea
              id="medicalConditions"
              rows={3}
              placeholder="e.g. Epilepsy, asthma, GI issues, feeding difficulties, vision/hearing concerns..."
              className="flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none"
              {...register('medical.conditions')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="primaryCarePhysician">Primary Care Physician</Label>
            <Input
              id="primaryCarePhysician"
              placeholder="Dr. Full Name"
              {...register('medical.primaryCarePhysician')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pcpPhone">PCP Phone Number</Label>
            <Input
              id="pcpPhone"
              type="tel"
              placeholder="(555) 000-0000"
              {...register('medical.pcpPhone')}
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="specialists">Current specialists (name and specialty)</Label>
            <textarea
              id="specialists"
              rows={2}
              placeholder="e.g. Dr. Smith — Neurologist, Dr. Jones — Developmental Pediatrician"
              className="flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none"
              {...register('medical.specialists')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
