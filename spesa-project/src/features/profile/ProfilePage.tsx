import { useState } from 'react';
import { auth } from '../../lib/firebase';
import { signOut } from 'firebase/auth';

interface ProfilePageProps {
  onClearData: () => Promise<void>;
  userEmail: string | null;
}

export function ProfilePage({ onClearData, userEmail }: ProfilePageProps) {
  const [isClearing, setIsClearing] = useState(false);
  const [confirmStep, setConfirmStep] = useState(0);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const handleClearDataClick = async () => {
    if (confirmStep === 0) {
      setConfirmStep(1);
    } else if (confirmStep === 1) {
      setConfirmStep(2);
    } else if (confirmStep === 2) {
      setIsClearing(true);
      await onClearData();
      setIsClearing(false);
      setConfirmStep(0);
    }
  };

  const cancelClear = () => {
    setConfirmStep(0);
  };

  return (
    <div className="w-full flex flex-col gap-6 animate-in slide-in-from-bottom-8 fade-in duration-500 pb-20">
      <div className="card-glass p-8 flex flex-col items-center justify-center text-center">
        <div className="w-24 h-24 rounded-full bg-surface-container-high border-4 border-primary/20 overflow-hidden flex items-center justify-center shadow-[0_0_20px_rgba(78,222,163,0.3)] mb-4">
           {auth.currentUser?.photoURL ? (
             <img src={auth.currentUser.photoURL} alt="Profile" className="w-full h-full object-cover" />
           ) : (
             <span className="material-symbols-outlined text-5xl text-primary" style={{fontVariationSettings: "'FILL' 1"}}>person</span>
           )}
        </div>
        <h2 className="text-title-lg text-primary font-bold mb-1">
          {auth.currentUser?.displayName || 'Spesa User'}
        </h2>
        <p className="text-body-md text-on-surface-variant">
          {userEmail || 'No Email Registered'}
        </p>
      </div>

      <div className="card-glass p-6 flex flex-col gap-4">
        <h3 className="text-title-md font-bold text-on-surface mb-2">Account Actions</h3>
        
        <button 
          onClick={handleLogout}
          className="w-full py-4 rounded-xl bg-surface-container border border-white/5 text-on-surface hover:bg-surface-container-high hover:border-white/10 transition-all duration-300 flex items-center justify-center gap-2 font-bold active:scale-95"
        >
          <span className="material-symbols-outlined">logout</span>
          Logout
        </button>

        <div className="relative overflow-hidden rounded-xl">
          {confirmStep === 0 ? (
            <button 
              onClick={handleClearDataClick}
              className="w-full py-4 bg-error/10 border border-error/20 text-error hover:bg-error/20 transition-all duration-300 flex items-center justify-center gap-2 font-bold active:scale-95"
            >
              <span className="material-symbols-outlined">delete_forever</span>
              Clear All My Data
            </button>
          ) : (
            <div className="w-full bg-error/20 border border-error/50 p-4 flex flex-col items-center justify-center gap-3 animate-in fade-in zoom-in-95 duration-200">
              <p className="text-error font-bold text-center">
                {confirmStep === 1 
                  ? "Are you sure? This will delete ALL transactions!" 
                  : "FINAL WARNING! This action CANNOT be undone. Proceed?"}
              </p>
              <div className="flex gap-2 w-full">
                <button 
                  onClick={cancelClear}
                  disabled={isClearing}
                  className="flex-1 py-3 bg-surface text-on-surface rounded-lg font-bold hover:bg-surface-variant transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleClearDataClick}
                  disabled={isClearing}
                  className="flex-1 py-3 bg-error text-on-error rounded-lg font-bold hover:bg-error/80 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isClearing ? (
                    <span className="material-symbols-outlined animate-spin">sync</span>
                  ) : (
                    <>
                      <span className="material-symbols-outlined">warning</span>
                      {confirmStep === 1 ? 'Yes, I am sure' : 'DELETE EVERYTHING'}
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
