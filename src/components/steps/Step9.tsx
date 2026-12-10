import { useFormContext } from 'react-hook-form';
import { Label } from '../ui/Label';

const textareaClass = "flex w-full rounded-md border border-[var(--color-brand-text)]/20 bg-[var(--color-brand-surface)] px-3 py-2 text-sm placeholder:text-[var(--color-brand-text)]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-accent)] focus-visible:ring-offset-2 resize-none";

export function Step9() {
  const { register } = useFormContext();

  return (
    <div className="space-y-6">
      <div className="bg-[var(--color-brand-accent)]/10 p-4 rounded-lg border border-[var(--color-brand-accent)]/20">
        <p className="text-sm text-[var(--color-brand-primary)]">
          <strong>Occupational Therapy (OT)</strong> helps children develop the skills needed for daily activities including fine motor skills, sensory processing, self-care, and handwriting.
        </p>
      </div>

      {/* Areas of Concern */}
      <div>
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">Areas of Concern</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { name: 'ot.fineMotor', label: 'Fine motor skills (writing, cutting, buttons)' },
            { name: 'ot.grossMotor', label: 'Gross motor / coordination' },
            { name: 'ot.sensoryProcessing', label: 'Sensory processing' },
            { name: 'ot.selfCare', label: 'Self-care (dressing, grooming, hygiene)' },
            { name: 'ot.handwriting', label: 'Handwriting / pencil grip' },
            { name: 'ot.visualMotor', label: 'Visual-motor integration' },
            { name: 'ot.attentionRegulation', label: 'Attention & self-regulation' },
            { name: 'ot.playSkills', label: 'Play skills & leisure' },
            { name: 'ot.feedingOT', label: 'Feeding (textures, utensil use)' },
            { name: 'ot.socialParticipation', label: 'Social participation' },
          ].map(({ name, label }) => (
            <label key={name} className="flex items-center space-x-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded" {...register(name as any)} />
              <span className="text-sm">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Sensory Profile */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">Sensory Profile</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sensorySeeking">Sensory seeking behaviors</Label>
            <textarea
              id="sensorySeeking"
              rows={2}
              placeholder="e.g. spins frequently, seeks deep pressure, mouths objects, loves loud music..."
              className={textareaClass}
              {...register('ot.sensorySeeking')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sensoryAvoiding">Sensory avoiding behaviors</Label>
            <textarea
              id="sensoryAvoiding"
              rows={2}
              placeholder="e.g. avoids tags in clothing, dislikes loud noises, refuses certain textures..."
              className={textareaClass}
              {...register('ot.sensoryAvoiding')}
            />
          </div>

          <div className="space-y-3">
            <Label>Sensory sensitivities (check all that apply)</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
              {[
                { name: 'ot.sensoryTouch', label: 'Touch / tactile' },
                { name: 'ot.sensorySound', label: 'Sound / auditory' },
                { name: 'ot.sensoryLight', label: 'Light / visual' },
                { name: 'ot.sensorySmell', label: 'Smell / olfactory' },
                { name: 'ot.sensoryTaste', label: 'Taste / oral' },
                { name: 'ot.sensoryMovement', label: 'Movement / vestibular' },
                { name: 'ot.sensoryBody', label: 'Body awareness / proprioception' },
              ].map(({ name, label }) => (
                <label key={name} className="flex items-center space-x-3 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded" {...register(name as any)} />
                  <span className="text-sm">{label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* OT Goals */}
      <div className="border-t border-[var(--color-brand-text)]/10 pt-6">
        <h4 className="text-lg font-medium text-[var(--color-brand-primary)] mb-4">OT Goals</h4>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="otGoals">What are your goals for occupational therapy?</Label>
            <textarea
              id="otGoals"
              rows={4}
              placeholder="Describe what daily tasks or skills you hope your child will improve..."
              className={textareaClass}
              {...register('ot.goals')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="otDailyLiving">Which daily living tasks are most challenging?</Label>
            <textarea
              id="otDailyLiving"
              rows={3}
              placeholder="e.g. Getting dressed independently, tying shoes, using utensils, tolerating haircuts..."
              className={textareaClass}
              {...register('ot.dailyLivingChallenges')}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
