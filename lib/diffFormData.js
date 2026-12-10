const IGNORED_DIFF_KEYS = new Set([
  'rawForm',
  'inviteToken',
  'isRemoteParent',
  'intakeConductedBy',
  'intakeStaffEmail',
  'intakeStaffRole',
]);

function formatDiffValue(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'boolean') return val ? 'Yes' : 'No';
  if (Array.isArray(val)) return val.map(formatDiffValue).filter(Boolean).join(', ');
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val).trim();
}

/**
 * Computes field-level differences between two flattened formData objects.
 */
export function diffFormData(oldData = {}, newData = {}) {
  const keys = new Set([
    ...Object.keys(oldData || {}),
    ...Object.keys(newData || {}),
  ]);
  const changes = [];

  for (const key of keys) {
    if (IGNORED_DIFF_KEYS.has(key)) continue;
    const oldValue = formatDiffValue(oldData?.[key]);
    const newValue = formatDiffValue(newData?.[key]);
    if (oldValue !== newValue) {
      changes.push({ field: key, oldValue, newValue });
    }
  }

  return changes;
}

/**
 * Extracts top-level quick-lookup contact fields from a form payload.
 */
export function extractContactFields(payload = {}) {
  const childName =
    payload.ChildFirstName || payload.ChildLastName
      ? `${payload.ChildFirstName || ''} ${payload.ChildLastName || ''}`.trim()
      : payload.client
      ? `${payload.client.childFirstName || ''} ${payload.client.childLastName || ''}`.trim()
      : '';

  const parentName =
    payload.ParentGuardianName ||
    payload.SignatoryName ||
    payload.client?.parentGuardianName ||
    payload.consent?.signatoryName ||
    '';

  const parentEmail = payload.EmailAddress || payload.client?.emailAddress || '';
  const parentPhone = payload.PrimaryPhone || payload.client?.primaryPhone || '';

  return { childName, parentName, parentEmail, parentPhone };
}
