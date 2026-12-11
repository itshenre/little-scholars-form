import { useState } from 'react';
import { X, Upload, AlertCircle, CheckCircle } from 'lucide-react';

interface ImportSubmissionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete?: () => void;
}

export function ImportSubmissionsModal({ isOpen, onClose, onImportComplete }: ImportSubmissionsModalProps) {
  const [jsonInput, setJsonInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const handleImport = async () => {
    if (!jsonInput.trim()) {
      setMessage({ type: 'error', text: 'Please paste JSON data to import' });
      return;
    }

    setIsLoading(true);
    setMessage(null);

    try {
      const data = JSON.parse(jsonInput);
      const response = await fetch('/api/import-submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage({
          type: 'success',
          text: `✓ Imported ${result.childName} from ${result.parentName}`,
        });
        setJsonInput('');
        setTimeout(() => {
          onClose();
          onImportComplete?.();
        }, 2000);
      } else {
        setMessage({
          type: 'error',
          text: result.error || 'Import failed',
        });
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Invalid JSON format',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        setJsonInput(content);
        setMessage(null);
      } catch {
        setMessage({ type: 'error', text: 'Failed to read file' });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full mx-4">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-xl font-semibold">Import Legacy Submission</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Submission JSON Data
            </label>
            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder={`Paste JSON here, e.g.:
{
  "childName": "Elsa Omoregie",
  "parentName": "Katie Omoregie",
  "parentEmail": "katie.omoregie@yahoo.com",
  "parentPhone": "9492935583",
  "intakeConductedBy": "Parent: Katie Omoregie (Parent / Remote)",
  "submittedAt": "2026-12-06T15:24:51.676Z",
  "formData": { ... }
}`}
              className="w-full h-64 p-3 border border-gray-300 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* File Upload */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">or</span>
            <label className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg cursor-pointer transition">
              <Upload size={16} />
              <span className="text-sm">Upload JSON File</span>
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Messages */}
          {message && (
            <div
              className={`flex items-gap-2 p-3 rounded-lg ${
                message.type === 'success'
                  ? 'bg-green-50 text-green-800 border border-green-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle size={18} className="flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              )}
              <span className="text-sm">{message.text}</span>
            </div>
          )}

          {/* Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-800">
              <strong>Required fields:</strong> childName, parentName, parentEmail, formData
            </p>
            <p className="text-sm text-blue-800 mt-1">
              <strong>Optional:</strong> submittedAt (preserves original date)
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleImport}
            disabled={isLoading || !jsonInput.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
          >
            {isLoading ? 'Importing...' : 'Import Submission'}
          </button>
        </div>
      </div>
    </div>
  );
}
