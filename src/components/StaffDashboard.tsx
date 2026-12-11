import { useState, useEffect, useMemo } from 'react';
import logo from '../assets/logo.png';
import {
  Search,
  Lock,
  Download,
  RefreshCw,
  Printer,
  Eye,
  User as UserIcon,
  FileText,
  X,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Users,
  Plus,
  Trash2,
  Clock,
  MessageSquare,
  Send,
  Shield,
  KeyRound,
  Link2,
  Copy,
  Check,
  Settings,
  ChevronDown,
  Mail,
  Pencil,
  History,
  Upload
} from 'lucide-react';
import { AbaInterviewView } from './AbaInterviewView';
import { signOut } from '../lib/session';
import { AvailabilityView } from './AvailabilityView';
import { AppFooter } from './AppFooter';
import { BugReportModal } from './BugReportModal';
import { FeaturesPage } from './pages/FeaturesPage';
import { ImportSubmissionsModal } from './ImportSubmissionsModal';

export interface StaffUser {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: 'admin' | 'clinician' | 'staff';
  mustChangePassword?: boolean;
  createdAt?: string;
}

interface ActivityLogItem {
  _id?: string;
  action: string;
  performedBy: string;
  performedByEmail?: string;
  timestamp: string;
  details?: string;
}

interface InternalNoteItem {
  _id?: string;
  author: string;
  authorEmail?: string;
  text: string;
  createdAt: string;
}

interface SubmissionChangeItem {
  field: string;
  oldValue: string;
  newValue: string;
}

interface SubmissionVersionItem {
  version: number;
  editedAt: string;
  editedBy: string;
  editedByRole?: string;
  changes: SubmissionChangeItem[];
}

interface SubmissionItem {
  _id: string;
  childName?: string;
  parentName?: string;
  parentEmail?: string;
  parentPhone?: string;
  intakeConductedBy?: string;
  intakeStaffEmail?: string;
  intakeStaffRole?: string;
  status: string;
  createdAt: string;
  version?: number;
  lastEditedAt?: string;
  lastEditedBy?: string;
  versions?: SubmissionVersionItem[];
  formData: Record<string, any>;
  rawForm?: Record<string, any>;
  activityLog?: ActivityLogItem[];
  internalNotes?: InternalNoteItem[];
}

type ModalTab = 'all' | 'overview' | 'demographics' | 'insurance' | 'clinical' | 'consent' | 'activity';

interface StaffDashboardProps {
  onReturnToForm: () => void;
  onEditSubmission?: (submission: SubmissionItem) => void;
  currentUser?: StaffUser | null;
  onUserLogin?: (user: StaffUser) => void;
  onUserLogout?: () => void;
}

export function StaffDashboard({
  onReturnToForm,
  onEditSubmission,
  currentUser: controlledUser,
  onUserLogin,
  onUserLogout,
}: StaffDashboardProps) {
  // Current logged in user session (controlled or internal)
  const [internalUser, setInternalUser] = useState<StaffUser | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('ls_staff_user');
      if (saved) {
        try { return JSON.parse(saved); } catch { return null; }
      }
    }
    return null;
  });

  const currentUser = controlledUser !== undefined ? controlledUser : internalUser;

  // Login form state
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // Submissions data
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [isLoading, setIsLoading] = useState(() => {
    return typeof window !== 'undefined' ? Boolean(sessionStorage.getItem('ls_staff_user')) : false;
  });
  const [fetchError, setFetchError] = useState('');

  // Filtering & Modal view
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  // Archived records are kept (never deleted) but hidden from "All" unless
  // staff opt in. The choice is remembered on this browser.
  const [showArchived, setShowArchived] = useState(() =>
    typeof window !== 'undefined' && localStorage.getItem('ls_show_archived') === '1'
  );
  const toggleShowArchived = () => {
    setShowArchived((prev) => {
      localStorage.setItem('ls_show_archived', prev ? '0' : '1');
      return !prev;
    });
  };
  const [selectedSubmission, setSelectedSubmission] = useState<SubmissionItem | null>(null);
  const [activeModalTab, setActiveModalTab] = useState<ModalTab>('all');
  const [isBugModalOpen, setIsBugModalOpen] = useState(false);
  const [showFeaturesPage, setShowFeaturesPage] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Internal Notes input state
  const [newNoteText, setNewNoteText] = useState('');
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);

  // Manage Staff Modal (Admin only)
  const [isManageStaffOpen, setIsManageStaffOpen] = useState(false);
  const [staffUsers, setStaffUsers] = useState<StaffUser[]>([]);
  const [isLoadingStaff, setIsLoadingStaff] = useState(false);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffEmail, setNewStaffEmail] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [newStaffRole, setNewStaffRole] = useState<'staff' | 'clinician' | 'admin'>('clinician');
  const [staffActionMsg, setStaffActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Change Password Modal (First login or self-service anytime)
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);
  const [passwordChangeError, setPasswordChangeError] = useState('');
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState('');

  // Settings & Actions Menu Dropdown
  const [isSettingsMenuOpen, setIsSettingsMenuOpen] = useState(false);
  const [isNewIntakeMenuOpen, setIsNewIntakeMenuOpen] = useState(false);

  // 7-day Parent Invite Modal
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [parentInvites, setParentInvites] = useState<any[]>([]);
  const [isLoadingInvites, setIsLoadingInvites] = useState(false);
  const [inviteParentName, setInviteParentName] = useState('');
  const [inviteParentEmail, setInviteParentEmail] = useState('');
  const [inviteChildName, setInviteChildName] = useState('');
  const [inviteNotes, setInviteNotes] = useState('');
  const [inviteLanguage, setInviteLanguage] = useState<'en' | 'es' | 'zh'>('en');
  const [isGeneratingInvite, setIsGeneratingInvite] = useState(false);
  const [newlyCreatedLink, setNewlyCreatedLink] = useState('');
  const [newlyCreatedInvite, setNewlyCreatedInvite] = useState<{
    link: string;
    parentName: string;
    parentEmail: string;
    childName: string;
    preferredLanguage?: 'en' | 'es' | 'zh';
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [inviteError, setInviteError] = useState('');

  const buildInviteMessage = (info: {
    link: string;
    parentName?: string;
    childName?: string;
    preferredLanguage?: 'en' | 'es' | 'zh';
  }) => {
    if (info.preferredLanguage === 'zh') {
      const greeting = info.parentName ? `${info.parentName} 您好，` : '您好，';
      const childPart = info.childName ? `（孩子：${info.childName}）` : '';
      return `${greeting}\n\n請使用以下安全連結，填寫 Little Scholars Services 的新客戶登記表${childPart}：\n\n${info.link}\n\n此連結有效期限為 7 天，且僅能提交一次。如有任何問題，請致電 (951) 268-0489 或來信 info@scholars-services.org。\n\n謝謝，\nLittle Scholars Services`;
    }
    if (info.preferredLanguage === 'es') {
      const greeting = info.parentName ? `Hola ${info.parentName},` : 'Hola,';
      const childPart = info.childName ? ` para ${info.childName}` : '';
      return `${greeting}\n\nPor favor complete su Formulario de Admisión de Little Scholars Services${childPart} usando el siguiente enlace seguro:\n\n${info.link}\n\nEste enlace es válido por 7 días y puede enviarse una sola vez. Si tiene alguna pregunta, llámenos al (951) 268-0489 o escriba a info@scholars-services.org.\n\nGracias,\nLittle Scholars Services`;
    }
    const greeting = info.parentName ? `Hi ${info.parentName},` : 'Hello,';
    const childPart = info.childName ? ` for ${info.childName}` : '';
    return `${greeting}\n\nPlease complete your Little Scholars Services Client Intake Form${childPart} using the secure link below:\n\n${info.link}\n\nThis link is valid for 7 days and can be submitted once. If you have any questions, please call us at (951) 268-0489 or reply to info@scholars-services.org.\n\nThank you,\nLittle Scholars Services`;
  };

  const buildMailtoHref = (info: {
    link: string;
    parentName?: string;
    parentEmail?: string;
    childName?: string;
    preferredLanguage?: 'en' | 'es' | 'zh';
  }) => {
    const to = info.parentEmail ? encodeURIComponent(info.parentEmail) : '';
    const subject = encodeURIComponent(
      info.preferredLanguage === 'zh'
        ? info.childName
          ? `Little Scholars Services — ${info.childName} 的登記表`
          : 'Little Scholars Services — 新客戶登記表'
        : info.preferredLanguage === 'es'
        ? info.childName
          ? `Little Scholars Services — Formulario de Admisión para ${info.childName}`
          : 'Little Scholars Services — Formulario de Admisión'
        : info.childName
        ? `Little Scholars Services — Intake Form for ${info.childName}`
        : 'Little Scholars Services — Client Intake Form'
    );
    const body = encodeURIComponent(buildInviteMessage(info));
    return `mailto:${to}?subject=${subject}&body=${body}`;
  };

  const openInviteModal = () => {
    fetchInvites();
    setNewlyCreatedLink('');
    setNewlyCreatedInvite(null);
    setCopiedLink(false);
    setCopiedMessage(false);
    setInviteError('');
    setIsInviteModalOpen(true);
  };

  const handleSendEditInvite = async (sub: SubmissionItem) => {
    setIsGeneratingInvite(true);
    setInviteError('');
    setNewlyCreatedLink('');
    setNewlyCreatedInvite(null);
    setCopiedLink(false);
    setCopiedMessage(false);
    setSelectedSubmission(null);
    setIsInviteModalOpen(true);
    fetchInvites();

    try {
      const res = await fetch('/api/parent-invites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'edit',
          submissionId: sub._id,
          parentName: sub.parentName || '',
          parentEmail: sub.parentEmail || '',
          childName: sub.childName || '',
          notes: `Edit link for submission ${sub._id} (v${sub.version || 1})`,
          staffName: currentUser?.name || 'Staff Member',
          staffEmail: currentUser?.email || '',
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.details
          ? `${data.error || 'Failed to generate edit link.'} (${data.details})`
          : data?.error || `Server returned ${res.status} while generating edit link.`;
        throw new Error(msg);
      }

      const link = `${window.location.origin}/?invite=${data.token}`;
      setNewlyCreatedLink(link);
      setNewlyCreatedInvite({
        link,
        parentName: sub.parentName || '',
        parentEmail: sub.parentEmail || '',
        childName: sub.childName || '',
      });
      fetchInvites();
    } catch (err: any) {
      setInviteError(err.message || 'Error creating edit invitation link.');
    } finally {
      setIsGeneratingInvite(false);
    }
  };

  const fetchInvites = async () => {
    setIsLoadingInvites(true);
    try {
      const res = await fetch('/api/parent-invites');
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.details
          ? `${data.error || 'Failed to load invites.'} (${data.details})`
          : data?.error || `Server error (${res.status}) loading invitation links.`;
        setInviteError(msg);
        return;
      }
      if (data?.invites) {
        setParentInvites(data.invites);
      }
    } catch (e: any) {
      console.error('Error fetching parent invites:', e);
      setInviteError(e?.message || 'Unable to reach server while loading invitation links.');
    } finally {
      setIsLoadingInvites(false);
    }
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGeneratingInvite(true);
    setInviteError('');
    setNewlyCreatedLink('');
    setNewlyCreatedInvite(null);
    setCopiedLink(false);
    setCopiedMessage(false);

    const submittedParentName = inviteParentName.trim();
    const submittedParentEmail = inviteParentEmail.trim();
    const submittedChildName = inviteChildName.trim();

    try {
      const res = await fetch('/api/parent-invites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parentName: submittedParentName,
          parentEmail: submittedParentEmail,
          childName: submittedChildName,
          notes: inviteNotes,
          preferredLanguage: inviteLanguage,
          staffName: currentUser?.name || 'Staff Member',
          staffEmail: currentUser?.email || '',
        }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const msg = data?.details
          ? `${data.error || 'Failed to generate invitation link.'} (${data.details})`
          : data?.error || `Server returned ${res.status} while generating invitation link.`;
        throw new Error(msg);
      }

      const link = `${window.location.origin}/?invite=${data.token}`;
      setNewlyCreatedLink(link);
      setNewlyCreatedInvite({
        link,
        parentName: submittedParentName,
        parentEmail: submittedParentEmail,
        childName: submittedChildName,
        preferredLanguage: inviteLanguage,
      });
      setInviteParentName('');
      setInviteParentEmail('');
      setInviteChildName('');
      setInviteNotes('');
      fetchInvites();
    } catch (err: any) {
      setInviteError(err.message || 'Error creating invitation link.');
    } finally {
      setIsGeneratingInvite(false);
    }
  };

  const handleRevokeInvite = async (id: string) => {
    if (!confirm('Are you sure you want to deactivate this invitation link immediately?')) return;
    try {
      const res = await fetch('/api/parent-invites', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action: 'revoke' }),
      });
      if (res.ok) {
        fetchInvites();
      }
    } catch (e) {
      console.error('Error revoking invite:', e);
    }
  };

  const fetchSubmissions = async () => {
    setIsLoading(true);
    setFetchError('');

    try {
      const res = await fetch('/api/submissions');
      if (!res.ok) {
        const errJson = await res.json().catch(() => null);
        throw new Error(errJson?.details || errJson?.error || 'Failed to fetch submissions');
      }

      const data = await res.json();
      setSubmissions(data.submissions || []);
    } catch (err: any) {
      setFetchError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    if (currentUser) {
      let isMounted = true;
      fetch('/api/submissions')
        .then(async (res) => {
          const data = await res.json().catch(() => null);
          if (!res.ok) {
            throw new Error(data?.details || data?.error || `Server error (${res.status}) loading submissions`);
          }
          return data;
        })
        .then(data => {
          if (isMounted && data?.submissions) {
            setSubmissions(data.submissions);
          }
        })
        .catch(err => {
          if (isMounted) setFetchError(err.message);
        })
        .finally(() => {
          if (isMounted) setIsLoading(false);
        });

      return () => {
        isMounted = false;
      };
    }
  }, [currentUser]);

  // Close header dropdowns or invite modal on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsNewIntakeMenuOpen(false);
        setIsSettingsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput.trim()) {
      setAuthError('Please enter both email and password.');
      return;
    }

    setIsVerifying(true);
    setAuthError('');

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput.trim(), password: passwordInput }),
      });

      const contentType = res.headers.get('content-type') || '';
      let data: any = null;
      if (contentType.includes('application/json')) {
        data = await res.json().catch(() => null);
      }

      if (!res.ok) {
        throw new Error(data?.error || `Server returned ${res.status} error. Make sure the API server is running on port 3001.`);
      }

      if (!data?.user) {
        throw new Error('Invalid response from server. Please verify backend server status.');
      }

      const loggedUser = data.user;
      if (onUserLogin) {
        onUserLogin(loggedUser);
      } else {
        setInternalUser(loggedUser);
      }
      sessionStorage.setItem('ls_staff_user', JSON.stringify(loggedUser));
      setEmailInput('');
      setPasswordInput('');
    } catch (err: any) {
      setAuthError(err.message || 'Invalid email or password.');
    } finally {
      setIsVerifying(false);
    }
  };

  // Password Change Submission
  const handlePasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordChangeError('');
    setPasswordChangeSuccess('');

    if (!newPasswordInput || newPasswordInput.length < 6) {
      setPasswordChangeError('New password must be at least 6 characters long.');
      return;
    }

    if (newPasswordInput !== confirmPasswordInput) {
      setPasswordChangeError('Passwords do not match. Please verify.');
      return;
    }

    if (!currentUser) return;

    setIsSubmittingPassword(true);

    try {
      const res = await fetch('/api/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser._id || currentUser.id,
          email: currentUser.email,
          currentPassword: currentPasswordInput,
          newPassword: newPasswordInput,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update password.');
      }

      // Update session state
      const updatedUser = { ...currentUser, mustChangePassword: false };
      if (onUserLogin) {
        onUserLogin(updatedUser);
      } else {
        setInternalUser(updatedUser);
      }
      sessionStorage.setItem('ls_staff_user', JSON.stringify(updatedUser));

      setPasswordChangeSuccess('Your password has been successfully updated!');
      setCurrentPasswordInput('');
      setNewPasswordInput('');
      setConfirmPasswordInput('');

      setTimeout(() => {
        setIsChangePasswordOpen(false);
        setPasswordChangeSuccess('');
      }, 1500);
    } catch (err: any) {
      setPasswordChangeError(err.message || 'An error occurred while changing password.');
    } finally {
      setIsSubmittingPassword(false);
    }
  };

  const handleLogout = () => {
    void signOut();
    sessionStorage.removeItem('ls_staff_user');
    if (onUserLogout) {
      onUserLogout();
    } else {
      setInternalUser(null);
    }
    setSubmissions([]);
    setSelectedSubmission(null);
  };

  // Update Status with Audit Log
  const updateStatus = async (id: string, newStatus: string) => {
    if (!currentUser) return;

    try {
      const res = await fetch('/api/submissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id, 
          status: newStatus,
          staffName: currentUser.name,
          staffEmail: currentUser.email,
        }),
      });

      if (!res.ok) throw new Error('Failed to update status');

      const data = await res.json();
      const updatedSubmission = data.submission;

      setSubmissions(prev => 
        prev.map(sub => sub._id === id ? { ...sub, status: newStatus, activityLog: updatedSubmission?.activityLog || sub.activityLog } : sub)
      );

      if (selectedSubmission && selectedSubmission._id === id) {
        setSelectedSubmission(prev => prev ? { 
          ...prev, 
          status: newStatus,
          activityLog: updatedSubmission?.activityLog || prev.activityLog
        } : null);
      }
    } catch {
      alert('Error updating status. Please try again.');
    }
  };

  // Add Internal Staff Note
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim() || !selectedSubmission || !currentUser) return;

    setIsSubmittingNote(true);

    try {
      const res = await fetch('/api/submissions', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedSubmission._id,
          action: 'add_note',
          note: newNoteText.trim(),
          staffName: currentUser.name,
          staffEmail: currentUser.email,
        }),
      });

      if (!res.ok) throw new Error('Failed to save note');

      const data = await res.json();
      const updated = data.submission;

      // Update in state
      setSelectedSubmission(updated);
      setSubmissions(prev => prev.map(s => s._id === updated._id ? updated : s));
      setNewNoteText('');
    } catch {
      alert('Could not save internal note.');
    } finally {
      setIsSubmittingNote(false);
    }
  };

  // Manage Staff: Fetch staff list
  const fetchStaffUsers = async () => {
    setIsLoadingStaff(true);
    try {
      const res = await fetch('/api/staff-users');
      const data = await res.json();
      if (res.ok) {
        setStaffUsers(data.users || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingStaff(false);
    }
  };

  // Manage Staff: Create staff account
  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffActionMsg(null);

    if (!newStaffName || !newStaffEmail || !newStaffPassword) {
      setStaffActionMsg({ type: 'error', text: 'All fields are required.' });
      return;
    }

    try {
      const res = await fetch('/api/staff-users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newStaffName.trim(),
          email: newStaffEmail.trim(),
          password: newStaffPassword,
          role: newStaffRole,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create staff account.');

      setStaffActionMsg({ type: 'success', text: `Staff account created for ${newStaffName}!` });
      setNewStaffName('');
      setNewStaffEmail('');
      setNewStaffPassword('');
      fetchStaffUsers();
    } catch (err: any) {
      setStaffActionMsg({ type: 'error', text: err.message });
    }
  };

  // Manage Staff: Delete staff account
  const handleDeleteStaff = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove the staff account for "${name}"?`)) return;

    try {
      const res = await fetch(`/api/staff-users?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setStaffUsers(prev => prev.filter(u => (u._id || u.id) !== id));
      }
    } catch {
      alert('Failed to delete staff account.');
    }
  };

  // Filtered Submissions
  const filteredSubmissions = useMemo(() => {
    return submissions.filter(item => {
      const matchesStatus = statusFilter === 'all'
        ? showArchived || item.status !== 'archived'
        : item.status === statusFilter;
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesStatus;

      const child = (item.childName || '').toLowerCase();
      const parent = (item.parentName || '').toLowerCase();
      const email = (item.parentEmail || '').toLowerCase();
      const phone = (item.parentPhone || '').toLowerCase();

      return matchesStatus && (child.includes(q) || parent.includes(q) || email.includes(q) || phone.includes(q));
    });
  }, [submissions, statusFilter, searchQuery, showArchived]);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: submissions.length,
      new: submissions.filter(s => s.status === 'new').length,
      inReview: submissions.filter(s => s.status === 'in_review').length,
      contacted: submissions.filter(s => s.status === 'contacted').length,
      completed: submissions.filter(s => s.status === 'completed').length,
      archived: submissions.filter(s => s.status === 'archived').length,
    };
  }, [submissions]);

  // CSV Export
  const exportToCSV = () => {
    if (submissions.length === 0) {
      alert('No submissions to export');
      return;
    }

    const headers = ['Submission ID', 'Submitted Date', 'Status', 'Child Name', 'Parent Name', 'Email', 'Phone'];
    const rows = submissions.map(sub => [
      `"${sub._id}"`,
      `"${new Date(sub.createdAt).toLocaleDateString()}"`,
      `"${sub.status}"`,
      `"${sub.childName || ''}"`,
      `"${sub.parentName || ''}"`,
      `"${sub.parentEmail || ''}"`,
      `"${sub.parentPhone || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Little_Scholars_Intakes_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // JSON Export
  const exportToJSON = () => {
    if (submissions.length === 0) {
      alert('No submissions to export');
      return;
    }

    const jsonData = submissions.map(sub => ({
      id: sub._id,
      submittedAt: sub.createdAt,
      status: sub.status,
      childName: sub.childName || '',
      parentName: sub.parentName || '',
      parentEmail: sub.parentEmail || '',
      parentPhone: sub.parentPhone || '',
      intakeConductedBy: sub.intakeConductedBy || '',
      formData: sub.formData || {},
    }));

    const jsonContent = JSON.stringify(jsonData, null, 2);
    const link = document.createElement('a');
    link.setAttribute('href', `data:text/json;charset=utf-8,${encodeURIComponent(jsonContent)}`);
    link.setAttribute('download', `Little_Scholars_Intakes_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // 1. Staff Login Screen (Email + Password)
  // ─────────────────────────────────────────────────────────────────────────────
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-slate-200">
          <div className="text-center mb-8">
            <img src={logo} alt="Little Scholars Logo" className="h-16 w-16 mx-auto mb-3 object-contain" />
            <h2 className="text-2xl font-bold text-[#1B2B5E]" style={{ fontFamily: "'Quicksand', sans-serif" }}>
              Staff Intake Portal
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Authorized clinical & administrative staff login
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Staff Email / Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. name@scholars-services.org"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30 text-sm"
                  autoFocus
                />
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password..."
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30 text-sm"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-600 transition"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {authError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isVerifying}
              className="w-full py-2.5 bg-[#1B2B5E] hover:bg-[#253975] text-white font-medium rounded-xl text-sm transition-colors shadow-md disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {isVerifying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Sign In to Staff Portal</span>
              )}
            </button>
          </form>

          <p className="text-xs text-slate-500 mt-4 pt-3 border-t border-slate-100 text-center">
            Please sign in with your staff account to start a new client intake or review submissions.
          </p>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // 2. Main Staff Dashboard View
  // ─────────────────────────────────────────────────────────────────────────────
  if (showFeaturesPage) {
    return <FeaturesPage onBack={() => setShowFeaturesPage(false)} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img src={logo} alt="Little Scholars" className="h-9 w-9 object-contain" />
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-[#1B2B5E] text-base" style={{ fontFamily: "'Quicksand', sans-serif" }}>
                  Little Scholars
                </span>
                <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Staff Portal
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">Client Intake Submissions & Clinical Review</p>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Logged in User Badge */}
            <div className="hidden md:flex items-center space-x-2 px-3 py-1 bg-slate-100 rounded-lg text-xs">
              <Shield className="w-3.5 h-3.5 text-[#1B2B5E]" />
              <span className="font-semibold text-slate-800">{currentUser.name}</span>
              <span className="text-slate-400 capitalize">({currentUser.role})</span>
            </div>

            {/* Primary Action 1: Parent Invite Link */}
            <button
              type="button"
              onClick={openInviteModal}
              className="inline-flex items-center px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-xs font-semibold shadow-sm transition"
              title="Generate and send a 7-day remote intake invitation link for parents"
            >
              <Link2 className="w-3.5 h-3.5 sm:mr-1.5 text-indigo-600" />
              <span className="hidden sm:inline">Parent Invite Link</span>
              <span className="sm:hidden">Invite</span>
            </button>

            {/* Primary Action 2: New Intake Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={isNewIntakeMenuOpen}
                onClick={() => {
                  setIsSettingsMenuOpen(false);
                  setIsNewIntakeMenuOpen((prev) => !prev);
                }}
                className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[#1B2B5E] hover:bg-[#253975] text-white text-xs font-semibold shadow-sm transition space-x-1"
                title="Start a new intake or send an intake link to a parent"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Intake</span>
                <ChevronDown className="w-3.5 h-3.5 text-blue-200" />
              </button>

              {isNewIntakeMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setIsNewIntakeMenuOpen(false)}
                  />
                  <div
                    role="menu"
                    aria-label="New intake options"
                    className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-30 text-xs"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsNewIntakeMenuOpen(false);
                        onReturnToForm();
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 text-slate-800 flex items-start space-x-2.5 transition"
                    >
                      <FileText className="w-4 h-4 text-[#1B2B5E] mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-semibold text-slate-900">Start Intake Form Now</p>
                        <p className="text-[11px] text-slate-500">Fill out the intake in-person or over the phone</p>
                      </div>
                    </button>

                    <div className="border-t border-slate-100 my-1" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsNewIntakeMenuOpen(false);
                        openInviteModal();
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-indigo-50/70 text-slate-800 flex items-start space-x-2.5 transition"
                    >
                      <Send className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-semibold text-indigo-950">Send Intake Link to Parent</p>
                        <p className="text-[11px] text-slate-500">Create a 7-day secure link to email or text</p>
                      </div>
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Quick Refresh */}
            <button
              onClick={fetchSubmissions}
              disabled={isLoading}
              className="inline-flex items-center p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition"
              title="Refresh submissions"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>

            {/* Settings & Admin Menu Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsSettingsMenuOpen(!isSettingsMenuOpen)}
                className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition space-x-1"
                title="Settings & Tools"
              >
                <Settings className="w-3.5 h-3.5 text-slate-600" />
                <span className="hidden md:inline">Settings</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isSettingsMenuOpen && (
                <>
                  {/* Backdrop to close */}
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setIsSettingsMenuOpen(false)}
                  />

                  {/* Dropdown Card */}
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-30 text-xs animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3.5 py-2 border-b border-slate-100 mb-1">
                      <p className="font-semibold text-slate-800">{currentUser.name}</p>
                      <p className="text-[11px] text-slate-500 capitalize">{currentUser.role} Account</p>
                    </div>

                    {/* Manage Team (Admins only) */}
                    {currentUser.role === 'admin' && (
                      <button
                        onClick={() => {
                          setIsSettingsMenuOpen(false);
                          fetchStaffUsers();
                          setIsManageStaffOpen(true);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-slate-50 text-slate-700 flex items-center space-x-2 transition"
                      >
                        <Users className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Manage Team & Accounts</span>
                      </button>
                    )}

                    {/* Features */}
                    <button
                      onClick={() => {
                        setIsSettingsMenuOpen(false);
                        setShowFeaturesPage(true);
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-slate-50 text-slate-700 flex items-center space-x-2 transition"
                    >
                      <FileText className="w-3.5 h-3.5 text-blue-600" />
                      <span>Features</span>
                    </button>

                    {/* Import Legacy Submissions (Admins only) */}
                    {currentUser.role === 'admin' && (
                      <button
                        onClick={() => {
                          setIsSettingsMenuOpen(false);
                          setIsImportModalOpen(true);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-slate-50 text-slate-700 flex items-center space-x-2 transition"
                      >
                        <Upload className="w-3.5 h-3.5 text-purple-600" />
                        <span>Import Submissions</span>
                      </button>
                    )}

                    {/* Export Submissions to CSV */}
                    <button
                      onClick={() => {
                        setIsSettingsMenuOpen(false);
                        exportToCSV();
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-slate-50 text-slate-700 flex items-center space-x-2 transition"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Export Submissions (CSV)</span>
                    </button>

                    {/* Export Submissions to JSON */}
                    <button
                      onClick={() => {
                        setIsSettingsMenuOpen(false);
                        exportToJSON();
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-slate-50 text-slate-700 flex items-center space-x-2 transition"
                    >
                      <Download className="w-3.5 h-3.5 text-blue-600" />
                      <span>Export Submissions (JSON)</span>
                    </button>

                    {/* Change Password */}
                    {currentUser.id !== 'super-admin' && (
                      <button
                        onClick={() => {
                          setIsSettingsMenuOpen(false);
                          setPasswordChangeError('');
                          setPasswordChangeSuccess('');
                          setIsChangePasswordOpen(true);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-slate-50 text-slate-700 flex items-center space-x-2 transition"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                        <span>Change My Password</span>
                      </button>
                    )}

                    <div className="border-t border-slate-100 my-1" />

                    {/* Sign Out */}
                    <button
                      onClick={() => {
                        setIsSettingsMenuOpen(false);
                        handleLogout();
                      }}
                      className="w-full text-left px-3.5 py-2 hover:bg-red-50 text-red-600 flex items-center space-x-2 transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 no-print">
        {/* First Login Change Password Reminder Banner */}
        {currentUser.mustChangePassword && (
          <div className="p-4 bg-amber-50 border border-amber-300 rounded-xl flex items-center justify-between shadow-sm">
            <div className="flex items-center space-x-3">
              <KeyRound className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <div>
                <p className="text-xs font-bold text-amber-900">Initial Setup: Please Change Your Temporary Password</p>
                <p className="text-xs text-amber-700">For security, you must update your temporary password to a personal password.</p>
              </div>
            </div>
            <button
              onClick={() => {
                setPasswordChangeError('');
                setPasswordChangeSuccess('');
                setIsChangePasswordOpen(true);
              }}
              className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shadow-sm transition"
            >
              Update Password Now
            </button>
          </div>
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 sm:gap-4">
          <div 
            onClick={() => setStatusFilter('all')}
            className={`cursor-pointer p-4 rounded-xl border transition ${statusFilter === 'all' ? 'bg-[#1B2B5E] text-white border-[#1B2B5E] shadow-md' : 'bg-white border-slate-200 hover:border-slate-300'}`}
          >
            <p className={`text-xs font-medium ${statusFilter === 'all' ? 'text-slate-200' : 'text-slate-500'}`}>
              {showArchived ? 'Total Intakes' : 'Active Intakes'}
            </p>
            <p className="text-2xl font-bold mt-1">{showArchived ? stats.total : stats.total - stats.archived}</p>
          </div>

          <div 
            onClick={() => setStatusFilter('new')}
            className={`cursor-pointer p-4 rounded-xl border transition ${statusFilter === 'new' ? 'bg-amber-500 text-white border-amber-500 shadow-md' : 'bg-white border-slate-200 hover:border-slate-300'}`}
          >
            <p className={`text-xs font-medium ${statusFilter === 'new' ? 'text-amber-100' : 'text-amber-600'}`}>New / Unreviewed</p>
            <p className="text-2xl font-bold mt-1">{stats.new}</p>
          </div>

          <div 
            onClick={() => setStatusFilter('in_review')}
            className={`cursor-pointer p-4 rounded-xl border transition ${statusFilter === 'in_review' ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-white border-slate-200 hover:border-slate-300'}`}
          >
            <p className={`text-xs font-medium ${statusFilter === 'in_review' ? 'text-blue-100' : 'text-blue-600'}`}>In Review</p>
            <p className="text-2xl font-bold mt-1">{stats.inReview}</p>
          </div>

          <div 
            onClick={() => setStatusFilter('contacted')}
            className={`cursor-pointer p-4 rounded-xl border transition ${statusFilter === 'contacted' ? 'bg-purple-600 text-white border-purple-600 shadow-md' : 'bg-white border-slate-200 hover:border-slate-300'}`}
          >
            <p className={`text-xs font-medium ${statusFilter === 'contacted' ? 'text-purple-100' : 'text-purple-600'}`}>Contacted</p>
            <p className="text-2xl font-bold mt-1">{stats.contacted}</p>
          </div>

          <div 
            onClick={() => setStatusFilter('completed')}
            className={`cursor-pointer p-4 rounded-xl border transition ${statusFilter === 'completed' ? 'bg-emerald-600 text-white border-emerald-600 shadow-md' : 'bg-white border-slate-200 hover:border-slate-300'}`}
          >
            <p className={`text-xs font-medium ${statusFilter === 'completed' ? 'text-emerald-100' : 'text-emerald-600'}`}>Completed</p>
            <p className="text-2xl font-bold mt-1">{stats.completed}</p>
          </div>

          <div 
            onClick={() => setStatusFilter('archived')}
            className={`cursor-pointer p-4 rounded-xl border transition ${statusFilter === 'archived' ? 'bg-slate-700 text-white border-slate-700 shadow-md' : 'bg-white border-slate-200 hover:border-slate-300'}`}
          >
            <p className={`text-xs font-medium ${statusFilter === 'archived' ? 'text-slate-200' : 'text-slate-500'}`}>Archived</p>
            <p className="text-2xl font-bold mt-1">{stats.archived}</p>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by student, parent, email, phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center space-x-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mr-1">Status:</span>
            {['all', 'new', 'in_review', 'contacted', 'completed', 'archived'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-[#1B2B5E] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {st === 'all' ? 'All' : st === 'in_review' ? 'In Review' : st.charAt(0).toUpperCase() + st.slice(1)}
              </button>
            ))}
            {statusFilter === 'all' && (
              <label className="flex items-center gap-2 pl-3 ml-1 border-l border-slate-200 text-xs font-medium text-slate-600 whitespace-nowrap cursor-pointer select-none">
                <button
                  type="button"
                  role="switch"
                  aria-checked={showArchived}
                  onClick={toggleShowArchived}
                  className={`relative inline-flex h-4 w-7 flex-shrink-0 rounded-full transition-colors ${
                    showArchived ? 'bg-[#1B2B5E]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-3 w-3 rounded-full bg-white shadow transition-transform ${
                      showArchived ? 'translate-x-3' : ''
                    }`}
                  />
                </button>
                {/* The <label> forwards clicks on this text to the switch. */}
                <span>Show archived{stats.archived > 0 ? ` (${stats.archived})` : ''}</span>
              </label>
            )}
          </div>
        </div>

        {/* Submissions Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-12 text-center text-slate-500">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#1B2B5E]" />
              <p className="text-sm">Loading intake submissions...</p>
            </div>
          ) : fetchError ? (
            <div className="p-8 text-center text-red-600 text-sm">
              Failed to load submissions: {fetchError}
            </div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <FileText className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm font-medium">No matching intake submissions found.</p>
              {searchQuery && <p className="text-xs text-slate-400 mt-1">Try broadening your search keyword.</p>}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5">Student</th>
                    <th className="px-6 py-3.5">Parent / Contact</th>
                    <th className="px-6 py-3.5">Services Requested</th>
                    <th className="px-6 py-3.5">Submitted</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSubmissions.map((sub) => {
                    const fd = sub.formData || {};
                    const services = [];
                    if (fd.ServiceABA || fd.services?.aba) services.push('ABA');
                    if (fd.ServiceSpeech || fd.services?.speech) services.push('Speech');
                    if (fd.ServiceOccupational || fd.services?.occupational) services.push('OT');
                    if (fd.ServiceEducational || fd.services?.educational) services.push('Edu');
                    if (fd.ServiceDiagnostic || fd.services?.diagnostic) services.push('Diagnostic');
                    if (fd.ServiceIEP || fd.services?.iep) services.push('IEP');

                    return (
                      <tr key={sub._id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-900 flex items-center space-x-1.5">
                            <span>{sub.childName || 'Unnamed Child'}</span>
                            {(sub.version || 1) > 1 && (
                              <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                                v{sub.version}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500">
                            {fd.DateOfBirth || fd.client?.dateOfBirth ? `DOB: ${fd.DateOfBirth || fd.client?.dateOfBirth}` : ''}
                            {fd.Age || fd.client?.age ? ` • Age: ${fd.Age || fd.client?.age}` : ''}
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="text-slate-800 font-medium">{sub.parentName || 'Parent / Guardian'}</div>
                          <div className="text-xs text-slate-500 flex flex-col space-y-0.5 mt-0.5">
                            {sub.parentPhone && <span>📞 {sub.parentPhone}</span>}
                            {sub.parentEmail && <span>✉️ {sub.parentEmail}</span>}
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-1">
                            {services.length > 0 ? (
                              services.map(svc => (
                                <span key={svc} className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[11px] font-medium border border-blue-100">
                                  {svc}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-slate-400 italic">Not specified</span>
                            )}
                          </div>
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500">
                          <div>
                            {new Date(sub.createdAt).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {new Date(sub.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                          {sub.intakeConductedBy && (
                            <div className="text-[10px] text-indigo-700 font-medium mt-1 flex items-center">
                              <span className="truncate max-w-[120px]" title={`Intake conducted by ${sub.intakeConductedBy}`}>
                                By: {sub.intakeConductedBy}
                              </span>
                            </div>
                          )}
                        </td>

                        <td className="px-6 py-4 whitespace-nowrap">
                          <select
                            value={sub.status}
                            onChange={(e) => updateStatus(sub._id, e.target.value)}
                            className={`text-xs font-semibold px-2.5 py-1 rounded-full border focus:outline-none transition-colors ${
                              sub.status === 'new'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : sub.status === 'in_review'
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : sub.status === 'contacted'
                                ? 'bg-purple-50 text-purple-700 border-purple-200'
                                : sub.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-100 text-slate-700 border-slate-300'
                            }`}
                          >
                            <option value="new">New</option>
                            <option value="in_review">In Review</option>
                            <option value="contacted">Contacted</option>
                            <option value="completed">Completed</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>

                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => {
                              setSelectedSubmission(sub);
                              setActiveModalTab('all');
                            }}
                            className="inline-flex items-center px-3 py-1.5 bg-slate-100 hover:bg-[#1B2B5E] text-slate-700 hover:text-white rounded-lg text-xs font-medium transition"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1.5" />
                            Review
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* ─────────────────────────────────────────────────────────────────────────────
          3. Detailed Submission Modal / Clinical View with Audit Trail & Notes
         ───────────────────────────────────────────────────────────────────────────── */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-2 sm:p-4 overflow-y-auto print-modal-overlay">
          <div className="bg-white w-full max-w-4xl max-h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150 print-modal-container">
            
            {/* Screen Header */}
            <div className="bg-[#1B2B5E] text-white px-6 py-4 flex items-center justify-between no-print">
              <div>
                <div className="flex items-center space-x-3">
                  <h3 className="text-xl font-bold" style={{ fontFamily: "'Quicksand', sans-serif" }}>
                    {selectedSubmission.childName || 'Intake Submission'}
                  </h3>
                  <span className="bg-white/20 text-white text-xs px-2.5 py-0.5 rounded-full uppercase font-medium">
                    {selectedSubmission.status}
                  </span>
                  <span className="bg-indigo-500/40 text-blue-100 text-xs px-2 py-0.5 rounded-full font-semibold">
                    v{selectedSubmission.version || 1}
                  </span>
                </div>
                <p className="text-xs text-blue-200 mt-0.5">
                  Submitted: {new Date(selectedSubmission.createdAt).toLocaleString()}
                  {selectedSubmission.lastEditedAt ? ` • Edited: ${new Date(selectedSubmission.lastEditedAt).toLocaleString()}` : ''}
                  {` • ID: ${selectedSubmission._id}`}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                {onEditSubmission && (
                  <button
                    type="button"
                    onClick={() => {
                      const sub = selectedSubmission;
                      setSelectedSubmission(null);
                      onEditSubmission(sub);
                    }}
                    className="inline-flex items-center px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-medium transition"
                    title="Edit Submission Fields"
                  >
                    <Pencil className="w-3.5 h-3.5 mr-1.5" />
                    <span>Edit</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleSendEditInvite(selectedSubmission)}
                  className="inline-flex items-center px-3 py-1.5 rounded-lg bg-indigo-500/80 hover:bg-indigo-500 text-white text-xs font-medium transition"
                  title="Generate a 7-day edit link for the parent"
                >
                  <Link2 className="w-3.5 h-3.5 mr-1.5" />
                  <span className="hidden sm:inline">Send Edit Link</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-medium transition"
                  title="Print Full Intake Record"
                >
                  <Printer className="w-4 h-4 mr-1.5" />
                  <span>Print Full Report</span>
                </button>
                <button
                  onClick={() => setSelectedSubmission(null)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Screen Navigation Tabs */}
            <div className="border-b border-slate-200 bg-slate-50 px-6 flex space-x-6 overflow-x-auto text-xs font-semibold no-print">
              {[
                { id: 'all', label: 'All Intake Sections' },
                { id: 'overview', label: '1. Services & Contacts' },
                { id: 'demographics', label: '2. Student & School' },
                { id: 'insurance', label: '3. Insurance & Referral' },
                { id: 'clinical', label: '4. Medical & Therapy Profiles' },
                { id: 'consent', label: '5. Consent & Signature' },
                { id: 'activity', label: '📝 Audit Log & Notes' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveModalTab(tab.id as ModalTab)}
                  className={`py-3 border-b-2 whitespace-nowrap transition-colors ${
                    activeModalTab === tab.id
                      ? 'border-[#1B2B5E] text-[#1B2B5E]'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Body */}
            {(() => {
              const hasAbaService = Boolean(selectedSubmission.formData.ServiceABA || selectedSubmission.rawForm?.services?.aba);
              const hasSpeechService = Boolean(selectedSubmission.formData.ServiceSpeech || selectedSubmission.rawForm?.services?.speech);
              const hasOtService = Boolean(selectedSubmission.formData.ServiceOccupational || selectedSubmission.rawForm?.services?.occupational);

              return (
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800 text-sm print-scrollable-body">
              
              {/* PRINT ONLY LETTERHEAD */}
              <div className="hidden print:block print-header">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-4">
                    <img src={logo} alt="Little Scholars" className="h-16 w-16 object-contain" />
                    <div>
                      <h1 className="text-xl font-bold text-[#1B2B5E]" style={{ fontFamily: "'Quicksand', sans-serif" }}>
                        Little Scholars Services
                      </h1>
                      <p className="text-xs text-slate-600 font-medium">Pediatric Behavioral, Speech & Occupational Therapy</p>
                      <p className="text-[10px] text-slate-500">23361 Madero. Ste. 105 Mission Viejo, CA 92691 • Ph: (951) 268-0489 • Fax: (714) 849-5851</p>
                      <p className="text-[10px] text-slate-500">info@scholars-services.org</p>
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <span className="font-bold uppercase tracking-wider block text-[#1B2B5E] text-sm">Clinical Intake Record</span>
                    <span className="text-slate-600">ID: {selectedSubmission._id}</span>
                    <span className="text-slate-600 block">Submitted: {new Date(selectedSubmission.createdAt).toLocaleString()}</span>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 text-slate-800 border border-slate-300">
                      Status: {selectedSubmission.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* ─────────────────────────────────────────────────────────────
                  ACTIVITY LOG & INTERNAL STAFF NOTES (Screen View)
                 ───────────────────────────────────────────────────────────── */}
              {(activeModalTab === 'activity') && (
                <div className="space-y-6">
                  {/* Version History & Modified Fields Diff */}
                  {selectedSubmission.versions && selectedSubmission.versions.length > 0 && (
                    <div className="border border-indigo-200 rounded-xl p-4 bg-indigo-50/40 space-y-4">
                      <h4 className="font-bold text-[#1B2B5E] flex items-center text-sm">
                        <History className="w-4 h-4 mr-1.5 text-indigo-600" />
                        Modified Fields & Version History ({selectedSubmission.versions.length} {selectedSubmission.versions.length === 1 ? 'edit' : 'edits'})
                      </h4>
                      <div className="space-y-3">
                        {[...selectedSubmission.versions].reverse().map((ver) => (
                          <div key={ver.version} className="bg-white border border-indigo-100 rounded-lg p-3 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <div className="flex items-center space-x-2">
                                <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-bold text-[11px]">
                                  Version {ver.version}
                                </span>
                                <span className="font-semibold text-slate-800">{ver.editedBy}</span>
                                {ver.editedByRole && (
                                  <span className="text-slate-400 text-[11px]">({ver.editedByRole})</span>
                                )}
                              </div>
                              <span className="text-[11px] text-slate-500">
                                Modified: {new Date(ver.editedAt).toLocaleString()}
                              </span>
                            </div>
                            {ver.changes && ver.changes.length > 0 ? (
                              <div className="divide-y divide-slate-100 border border-slate-100 rounded-md overflow-hidden text-xs">
                                {ver.changes.map((chg, idx) => (
                                  <div key={idx} className="p-2 bg-slate-50/50 grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                                    <div className="font-semibold text-slate-700 break-words">{chg.field}</div>
                                    <div className="text-red-700 bg-red-50/70 px-2 py-0.5 rounded break-words">
                                      <span className="font-medium text-[10px] uppercase text-red-500 mr-1">Old:</span>
                                      {chg.oldValue || <span className="italic text-slate-400">blank</span>}
                                    </div>
                                    <div className="text-emerald-800 bg-emerald-50/70 px-2 py-0.5 rounded break-words">
                                      <span className="font-medium text-[10px] uppercase text-emerald-600 mr-1">New:</span>
                                      {chg.newValue || <span className="italic text-slate-400">blank</span>}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-slate-400 italic">No field values changed in this version.</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Internal Notes Section */}
                  <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-4">
                    <h4 className="font-bold text-[#1B2B5E] flex items-center text-sm">
                      <MessageSquare className="w-4 h-4 mr-1.5 text-indigo-600" />
                      Staff Clinical & Administrative Notes
                    </h4>

                    {/* Note Input */}
                    <form onSubmit={handleAddNote} className="space-y-2">
                      <textarea
                        rows={3}
                        placeholder={`Add an internal note as ${currentUser.name}... (e.g. Called mom to confirm insurance details)`}
                        value={newNoteText}
                        onChange={(e) => setNewNoteText(e.target.value)}
                        className="w-full p-3 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30"
                      />
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] text-slate-400">
                          Notes are saved with your staff signature and timestamp.
                        </span>
                        <button
                          type="submit"
                          disabled={isSubmittingNote || !newNoteText.trim()}
                          className="px-3.5 py-1.5 bg-[#1B2B5E] hover:bg-[#253975] text-white rounded-lg text-xs font-medium transition disabled:opacity-40 flex items-center space-x-1.5"
                        >
                          <Send className="w-3 h-3" />
                          <span>{isSubmittingNote ? 'Saving...' : 'Add Note'}</span>
                        </button>
                      </div>
                    </form>

                    {/* Notes List */}
                    <div className="space-y-2.5 pt-3 border-t border-slate-100">
                      {(!selectedSubmission.internalNotes || selectedSubmission.internalNotes.length === 0) ? (
                        <p className="text-xs text-slate-400 italic">No notes have been added yet.</p>
                      ) : (
                        selectedSubmission.internalNotes.slice().reverse().map((nt, idx) => (
                          <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
                            <div className="flex justify-between items-center text-slate-500">
                              <span className="font-semibold text-slate-800">{nt.author}</span>
                              <span className="text-[10px]">{new Date(nt.createdAt).toLocaleString()}</span>
                            </div>
                            <p className="text-slate-700 whitespace-pre-wrap">{nt.text}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Audit Trail Timeline */}
                  <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-3">
                    <h4 className="font-bold text-[#1B2B5E] flex items-center text-sm">
                      <Clock className="w-4 h-4 mr-1.5 text-blue-600" />
                      Staff Activity History (Audit Trail)
                    </h4>
                    <div className="space-y-2 pt-1">
                      {(!selectedSubmission.activityLog || selectedSubmission.activityLog.length === 0) ? (
                        <p className="text-xs text-slate-400 italic">No activity recorded yet.</p>
                      ) : (
                        selectedSubmission.activityLog.slice().reverse().map((act, idx) => (
                          <div key={idx} className="flex items-start space-x-2 text-xs py-1.5 border-b border-slate-100 last:border-0">
                            <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                            <div className="flex-1">
                              <span className="font-semibold text-slate-900">{act.action}</span>
                              {act.details && <span className="text-slate-500 block text-[11px]">{act.details}</span>}
                            </div>
                            <div className="text-right text-[10px] text-slate-400">
                              <span className="block font-medium text-slate-700">{act.performedBy}</span>
                              <span>{new Date(act.timestamp).toLocaleString()}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  SECTION 1: Primary Contact & Student Summary
                 ───────────────────────────────────────────────────────────── */}
              {(activeModalTab === 'all' || activeModalTab === 'overview') && (
                <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 print-section-card">
                  <h4 className="font-bold text-[#1B2B5E] mb-3 flex items-center text-sm">
                    <UserIcon className="w-4 h-4 mr-1.5 text-[#1B2B5E]" /> Primary Student & Contact Information
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-slate-500 block font-medium">Student Full Name</span>
                      <span className="font-semibold text-slate-900 text-sm">{selectedSubmission.childName || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Date of Birth / Age</span>
                      <span className="font-semibold text-slate-900 text-sm">
                        {selectedSubmission.formData.DateOfBirth || selectedSubmission.formData.client?.dateOfBirth || 'N/A'}
                        {selectedSubmission.formData.Age ? ` (Age: ${selectedSubmission.formData.Age})` : ''}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Parent / Guardian Name</span>
                      <span className="font-semibold text-slate-900 text-sm">{selectedSubmission.parentName || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Relationship to Child</span>
                      <span className="font-semibold text-slate-900 text-sm">
                        {selectedSubmission.formData.RelationshipToChild || selectedSubmission.formData.client?.relationshipToChild || 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Primary Phone</span>
                      <span className="font-semibold text-slate-900 text-sm">{selectedSubmission.parentPhone || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Email Address</span>
                      <span className="font-semibold text-slate-900 text-sm">{selectedSubmission.parentEmail || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Intake Conducted By</span>
                      <span className="font-semibold text-indigo-700 text-sm">
                        {selectedSubmission.intakeConductedBy ? `${selectedSubmission.intakeConductedBy} (${selectedSubmission.intakeStaffRole || 'Staff'})` : 'Public / Online'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Secondary Phone</span>
                      <span className="text-slate-800">
                        {selectedSubmission.formData.SecondaryPhone || selectedSubmission.formData.client?.secondaryPhone || 'None'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Preferred Contact Method</span>
                      <span className="text-slate-800 font-medium">
                        {selectedSubmission.formData.PreferredContactMethod || 'None specified'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  SECTION 2: Services Requested & Settings
                 ───────────────────────────────────────────────────────────── */}
              {(activeModalTab === 'all' || activeModalTab === 'overview') && (
                <div className="border border-slate-200 rounded-xl p-4 space-y-3 print-section-card">
                  <h4 className="font-bold text-[#1B2B5E] text-sm">1. Services Requested & Preferred Settings</h4>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { key: 'ServiceABA', label: 'ABA Therapy' },
                      { key: 'ServiceSpeech', label: 'Speech-Language Therapy' },
                      { key: 'ServiceOccupational', label: 'Occupational Therapy' },
                      { key: 'ServiceEducational', label: 'Educational Therapy' },
                      { key: 'ServiceDiagnostic', label: 'Diagnostic Evaluation' },
                      { key: 'ServiceIEP', label: 'IEP / 504 Plan Consultation' },
                    ].map(({ key, label }) => {
                      const isChecked = selectedSubmission.formData[key];
                      return (
                        <span
                          key={key}
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            isChecked
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-slate-100 text-slate-400 line-through opacity-60'
                          }`}
                        >
                          {label}
                        </span>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-slate-500 block font-medium">Preferred Setting(s)</span>
                      <span className="text-slate-800 font-semibold">
                        {[
                          selectedSubmission.formData.SettingClinic ? 'Clinic' : null,
                          selectedSubmission.formData.SettingHome ? 'Home' : null,
                          selectedSubmission.formData.SettingSchool ? 'School' : null,
                          selectedSubmission.formData.SettingCommunity ? 'Community' : null,
                        ].filter(Boolean).join(', ') || 'None specified'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Referral Source / How did you hear</span>
                      <span className="text-slate-800">{selectedSubmission.formData.HowDidYouHear || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  SECTION 3: Client Demographics & Language
                 ───────────────────────────────────────────────────────────── */}
              {(activeModalTab === 'all' || activeModalTab === 'demographics') && (
                <div className="border border-slate-200 rounded-xl p-4 space-y-3 print-section-card">
                  <h4 className="font-bold text-[#1B2B5E] text-sm">2. Client Demographics & Home Environment</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block">Preferred Name / Nickname</span>
                      <span className="text-slate-800 font-medium">{selectedSubmission.formData.ChildPreferredName || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Gender</span>
                      <span className="text-slate-800 font-medium">{selectedSubmission.formData.Gender || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Primary Home Language</span>
                      <span className="text-slate-800 font-medium">{selectedSubmission.formData.PrimaryLanguageHome || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Other Languages Spoken</span>
                      <span className="text-slate-800">{selectedSubmission.formData.OtherLanguages || 'None'}</span>
                    </div>
                    <div className="col-span-2 md:col-span-4">
                      <span className="text-slate-500 block">Home Physical Address</span>
                      <span className="text-slate-800 font-medium">{selectedSubmission.formData.HomeAddress || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  SECTION 4: Insurance & Referral Info
                 ───────────────────────────────────────────────────────────── */}
              {(activeModalTab === 'all' || activeModalTab === 'insurance' || activeModalTab === 'overview') && (
                <div className="border border-slate-200 rounded-xl p-4 space-y-3 print-section-card">
                  <h4 className="font-bold text-[#1B2B5E] text-sm">3. Insurance & Referring Physician Information</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block">Primary Insurance Provider</span>
                      <span className="font-semibold text-slate-900">{selectedSubmission.formData.InsuranceName || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Policy / Member ID</span>
                      <span className="font-mono text-slate-800 font-semibold">{selectedSubmission.formData.PolicyNumber || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Group Number</span>
                      <span className="font-mono text-slate-800">{selectedSubmission.formData.GroupNumber || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Insurance Phone</span>
                      <span className="text-slate-800">{selectedSubmission.formData.InsurancePhone || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Policy Subscriber Name</span>
                      <span className="text-slate-800 font-medium">{selectedSubmission.formData.SubscriberName || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Subscriber Date of Birth</span>
                      <span className="text-slate-800">{selectedSubmission.formData.SubscriberDob || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Subscriber Relationship</span>
                      <span className="text-slate-800">{selectedSubmission.formData.SubscriberRelationship || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Secondary Insurance</span>
                      <span className="text-slate-800">
                        {selectedSubmission.formData.SecondaryInsuranceName 
                          ? `${selectedSubmission.formData.SecondaryInsuranceName} (ID: ${selectedSubmission.formData.SecondaryPolicyNumber || 'N/A'})` 
                          : 'None'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Referring Physician</span>
                      <span className="text-slate-800 font-medium">{selectedSubmission.formData.ReferringPhysician || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Physician Phone / Fax</span>
                      <span className="text-slate-800">
                        {selectedSubmission.formData.PhysicianPhone || 'N/A'} / {selectedSubmission.formData.PhysicianFax || 'N/A'}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500 block">Referral Notes / Source</span>
                      <span className="text-slate-800">{selectedSubmission.formData.ReferralSource || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  SECTION 5: School Information & Education
                 ───────────────────────────────────────────────────────────── */}
              {(activeModalTab === 'all' || activeModalTab === 'demographics') && (
                <div className="border border-slate-200 rounded-xl p-4 space-y-3 print-section-card">
                  <h4 className="font-bold text-[#1B2B5E] text-sm">4. School Information & Special Education Status</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block">School Name</span>
                      <span className="font-semibold text-slate-800">{selectedSubmission.formData.SchoolName || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Grade Level</span>
                      <span className="text-slate-800 font-medium">{selectedSubmission.formData.GradeLevel || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">School District / Phone</span>
                      <span className="text-slate-800">{selectedSubmission.formData.SchoolDistrict || 'N/A'} • {selectedSubmission.formData.SchoolPhone || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Teacher Name</span>
                      <span className="text-slate-800">{selectedSubmission.formData.TeacherName || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Active IEP?</span>
                      <span className={`font-semibold ${selectedSubmission.formData.HasIEP ? 'text-indigo-700' : 'text-slate-600'}`}>
                        {selectedSubmission.formData.HasIEP ? 'Yes (Active IEP)' : 'No'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Active 504 Plan?</span>
                      <span className={`font-semibold ${selectedSubmission.formData.Has504 ? 'text-indigo-700' : 'text-slate-600'}`}>
                        {selectedSubmission.formData.Has504 ? 'Yes (504 Plan)' : 'No'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Special Ed Services?</span>
                      <span className="text-slate-800 font-medium">
                        {selectedSubmission.formData.HasSpecialEdServices ? 'Yes' : 'No'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Current Services in School</span>
                      <span className="text-slate-800">{selectedSubmission.formData.SchoolCurrentServices || 'None reported'}</span>
                    </div>
                    {selectedSubmission.formData.AcademicConcerns && (
                      <div className="col-span-2 md:col-span-4 mt-2 pt-2 border-t border-slate-100">
                        <span className="text-slate-500 block font-medium">Academic / Learning Concerns</span>
                        <p className="text-slate-800 mt-0.5">{selectedSubmission.formData.AcademicConcerns}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  SECTION 6: Family Routines & Daily Life
                 ───────────────────────────────────────────────────────────── */}
              {(activeModalTab === 'all' || activeModalTab === 'demographics') && (
                <div className="border border-slate-200 rounded-xl p-4 space-y-3 print-section-card">
                  <h4 className="font-bold text-[#1B2B5E] text-sm">5. Family Routines & Home Life</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block font-medium">Household Members & Siblings</span>
                      <p className="text-slate-800">{selectedSubmission.formData.HouseholdMembers || 'N/A'} (Siblings: {selectedSubmission.formData.NumberOfSiblings || 'N/A'})</p>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Favorite Activities & Screen Time</span>
                      <p className="text-slate-800">{selectedSubmission.formData.FavoriteActivities || 'N/A'} (Screen Time: {selectedSubmission.formData.ScreenTime || 'N/A'})</p>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Morning & Evening Routine</span>
                      <p className="text-slate-800">
                        Morning: {selectedSubmission.formData.MorningRoutine || 'N/A'} • Evening: {selectedSubmission.formData.EveningRoutine || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Sleep Routine & Challenges</span>
                      <p className="text-slate-800">{selectedSubmission.formData.SleepRoutine || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  SECTION 7: Developmental History & Milestones
                 ───────────────────────────────────────────────────────────── */}
              {(activeModalTab === 'all' || activeModalTab === 'clinical') && (
                <div className="border border-slate-200 rounded-xl p-4 space-y-3 print-section-card">
                  <h4 className="font-bold text-[#1B2B5E] text-sm">6. Developmental History & Milestones</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block">Gestational Age / Birth Weight</span>
                      <span className="text-slate-800 font-medium">
                        {selectedSubmission.formData.GestationalAge || 'N/A'} • {selectedSubmission.formData.BirthWeight || 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Pregnancy Complications</span>
                      <span className="text-slate-800">{selectedSubmission.formData.PregnancyComplications || 'None reported'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">NICU Stay</span>
                      <span className="text-slate-800">{selectedSubmission.formData.NicuStay || 'No'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Age Walked</span>
                      <span className="text-slate-800 font-medium">{selectedSubmission.formData.AgeWalked || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Age First Words / Phrases</span>
                      <span className="text-slate-800 font-medium">
                        Words: {selectedSubmission.formData.AgeFirstWords || 'N/A'} • Phrases: {selectedSubmission.formData.AgePhrases || 'N/A'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Age Toilet Trained</span>
                      <span className="text-slate-800 font-medium">{selectedSubmission.formData.AgeToiletTrained || 'N/A'}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500 block">Developmental Regressions</span>
                      <span className="text-slate-800">{selectedSubmission.formData.DevelopmentalRegressions || 'None reported'}</span>
                    </div>
                  </div>

                  <div className="mt-2 pt-2 border-t border-slate-100">
                    <span className="text-slate-500 block text-xs font-medium mb-1.5">Primary Developmental Concerns</span>
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      {[
                        { key: 'ConcernCommunication', label: 'Communication' },
                        { key: 'ConcernSocial', label: 'Social Skills' },
                        { key: 'ConcernBehavior', label: 'Behavior' },
                        { key: 'ConcernAttention', label: 'Attention / Focus' },
                        { key: 'ConcernSensory', label: 'Sensory Processing' },
                        { key: 'ConcernMotor', label: 'Motor Skills' },
                        { key: 'ConcernSelfCare', label: 'Self-Care / ADLs' },
                        { key: 'ConcernPlay', label: 'Play Skills' },
                      ].map(({ key, label }) => (
                        <span
                          key={key}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                            selectedSubmission.formData[key]
                              ? 'bg-amber-100 text-amber-900 border-amber-300 font-semibold'
                              : 'bg-slate-50 text-slate-400 border-slate-200 line-through opacity-50'
                          }`}
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  SECTION 8: Medical History, Diagnoses & Medications
                 ───────────────────────────────────────────────────────────── */}
              {(activeModalTab === 'all' || activeModalTab === 'clinical') && (
                <div className="border border-slate-200 rounded-xl p-4 space-y-3 print-section-card">
                  <h4 className="font-bold text-[#1B2B5E] text-sm">7. Medical History, Diagnoses & Health Profile</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                    <div className="col-span-2">
                      <span className="text-slate-500 block font-medium">Medical Diagnoses</span>
                      <span className="text-slate-900 font-bold text-sm">
                        {selectedSubmission.formData.MedicalDiagnoses || 'None formally diagnosed'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Diagnosing Physician</span>
                      <span className="text-slate-800">{selectedSubmission.formData.DiagnosingPhysician || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Current Medications</span>
                      <span className="text-slate-800">
                        {selectedSubmission.formData.OnMedication 
                          ? (selectedSubmission.formData.CurrentMedications || 'Yes (unspecified)') 
                          : 'None'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Known Allergies</span>
                      <span className="text-slate-800 font-semibold text-rose-700">
                        {selectedSubmission.formData.Allergies || 'No known allergies'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Primary Care Physician</span>
                      <span className="text-slate-800">
                        {selectedSubmission.formData.PrimaryCarePhysician || 'N/A'} ({selectedSubmission.formData.PcpPhone || 'No phone'})
                      </span>
                    </div>
                    <div className="col-span-2 md:col-span-3">
                      <span className="text-slate-500 block">Prior Evaluations / Specialists Consulted</span>
                      <span className="text-slate-800">
                        {selectedSubmission.formData.PriorEvaluations || 'None'} 
                        {selectedSubmission.formData.Specialists ? ` • Specialists: ${selectedSubmission.formData.Specialists}` : ''}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  SECTION 9: Behavior Help (ABA) & Behavioral Profile
                 ───────────────────────────────────────────────────────────── */}
              {hasAbaService && (activeModalTab === 'all' || activeModalTab === 'clinical') && (
                <div className="border border-slate-200 rounded-xl p-4 space-y-3 print-section-card">
                  <h4 className="font-bold text-[#1B2B5E] text-sm">Behavior Help (ABA) & Behavioral Characteristics</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                    {[
                      { key: 'AbaAggression', label: 'Aggression (Physical)' },
                      { key: 'AbaSelfInjury', label: 'Self-Injurious Behavior' },
                      { key: 'AbaTantrums', label: 'Severe Tantrums' },
                      { key: 'AbaElopement', label: 'Elopement / Wandering' },
                      { key: 'AbaPropertyDestruction', label: 'Property Destruction' },
                      { key: 'AbaNoncompliance', label: 'Noncompliance' },
                      { key: 'AbaRepetitiveBehaviors', label: 'Repetitive Behaviors' },
                      { key: 'AbaPica', label: 'Pica (Ingesting non-food)' },
                    ].map(({ key, label }) => (
                      <div key={key} className="flex items-center space-x-1.5 p-1 rounded bg-slate-50">
                        <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${selectedSubmission.formData[key] ? 'bg-rose-500' : 'bg-slate-300'}`} />
                        <span className={selectedSubmission.formData[key] ? 'font-bold text-rose-900' : 'text-slate-500'}>
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>

                  {selectedSubmission.formData.BehaviorDescription && (
                    <div className="mt-2 pt-2 border-t border-slate-100 text-xs">
                      <span className="text-slate-500 block font-medium">Behavioral Description & Triggers</span>
                      <p className="text-slate-800 mt-0.5">{selectedSubmission.formData.BehaviorDescription}</p>
                    </div>
                  )}

                  {selectedSubmission.formData.AbaParentGoals && (
                    <div className="text-xs">
                      <span className="text-slate-500 block font-medium">Parent Goals for ABA Therapy</span>
                      <p className="text-slate-800 mt-0.5">{selectedSubmission.formData.AbaParentGoals}</p>
                    </div>
                  )}

                  <AbaInterviewView rawForm={selectedSubmission.formData?.rawForm} />
                </div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  SECTION 10: Speech & Language Development
                 ───────────────────────────────────────────────────────────── */}
              {hasSpeechService && (activeModalTab === 'all' || activeModalTab === 'clinical') && (
                <div className="border border-slate-200 rounded-xl p-4 space-y-3 print-section-card">
                  <h4 className="font-bold text-[#1B2B5E] text-sm">Speech & Language Development & Feeding Profile</h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block">Communication Level</span>
                      <span className="text-slate-900 font-semibold">{selectedSubmission.formData.CommunicationLevel || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Estimated Vocabulary Size</span>
                      <span className="text-slate-800 font-medium">{selectedSubmission.formData.VocabularySize || 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Feeding / Swallowing Concerns</span>
                      <span className="text-slate-800">{selectedSubmission.formData.FeedingConcerns || 'None reported'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Food Textures Accepted</span>
                      <span className="text-slate-800">{selectedSubmission.formData.FoodTextures || 'N/A'}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500 block">Speech & Language Goals</span>
                      <span className="text-slate-800 font-medium">{selectedSubmission.formData.SpeechGoals || 'None specified'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  SECTION 11: Occupational Therapy & Sensory Profile
                 ───────────────────────────────────────────────────────────── */}
              {hasOtService && (activeModalTab === 'all' || activeModalTab === 'clinical') && (
                <div className="border border-slate-200 rounded-xl p-4 space-y-3 print-section-card">
                  <h4 className="font-bold text-[#1B2B5E] text-sm">Occupational Therapy & Sensory Profile</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                    {[
                      { key: 'OtFineMotor', label: 'Fine Motor Skills' },
                      { key: 'OtGrossMotor', label: 'Gross Motor Skills' },
                      { key: 'OtSensoryProcessing', label: 'Sensory Processing' },
                      { key: 'OtSelfCare', label: 'Self-Care / Dressing' },
                      { key: 'OtHandwriting', label: 'Handwriting / Grasp' },
                      { key: 'OtVisualMotor', label: 'Visual Motor Skills' },
                      { key: 'OtAttentionRegulation', label: 'Attention Regulation' },
                      { key: 'OtFeedingOT', label: 'Feeding / Eating OT' },
                    ].map(({ key, label }) => (
                      <div key={key} className="flex items-center space-x-1.5 p-1 rounded bg-slate-50">
                        <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${selectedSubmission.formData[key] ? 'bg-indigo-600' : 'bg-slate-300'}`} />
                        <span className={selectedSubmission.formData[key] ? 'font-bold text-indigo-950' : 'text-slate-500'}>
                          {label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
                    <div>
                      <span className="text-slate-500 block font-medium">Sensory Seeking Behaviors</span>
                      <p className="text-slate-800">{selectedSubmission.formData.SensorySeeking || 'None noted'}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Sensory Avoiding / Sensitivity Triggers</span>
                      <p className="text-slate-800">{selectedSubmission.formData.SensoryAvoiding || 'None noted'}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500 block font-medium">Occupational Therapy Goals & Daily Living Challenges</span>
                      <p className="text-slate-800">
                        Goals: {selectedSubmission.formData.OtGoals || 'N/A'} • Daily Challenges: {selectedSubmission.formData.DailyLivingChallenges || 'None reported'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  SECTION 12: Prior Services, Goals & Emergency Contact
                 ───────────────────────────────────────────────────────────── */}
              {(activeModalTab === 'all' || activeModalTab === 'demographics' || activeModalTab === 'clinical') && (
                <div className="border border-slate-200 rounded-xl p-4 space-y-3 print-section-card">
                  <h4 className="font-bold text-[#1B2B5E] text-sm">11. Prior Services, Child Strengths & Goals</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block font-medium">Prior Therapies Received</span>
                      <p className="text-slate-800">{selectedSubmission.formData.PriorTherapy || selectedSubmission.formData.PriorServicesDetail || 'None reported'}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Child's Strengths & Interests</span>
                      <p className="text-slate-800 font-semibold text-slate-900">{selectedSubmission.formData.ChildStrengths || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Short-Term Goals</span>
                      <p className="text-slate-800">{selectedSubmission.formData.ShortTermGoals || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-medium">Long-Term Goals</span>
                      <p className="text-slate-800">{selectedSubmission.formData.LongTermGoals || 'N/A'}</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500 block font-medium">Designated Emergency Contact</span>
                      <p className="text-slate-800 font-medium">
                        {selectedSubmission.formData.EmergencyContactName || 'N/A'} 
                        {selectedSubmission.formData.EmergencyContactRelationship ? ` (${selectedSubmission.formData.EmergencyContactRelationship})` : ''} 
                        {selectedSubmission.formData.EmergencyContactPhone ? ` • Phone: ${selectedSubmission.formData.EmergencyContactPhone}` : ''}
                      </p>
                    </div>
                    <AvailabilityView rawForm={selectedSubmission.formData?.rawForm} />
                  </div>
                </div>
              )}

              {/* ─────────────────────────────────────────────────────────────
                  SECTION 13: Consent & Electronic Signature Record
                 ───────────────────────────────────────────────────────────── */}
              {(activeModalTab === 'all' || activeModalTab === 'consent') && (
                <div className="border border-slate-200 rounded-xl p-5 space-y-4 print-section-card">
                  <h4 className="font-bold text-[#1B2B5E] text-sm">12. Legal Consents & Verified Electronic Signature</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    {[
                      { key: 'TreatmentConsent', label: 'Consent to Evaluation & Treatment' },
                      { key: 'ReleaseConsent', label: 'Authorization for Release of Information' },
                      { key: 'FinancialPolicy', label: 'Financial & 24-hr Cancellation Policy Agreement' },
                      { key: 'HipaaAcknowledgement', label: 'Notice of Privacy Practices (HIPAA) Acknowledged' },
                    ].map(({ key, label }) => {
                      const val = selectedSubmission.formData[key];
                      return (
                        <div key={key} className="flex items-center justify-between p-2.5 rounded-lg border bg-slate-50/80">
                          <span className="text-slate-800 font-medium">{label}</span>
                          <span className={`font-bold px-2 py-0.5 rounded text-[11px] flex items-center ${
                            val ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {val ? <CheckCircle2 className="w-3 h-3 mr-1" /> : <AlertCircle className="w-3 h-3 mr-1" />}
                            {val ? 'Signed & Agreed' : 'Not Agreed'}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 p-4 rounded-xl bg-slate-100/80 border border-slate-200">
                    <h5 className="font-bold text-[#1B2B5E] text-xs uppercase tracking-wider mb-2">
                      Verified Signatory Audit Record
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                      <div>
                        <span className="text-slate-500 block">Signatory Legal Name</span>
                        <span className="font-bold text-slate-900 text-sm">
                          {selectedSubmission.formData.SignatoryName || selectedSubmission.parentName || 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Relationship to Child</span>
                        <span className="font-semibold text-slate-900">
                          {selectedSubmission.formData.SignatoryRelationship || 'Parent / Guardian'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Date Signed</span>
                        <span className="font-semibold text-slate-900">
                          {selectedSubmission.formData.SignatureDate || new Date(selectedSubmission.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Server Timestamp</span>
                        <span className="font-mono text-slate-700 text-[11px]">
                          {new Date(selectedSubmission.createdAt).toISOString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            );
            })()}

            {/* Modal Footer */}
            <div className="border-t border-slate-200 bg-slate-50 px-6 py-3.5 flex items-center justify-between no-print">
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-500 font-medium">Update Status:</span>
                <select
                  value={selectedSubmission.status}
                  onChange={(e) => updateStatus(selectedSubmission._id, e.target.value)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="new">New</option>
                  <option value="in_review">In Review</option>
                  <option value="contacted">Contacted</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold transition"
                >
                  <Printer className="w-3.5 h-3.5 mr-1.5" />
                  Print Record
                </button>
                <button
                  onClick={() => setSelectedSubmission(null)}
                  className="px-4 py-2 bg-[#1B2B5E] hover:bg-[#253975] text-white rounded-xl text-xs font-medium transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────────────
          4. Manage Staff Modal (Admins Only)
         ───────────────────────────────────────────────────────────────────────────── */}
      {isManageStaffOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-[#1B2B5E] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-blue-300" />
                <h3 className="font-bold text-lg" style={{ fontFamily: "'Quicksand', sans-serif" }}>
                  Manage Staff Accounts
                </h3>
              </div>
              <button
                onClick={() => setIsManageStaffOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              {/* Create Staff Form */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <h4 className="font-bold text-slate-900 text-sm flex items-center">
                  <Plus className="w-4 h-4 mr-1 text-[#1B2B5E]" /> Add New Staff Member
                </h4>

                <form onSubmit={handleCreateStaff} className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Full Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Dr. Emily Chen"
                        value={newStaffName}
                        onChange={(e) => setNewStaffName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Email Address</label>
                      <input
                        type="email"
                        placeholder="e.g. emily@scholars-services.org"
                        value={newStaffEmail}
                        onChange={(e) => setNewStaffEmail(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Role</label>
                      <select
                        value={newStaffRole}
                        onChange={(e) => setNewStaffRole(e.target.value as any)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30"
                      >
                        <option value="clinician">Clinician / Therapist</option>
                        <option value="staff">Front Desk / Staff</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Password</label>
                      <div className="relative">
                        <input
                          type="password"
                          placeholder="Min 6 characters..."
                          value={newStaffPassword}
                          onChange={(e) => setNewStaffPassword(e.target.value)}
                          className="w-full pl-8 pr-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30"
                        />
                        <KeyRound className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                      </div>
                    </div>
                  </div>

                  {staffActionMsg && (
                    <div className={`p-2.5 rounded-lg text-xs flex items-center space-x-1.5 ${
                      staffActionMsg.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
                    }`}>
                      {staffActionMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />}
                      <span>{staffActionMsg.text}</span>
                    </div>
                  )}

                  <div className="text-right">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-[#1B2B5E] hover:bg-[#253975] text-white rounded-lg font-medium transition"
                    >
                      Save & Create Account
                    </button>
                  </div>
                </form>
              </div>

              {/* Staff Accounts List */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">Active Staff Accounts</h4>

                {isLoadingStaff ? (
                  <p className="text-slate-400 py-4 text-center">Loading staff accounts...</p>
                ) : staffUsers.length === 0 ? (
                  <p className="text-slate-400 py-4 text-center">No staff members created yet. Create the first one above!</p>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                    {staffUsers.map((u) => (
                      <div key={u._id || u.id} className="p-3.5 bg-white flex items-center justify-between hover:bg-slate-50">
                        <div>
                          <div className="font-semibold text-slate-900 text-sm flex items-center space-x-2">
                            <span>{u.name}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                              u.role === 'admin' ? 'bg-purple-100 text-purple-800' : u.role === 'clinician' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'
                            }`}>
                              {u.role}
                            </span>
                          </div>
                          <p className="text-slate-500 text-[11px] mt-0.5">{u.email}</p>
                        </div>

                        <button
                          onClick={() => handleDeleteStaff(u._id || u.id || '', u.name)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
                          title="Remove Staff Member"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-6 py-3 text-right">
              <button
                onClick={() => setIsManageStaffOpen(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-semibold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────────────
          5. Change Password Modal (First login or self-service anytime)
         ───────────────────────────────────────────────────────────────────────────── */}
      {isChangePasswordOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#1B2B5E] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <KeyRound className="w-5 h-5 text-indigo-300" />
                <div>
                  <h3 className="text-base font-bold" style={{ fontFamily: "'Quicksand', sans-serif" }}>
                    {currentUser.mustChangePassword ? 'Create Your Password' : 'Change Password'}
                  </h3>
                  <p className="text-[11px] text-indigo-200">
                    {currentUser.mustChangePassword
                      ? 'First-time setup: please choose your private password'
                      : `Updating password for ${currentUser.name}`}
                  </p>
                </div>
              </div>
              {!currentUser.mustChangePassword && (
                <button
                  onClick={() => setIsChangePasswordOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/10 text-white/70 hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <form onSubmit={handlePasswordChangeSubmit} className="p-6 space-y-4">
              {/* If changing existing password (not first-time force change), prompt for current */}
              {!currentUser.mustChangePassword && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Current Password
                  </label>
                  <input
                    type="password"
                    placeholder="Enter your current password..."
                    value={currentPasswordInput}
                    onChange={(e) => setCurrentPasswordInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30"
                    autoFocus
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  placeholder="Minimum 6 characters..."
                  value={newPasswordInput}
                  onChange={(e) => setNewPasswordInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30"
                  autoFocus={Boolean(currentUser.mustChangePassword)}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  placeholder="Re-type new password..."
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30"
                />
              </div>

              {passwordChangeError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <span>{passwordChangeError}</span>
                </div>
              )}

              {passwordChangeSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>{passwordChangeSuccess}</span>
                </div>
              )}

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                {!currentUser.mustChangePassword && (
                  <button
                    type="button"
                    onClick={() => setIsChangePasswordOpen(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSubmittingPassword}
                  className="px-4 py-2 bg-[#1B2B5E] hover:bg-[#253975] text-white rounded-xl text-xs font-semibold shadow-sm transition disabled:opacity-50 flex items-center space-x-1.5"
                >
                  {isSubmittingPassword ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Password</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────────────────
          5. 7-Day Remote Parent Invitation Modal
         ───────────────────────────────────────────────────────────────────────────── */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4 overflow-y-auto">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#1B2B5E] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-white/10 rounded-lg">
                  <Link2 className="w-5 h-5 text-blue-200" />
                </div>
                <div>
                  <h3 className="font-bold text-lg" style={{ fontFamily: "'Quicksand', sans-serif" }}>
                    7-Day Remote Parent Intake Links
                  </h3>
                  <p className="text-xs text-blue-200">
                    Generate a one-time secure link for parents to complete their intake from home.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsInviteModalOpen(false)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto text-slate-800 text-sm">
              {/* Generator Form */}
              <form onSubmit={handleCreateInvite} className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4">
                <h4 className="font-bold text-[#1B2B5E] text-xs uppercase tracking-wider flex items-center">
                  <Plus className="w-4 h-4 mr-1 text-indigo-600" /> Generate New Invitation Link
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Parent / Guardian Name (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Sarah Jenkins"
                      value={inviteParentName}
                      onChange={(e) => setInviteParentName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Parent Email (Optional)
                    </label>
                    <input
                      type="email"
                      placeholder="e.g., parent@example.com"
                      value={inviteParentEmail}
                      onChange={(e) => setInviteParentEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Child Full Name (Optional pre-fill)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Liam Jenkins"
                      value={inviteChildName}
                      onChange={(e) => setInviteChildName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Internal Staff Notes (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Referred by Dr. Lopez; parent called today"
                      value={inviteNotes}
                      onChange={(e) => setInviteNotes(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">
                      Preferred Form Language
                    </label>
                    <select
                      value={inviteLanguage}
                      onChange={(e) => setInviteLanguage(e.target.value as 'en' | 'es' | 'zh')}
                      className="w-full sm:w-56 px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#1B2B5E]/30"
                    >
                      <option value="en">English</option>
                      <option value="es">Español (Spanish)</option>
                      <option value="zh">中文 (Chinese)</option>
                    </select>
                  </div>
                </div>

                {inviteError && (
                  <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                    <span>{inviteError}</span>
                  </div>
                )}

                <div className="flex justify-between items-center pt-2">
                  <span className="text-[11px] text-slate-500">
                    ⏱️ Automatically expires in <strong>7 days</strong> or as soon as submitted.
                  </span>
                  <button
                    type="submit"
                    disabled={isGeneratingInvite}
                    className="px-4 py-2 bg-[#1B2B5E] hover:bg-[#253975] text-white rounded-lg text-xs font-semibold shadow-sm transition disabled:opacity-50 flex items-center space-x-1.5"
                  >
                    {isGeneratingInvite ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin mr-1" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="w-3.5 h-3.5 mr-1" />
                        <span>Create 7-Day Link</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Newly Created Link Notification */}
              {newlyCreatedLink && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3">
                  <div className="flex items-center space-x-2 text-emerald-900 font-semibold text-xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>7-Day Invitation Link Created Successfully!</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      readOnly
                      value={newlyCreatedLink}
                      className="w-full text-xs font-mono bg-white px-3 py-2 rounded-lg border border-emerald-300 text-slate-800 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(newlyCreatedLink);
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2500);
                      }}
                      className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold flex items-center space-x-1 flex-shrink-0 transition"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={buildMailtoHref(newlyCreatedInvite || { link: newlyCreatedLink })}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-[#1B2B5E] hover:bg-[#253975] text-white rounded-lg text-xs font-semibold transition shadow-sm"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>
                        {newlyCreatedInvite?.parentEmail
                          ? `Email to ${newlyCreatedInvite.parentEmail}`
                          : 'Send via Email App'}
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        const msg = buildInviteMessage(newlyCreatedInvite || { link: newlyCreatedLink });
                        navigator.clipboard.writeText(msg);
                        setCopiedMessage(true);
                        setTimeout(() => setCopiedMessage(false), 2500);
                      }}
                      className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-white hover:bg-emerald-100/60 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-semibold transition"
                    >
                      {copiedMessage ? <Check className="w-3.5 h-3.5" /> : <MessageSquare className="w-3.5 h-3.5" />}
                      <span>{copiedMessage ? 'Message Copied!' : 'Copy SMS / Email Message'}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-emerald-800">
                    Parents can open this link directly without needing a staff account or password. It expires in 7 days or upon submission.
                  </p>
                </div>
              )}

              {/* History / Recent Invites */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider">
                    Recent Invitation Links
                  </h4>
                  <button
                    onClick={fetchInvites}
                    className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
                  >
                    <RefreshCw className={`w-3 h-3 ${isLoadingInvites ? 'animate-spin' : ''}`} />
                    <span>Refresh List</span>
                  </button>
                </div>

                <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 max-h-60 overflow-y-auto">
                  {parentInvites.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400">
                      No parent invitation links generated yet.
                    </div>
                  ) : (
                    parentInvites.map((inv) => {
                      const isExpired = new Date(inv.expiresAt) < new Date();
                      const statusBadge =
                        inv.status === 'used'
                          ? 'bg-blue-100 text-blue-800'
                          : inv.status === 'revoked'
                          ? 'bg-red-100 text-red-800'
                          : isExpired
                          ? 'bg-slate-200 text-slate-700'
                          : 'bg-emerald-100 text-emerald-800';

                      const statusLabel =
                        inv.status === 'used'
                          ? 'Submitted'
                          : inv.status === 'revoked'
                          ? 'Revoked'
                          : isExpired
                          ? 'Expired'
                          : 'Active';

                      const fullUrl = `${window.location.origin}/?invite=${inv.token}`;

                      return (
                        <div key={inv._id} className="p-3 hover:bg-slate-50 flex items-center justify-between text-xs transition">
                          <div className="space-y-0.5">
                            <div className="flex items-center space-x-2">
                              <span className="font-semibold text-slate-900">
                                {inv.childName ? `${inv.childName}` : (inv.parentName || 'Unnamed Intake')}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${statusBadge}`}>
                                {statusLabel}
                              </span>
                            </div>
                            <p className="text-slate-500 text-[11px]">
                              Parent: {inv.parentName || 'N/A'} {inv.parentEmail ? `(${inv.parentEmail})` : ''} • Created by {inv.createdByStaffName}
                            </p>
                            <p className="text-slate-400 text-[10px]">
                              Expires: {new Date(inv.expiresAt).toLocaleDateString()} at {new Date(inv.expiresAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>

                          <div className="flex items-center space-x-1.5 flex-shrink-0">
                            {inv.status === 'active' && !isExpired && (
                              <>
                                <a
                                  href={buildMailtoHref({
                                    link: fullUrl,
                                    parentName: inv.parentName,
                                    parentEmail: inv.parentEmail,
                                    childName: inv.childName,
                                  })}
                                  className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-md font-medium text-[11px] flex items-center space-x-1 transition"
                                  title="Open pre-filled email to send this link"
                                >
                                  <Mail className="w-3 h-3" />
                                  <span>Email</span>
                                </a>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(fullUrl);
                                    alert('Invite link copied to clipboard!');
                                  }}
                                  className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-medium text-[11px] flex items-center space-x-1 transition"
                                  title="Copy Link"
                                >
                                  <Copy className="w-3 h-3" />
                                  <span>Copy</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRevokeInvite(inv._id)}
                                  className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-md font-medium text-[11px] transition"
                                  title="Deactivate this link"
                                >
                                  Deactivate
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-6 py-3 flex justify-end">
              <button
                type="button"
                onClick={() => setIsInviteModalOpen(false)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-semibold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="text-xs text-slate-500 space-y-1">
              <p>Little Scholars Services • 23361 Madero. Ste. 105 Mission Viejo, CA 92691</p>
              <p>Ph.: (951) 268-0489 | info@scholars-services.org</p>
            </div>
            <button
              type="button"
              onClick={() => setIsBugModalOpen(true)}
              className="text-xs text-orange-600 hover:text-orange-700 transition underline underline-offset-2 flex items-center gap-1"
            >
              <AlertCircle className="w-3.5 h-3.5" />
              Report a Bug
            </button>
          </div>
        </div>
      </footer>

      <AppFooter />

      {/* Bug Report Modal */}
      <BugReportModal
        isOpen={isBugModalOpen}
        onClose={() => setIsBugModalOpen(false)}
        userRole={currentUser.role as 'staff' | 'parent'}
        userName={currentUser.name}
      />

      {/* Import Submissions Modal */}
      <ImportSubmissionsModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportComplete={fetchSubmissions}
      />
    </div>
  );
}
