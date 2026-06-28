import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import { useTransactions } from './features/transactions/useTransactions';
import { useGeminiParser } from './features/ai-coach/useGeminiParser';
import { BalanceCard } from './features/dashboard/BalanceCard';
import { ExpenseMapCard } from './features/dashboard/ExpenseMapCard';
import { VibeMeterCard } from './features/dashboard/VibeMeterCard';
import { TransactionList } from './features/transactions/TransactionList';
import { AddTransactionForm } from './features/transactions/AddTransactionForm';
import { AICoachVisualizer } from './features/ai-coach/AICoachVisualizer';
import { LoginPage } from './features/auth/LoginPage';
import { OnboardingScreen } from './features/onboarding/OnboardingScreen';
import { WalletPage } from './features/wallet/WalletPage';
import { StatsPage } from './features/stats/StatsPage';
import { ProfilePage } from './features/profile/ProfilePage';

type Tab = 'dashboard' | 'wallet' | 'stats' | 'profile';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  
  // Track if user skipped onboarding
  const [hasSkippedOnboarding, setHasSkippedOnboarding] = useState(() => {
    return localStorage.getItem('spesa_has_skipped_onboarding') === 'true';
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
        setUserId(user.uid);
      } else {
        setIsAuthenticated(false);
        setUserId(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const { transactions, addTransaction, deleteTransaction, clearAllTransactions, totals, isLoading: isLoadingTransactions } = useTransactions(userId);
  const { parseText, isOnline, toggleOnline, isLoadingKey } = useGeminiParser();
  
  const [isLoading, setIsLoading] = useState(false);
  const [aiCoachComment, setAiCoachComment] = useState("Kopi mulu, inget tabungan masa depan tinggal tipis! ☕️📉");
  const [aiCoachVibe, setAiCoachVibe] = useState("AI Vibe Check");

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  const handleAddTransaction = async (text: string) => {
    setIsLoading(true);
    try {
      const result = await parseText(text);
      addTransaction({
        type: result.type,
        description: result.description,
        amount: result.amount,
        category: result.category,
        vibe_check: result.vibe_check,
        ai_comment: result.ai_comment
      });
      setAiCoachComment(result.ai_comment);
      setAiCoachVibe(result.vibe_check);
    } catch (error) {
      console.error("[SPESA_ERROR] Failed to add transaction:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOnboardingSave = async (amount: number) => {
    setIsLoading(true);
    try {
      await addTransaction({
        type: 'income',
        description: 'Modal Awal / Saldo Utama',
        amount: amount,
        category: 'Income',
        vibe_check: 'Fresh Start',
        ai_comment: 'Bagus! Saldo awal sudah terekam. Mari mulai perjalanan finansialmu dengan bijak.'
      });
      setHasSkippedOnboarding(true);
      localStorage.setItem('spesa_has_skipped_onboarding', 'true');
    } catch (error) {
      console.error('Failed to save onboarding balance:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOnboardingSkip = () => {
    setHasSkippedOnboarding(true);
    localStorage.setItem('spesa_has_skipped_onboarding', 'true');
  };

  const showOnboarding = !isLoadingTransactions && transactions.length === 0 && !hasSkippedOnboarding;

  const renderContent = () => {
    switch (activeTab) {
      case 'wallet':
        return <WalletPage totalBalance={totals.totalBalance} />;
      case 'stats':
        return (
          <StatsPage 
            categoryExpense={totals.categoryExpense}
            totalExpense={totals.totalExpense}
            totalIncome={totals.totalIncome}
            totalBalance={totals.totalBalance}
            transactions={transactions}
          />
        );
      case 'profile':
        return (
          <ProfilePage 
            userEmail={auth.currentUser?.email || null} 
            onClearData={clearAllTransactions} 
          />
        );
      case 'dashboard':
      default:
        return (
          <div className="grid grid-cols-4 md:grid-cols-12 gap-gutter">
            <BalanceCard totalBalance={totals.totalBalance} />
            <ExpenseMapCard categoryExpense={totals.categoryExpense} totalExpense={totals.totalExpense} totalIncome={totals.totalIncome} />
            <VibeMeterCard 
              totalBalance={totals.totalBalance} 
              totalIncome={totals.totalIncome}
              totalExpense={totals.totalExpense}
              transactions={transactions}
            />
            <AICoachVisualizer 
              comment={aiCoachComment}
              vibe={aiCoachVibe}
              isOnline={isOnline}
              isLoading={isLoading}
              isLoadingKey={isLoadingKey}
            />
            <TransactionList transactions={transactions} onDelete={deleteTransaction} />
          </div>
        );
    }
  };

  return (
    <>
      {showOnboarding && (
        <OnboardingScreen onSave={handleOnboardingSave} onSkip={handleOnboardingSkip} isLoading={isLoading} />
      )}

      {/* TopAppBar */}
      <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-xl border-b border-white/10 shadow-sm flex justify-between items-center px-gutter py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-container overflow-hidden border border-white/10 flex items-center justify-center">
            {auth.currentUser?.photoURL ? (
              <img alt="User Profile" className="w-full h-full object-cover" src={auth.currentUser.photoURL}/>
            ) : (
              <span className="material-symbols-outlined text-primary">person</span>
            )}
          </div>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary tracking-tighter">Spesa AI</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 mr-2">
            <label className="text-[10px] uppercase tracking-widest text-on-surface-variant font-label-sm hidden sm:block">AI {isOnline ? 'On' : 'Off'}</label>
            <div className="relative inline-block w-10 align-middle select-none transition duration-200 ease-in">
              <input 
                type="checkbox" 
                id="toggle" 
                checked={isOnline} 
                onChange={toggleOnline} 
                disabled={isLoadingKey}
                className="toggle-checkbox absolute block w-5 h-5 rounded-full bg-white border-4 appearance-none cursor-pointer border-surface-container-high disabled:opacity-50"
              />
              <label 
                htmlFor="toggle" 
                className={`toggle-label block overflow-hidden h-5 rounded-full cursor-pointer ${isOnline ? 'bg-primary' : 'bg-surface-variant'}`}
              ></label>
            </div>
          </div>
          <button className="p-2 text-on-surface-variant hover:bg-surface-container-high/50 transition-colors active:scale-95 duration-200 rounded-full">
            <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 0"}}>settings</span>
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-container-max mx-auto px-gutter pt-28 pb-40 overflow-y-auto min-h-screen">
        {renderContent()}
      </main>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 w-full h-[100px] md:h-[120px] rounded-t-3xl bg-surface-container-lowest/80 backdrop-blur-2xl border-t border-white/10 shadow-[0_-8px_32px_rgba(0,0,0,0.3)] flex justify-around items-start pt-4 px-4 sm:px-8 z-40">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center p-3 transition-all active:scale-90 duration-300 ${activeTab === 'dashboard' ? 'bg-primary-container text-on-primary-container rounded-full shadow-[0_0_15px_rgba(78,222,163,0.4)]' : 'text-on-surface-variant/70 hover:text-primary'}`}
        >
          <span className="material-symbols-outlined" style={{fontVariationSettings: `'FILL' ${activeTab === 'dashboard' ? 1 : 0}`}}>dashboard</span>
        </button>
        <button 
          onClick={() => setActiveTab('wallet')}
          className={`flex flex-col items-center p-3 transition-all active:scale-90 duration-300 ${activeTab === 'wallet' ? 'bg-primary-container text-on-primary-container rounded-full shadow-[0_0_15px_rgba(78,222,163,0.4)]' : 'text-on-surface-variant/70 hover:text-primary'}`}
        >
          <span className="material-symbols-outlined" style={{fontVariationSettings: `'FILL' ${activeTab === 'wallet' ? 1 : 0}`}}>account_balance_wallet</span>
        </button>
        <button 
          onClick={() => setActiveTab('stats')}
          className={`flex flex-col items-center p-3 transition-all active:scale-90 duration-300 ${activeTab === 'stats' ? 'bg-primary-container text-on-primary-container rounded-full shadow-[0_0_15px_rgba(78,222,163,0.4)]' : 'text-on-surface-variant/70 hover:text-primary'}`}
        >
          <span className="material-symbols-outlined" style={{fontVariationSettings: `'FILL' ${activeTab === 'stats' ? 1 : 0}`}}>insights</span>
        </button>
        <button 
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center p-3 transition-all active:scale-90 duration-300 ${activeTab === 'profile' ? 'bg-primary-container text-on-primary-container rounded-full shadow-[0_0_15px_rgba(78,222,163,0.4)]' : 'text-on-surface-variant/70 hover:text-primary'}`}
        >
          <span className="material-symbols-outlined" style={{fontVariationSettings: `'FILL' ${activeTab === 'profile' ? 1 : 0}`}}>person</span>
        </button>
      </nav>

      {/* Dynamic Floating Input - Only show on Dashboard */}
      {activeTab === 'dashboard' && (
        <div className="fixed bottom-32 md:bottom-8 left-0 right-0 px-gutter z-50 flex justify-center pointer-events-none">
          <AddTransactionForm 
            onSubmit={handleAddTransaction} 
            isLoading={isLoading} 
          />
        </div>
      )}
    </>
  );
}

export default App;
