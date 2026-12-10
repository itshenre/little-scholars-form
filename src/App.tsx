import { useState, useEffect } from 'react';
import { FormWizard } from './components/FormWizard';
import { StaffDashboard, type StaffUser } from './components/StaffDashboard';
import { installSessionGuard, fetchSessionUser } from './lib/session';
import './App.css';

function App() {
  // Check if URL has ?invite=... or ?token=...
  const [inviteToken] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('invite') || params.get('token') || null;
    }
    return null;
  });

  const [parentInvite, setParentInvite] = useState<any>(null);
  const [existingSubmission, setExistingSubmission] = useState<any>(null);
  const [editingSubmission, setEditingSubmission] = useState<any>(null);
  const [inviteLoading, setInviteLoading] = useState<boolean>(Boolean(inviteToken));
  const [inviteError, setInviteError] = useState<string>('');

  // Validate invite token if present
  useEffect(() => {
    if (!inviteToken) return;

    let isMounted = true;
    (async () => {
      try {
        setInviteLoading(true);
        const res = await fetch(`/api/parent-invites?token=${encodeURIComponent(inviteToken)}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'This intake invitation link is invalid or has expired.');
        }

        if (isMounted) {
          setParentInvite(data.invite);
          if (data.existingSubmission) {
            setExistingSubmission(data.existingSubmission);
          }
        }
      } catch (err: any) {
        if (isMounted) {
          setInviteError(err.message || 'Unable to verify invitation link.');
        }
      } finally {
        if (isMounted) {
          setInviteLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [inviteToken]);

  // Check if staff user is currently logged in
  const [currentUser, setCurrentUser] = useState<StaffUser | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('ls_staff_user');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return null;
        }
      }
    }
    return null;
  });

  const [currentView, setCurrentView] = useState<'form' | 'staff'>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      const search = window.location.search.toLowerCase();
      if (path === '/staff' || path === '/admin' || search.includes('staff') || search.includes('admin')) {
        return 'staff';
      }
    }
    return 'staff';
  });

  useEffect(() => {
    const handlePopState = () => {
      const p = window.location.pathname.toLowerCase();
      if (p === '/staff' || p === '/admin') {
        setCurrentView('staff');
      } else {
        setCurrentView('form');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToStaff = () => {
    window.history.pushState({}, '', '/staff');
    setCurrentView('staff');
  };

  const navigateToForm = () => {
    window.history.pushState({}, '', '/');
    setCurrentView('form');
  };

  const handleUserLogin = (user: StaffUser) => {
    setCurrentUser(user);
    sessionStorage.setItem('ls_staff_user', JSON.stringify(user));
  };

  const handleUserLogout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem('ls_staff_user');
    setCurrentView('staff');
  };

  // The server decides who is signed in. On load, confirm the remembered user
  // still has a valid session (and pick up any role change); if any API call
  // later reports the session is gone, return to the login screen.
  useEffect(() => {
    if (inviteToken) return; // parents on an invite link never have a staff session
    installSessionGuard(() => {
      setCurrentUser(null);
      sessionStorage.removeItem('ls_staff_user');
      setCurrentView('staff');
    });

    if (!sessionStorage.getItem('ls_staff_user')) return;
    let isMounted = true;
    fetchSessionUser<StaffUser>().then((user) => {
      if (!isMounted) return;
      if (user) {
        setCurrentUser(user);
        sessionStorage.setItem('ls_staff_user', JSON.stringify(user));
      } else {
        setCurrentUser(null);
        sessionStorage.removeItem('ls_staff_user');
      }
    });
    return () => {
      isMounted = false;
    };
  }, [inviteToken]);

  // If loading a parent invite
  if (inviteLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-lg border border-slate-200 space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <h3 className="font-bold text-slate-800 text-lg">Validating Intake Invitation</h3>
          <p className="text-xs text-slate-500">Connecting securely to Little Scholars Services...</p>
        </div>
      </div>
    );
  }

  // If invite token error (expired or invalid)
  if (inviteToken && inviteError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 max-w-lg w-full text-center shadow-xl border border-red-200 space-y-4">
          <div className="w-14 h-14 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
            !
          </div>
          <h2 className="text-xl font-bold text-slate-900">Invitation Link Expired or Invalid</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{inviteError}</p>
          <div className="p-3.5 bg-slate-50 rounded-xl text-xs text-slate-600 border border-slate-200">
            For security, remote intake links expire after 7 days or after being submitted. Please contact our clinic at <strong>(951) 268-0489</strong> or email <strong>info@scholars-services.org</strong> to request a fresh invitation link.
          </div>
        </div>
      </div>
    );
  }

  // If validated parent invite is present, render FormWizard directly for the parent
  if (parentInvite) {
    return (
      <div className="min-h-screen bg-slate-50">
        <FormWizard parentInvite={parentInvite} initialSubmission={existingSubmission} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* If not logged in, prompt for Staff Login */}
      {!currentUser ? (
        <StaffDashboard
          onReturnToForm={navigateToForm}
          currentUser={null}
          onUserLogin={handleUserLogin}
          onUserLogout={handleUserLogout}
        />
      ) : currentView === 'form' ? (
        <FormWizard
          currentUser={currentUser}
          initialSubmission={editingSubmission}
          onBackToDashboard={() => {
            setEditingSubmission(null);
            navigateToStaff();
          }}
          onOpenStaff={() => {
            setEditingSubmission(null);
            navigateToStaff();
          }}
        />
      ) : (
        <StaffDashboard
          onReturnToForm={() => {
            setEditingSubmission(null);
            navigateToForm();
          }}
          onEditSubmission={(sub) => {
            setEditingSubmission(sub);
            navigateToForm();
          }}
          currentUser={currentUser}
          onUserLogin={handleUserLogin}
          onUserLogout={handleUserLogout}
        />
      )}
    </div>
  );
}

export default App;
