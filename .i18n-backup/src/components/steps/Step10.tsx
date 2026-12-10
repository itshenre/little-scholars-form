import { useFormContext } from 'react-hook-form';
import { Input } from '../ui/Input';
import { Label } from '../ui/Label';

const textareaClass = "flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none";

export function Step10() {
  const { register } = useFormContext();

  return (
    <div className="space-y-6">
      {/* Prior Therapy */}
      <div>
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">Prior Therapy & Services</h4>
        <div className="space-y-4">
          <div className="space-y-3">
            <Label>Has your child previously received therapy services?</Label>
            <div className="flex gap-6 mt-2">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" value="yes" {...register('history.priorTherapy')} />
                <span className="text-sm">Yes</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" value="no" {...register('history.priorTherapy')} />
                <span className="text-sm">No</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {[
              { name: 'history.priorABA', label: 'ABA Therapy' },
              { name: 'history.priorSpeech', label: 'Speech Therapy' },
              { name: 'history.priorOT', label: 'Occupational Therapy' },
              { name: 'history.priorPT', label: 'Physical Therapy' },
              { name: 'history.priorMentalHealth', label: 'Mental health / counseling' },
              { name: 'history.priorFloortime', label: 'Floortime / DIR' },
              { name: 'history.priorSocialSkills', label: 'Social skills groups' },
              { name: 'history.priorEarlyIntervention', label: 'Early Intervention (birth–3)' },
            ].map(({ name, label }) => (
              <label key={name} className="flex items-center space-x-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded" {...register(name as any)} />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="priorServicesDetail">Describe prior services (provider, duration, outcomes)</Label>
            <textarea
              id="priorServicesDetail"
              rows={4}
              placeholder="e.g. Speech therapy with ABC clinic from 2021–2023, focused on expressive language. Made good progress with single words..."
              className={textareaClass}
              {...register('history.priorServicesDetail')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="whyEnding">Why did prior services end (if applicable)?</Label>
            <textarea
              id="whyEnding"
              rows={2}
              placeholder="e.g. Goals were met, provider moved, insurance change, COVID..."
              className={textareaClass}
              {...register('history.whyServicesEnded')}
            />
          </div>
        </div>
      </div>

      {/* Family Goals */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">Overall Family Goals</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="longTermGoals">What are your long-term goals for your child?</Label>
            <textarea
              id="longTermGoals"
              rows={4}
              placeholder="Share your vision for your child's future — what skills, independence, and quality of life would you like to see..."
              className={textareaClass}
              {...register('history.longTermGoals')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="shortTermGoals">What do you hope to achieve in the next 6 months?</Label>
            <textarea
              id="shortTermGoals"
              rows={3}
              placeholder="Specific, measurable goals you'd like to work on in the near term..."
              className={textareaClass}
              {...register('history.shortTermGoals')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="familyStrengths">What are your child's biggest strengths?</Label>
            <textarea
              id="familyStrengths"
              rows={3}
              placeholder="e.g. Loves music, great memory, very affectionate, motivated by praise..."
              className={textareaClass}
              {...register('history.childStrengths')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="additionalInfo">Is there anything else you'd like us to know?</Label>
            <textarea
              id="additionalInfo"
              rows={3}
              placeholder="Any additional information that would help us serve your family better..."
              className={textareaClass}
              {...register('history.additionalInfo')}
            />
          </div>
        </div>
      </div>

      {/* Emergency Contact */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">Emergency Contact</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="emergencyContactName">Emergency Contact Name *</Label>
            <Input
              id="emergencyContactName"
              placeholder="Full name"
              {...register('history.emergencyContactName')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="emergencyContactRelationship">Relationship to Child</Label>
            <Input
              id="emergencyContactRelationship"
              placeholder="e.g. Grandmother, Aunt, Family friend"
              {...register('history.emergencyContactRelationship')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="emergencyContactPhone">Emergency Contact Phone *</Label>
            <Input
              id="emergencyContactPhone"
              type="tel"
              placeholder="(555) 000-0000"
              {...register('history.emergencyContactPhone')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
