import { ChevronLeft } from 'lucide-react';
import { APP_VERSION } from '../../lib/version';

interface FeaturesPageProps {
  onBack: () => void;
}

export function FeaturesPage({ onBack }: FeaturesPageProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-[#1B2B5E]">Features</h1>
            <p className="text-xs text-slate-500">Version: v{APP_VERSION}</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Version 1.0.0 */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-[#1B2B5E]">Version 1.0.0</h2>
            <span className="text-xs text-slate-500">Dec 9, 2026</span>
          </div>

          <div className="space-y-4">
            {/* Added */}
            <div>
              <h3 className="font-semibold text-emerald-700 text-sm mb-2">✨ Added</h3>
              <ul className="space-y-1 text-sm text-slate-700 ml-4">
                <li className="list-disc">Staff login with security (httpOnly cookies, session-based)</li>
                <li className="list-disc">Hide archived records option on submissions dashboard</li>
                <li className="list-disc">Two-column grid layout for assessment interview answers</li>
                <li className="list-disc">Spanish and Chinese translations for Steps 3, 4, 5, 8, 10</li>
                <li className="list-disc">Language selector in header with globe icon</li>
                <li className="list-disc">Bug reporting feature with Microsoft Teams notifications</li>
                <li className="list-disc">App version display in footer with date</li>
                <li className="list-disc">Features page for staff to view what's new</li>
                <li className="list-disc">Default dashboard view shows "New" intakes first</li>
              </ul>
            </div>

            {/* Fixed */}
            <div>
              <h3 className="font-semibold text-blue-700 text-sm mb-2">🔧 Fixed</h3>
              <ul className="space-y-1 text-sm text-slate-700 ml-4">
                <li className="list-disc">Rebuilt Submission database model</li>
                <li className="list-disc">Assessment interview layout grid alignment</li>
              </ul>
            </div>

            {/* Security */}
            <div>
              <h3 className="font-semibold text-orange-700 text-sm mb-2">🔒 Security</h3>
              <ul className="space-y-1 text-sm text-slate-700 ml-4">
                <li className="list-disc">Login required for all staff data access</li>
                <li className="list-disc">Staff can only change their own password</li>
                <li className="list-disc">Parent invites require valid token to submit</li>
              </ul>
            </div>

          </div>
        </div>

        {/* Version 0.0.0 */}
        <div className="bg-slate-100 rounded-xl border border-slate-200 p-6 opacity-75">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-slate-700">Version 0.0.0</h2>
            <span className="text-xs text-slate-500">Oct 1, 2026</span>
          </div>

          <div className="space-y-1 text-sm text-slate-700 ml-4">
            <p className="list-disc">• Initial release of Little Scholars Services intake form</p>
            <p className="list-disc">• Multi-step form with service selection (ABA, Speech, Occupational Therapy)</p>
            <p className="list-disc">• Staff dashboard to review and manage intakes</p>
            <p className="list-disc">• Send intake links to parents via email (7-day secure links)</p>
            <p className="list-disc">• Multi-language support (English, Spanish, Chinese)</p>
            <p className="list-disc">• Submission versioning and change tracking</p>
            <p className="list-disc">• Internal notes for staff collaboration</p>
            <p className="list-disc">• Mobile-friendly design</p>
          </div>
        </div>
      </div>
    </div>
  );
}
