interface WalletPageProps {
  totalBalance: number;
}

export function WalletPage({ totalBalance }: WalletPageProps) {
  return (
    <div className="w-full flex flex-col gap-6 animate-in slide-in-from-bottom-8 fade-in duration-500 pb-20">
      <div className="card-glass p-8 flex flex-col gap-2 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl rounded-full -mr-10 -mt-10 pointer-events-none"></div>
        <p className="text-body-md text-on-surface-variant uppercase tracking-widest font-bold">Total Wealth</p>
        <h2 className="text-display-md text-primary font-bold tracking-tight">
          Rp {totalBalance.toLocaleString('id-ID')}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Mock Data for Wallets */}
        <div className="card-glass p-6 flex items-center justify-between hover:border-primary/50 transition-colors cursor-pointer group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-on-surface group-hover:text-primary transition-colors">
              <span className="material-symbols-outlined">account_balance</span>
            </div>
            <div>
              <h3 className="font-bold text-title-md text-on-surface">Bank BCA</h3>
              <p className="text-body-sm text-on-surface-variant">Main Account</p>
            </div>
          </div>
          <p className="font-bold text-on-surface">Rp {(totalBalance * 0.7).toLocaleString('id-ID')}</p>
        </div>

        <div className="card-glass p-6 flex items-center justify-between hover:border-primary/50 transition-colors cursor-pointer group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-on-surface group-hover:text-primary transition-colors">
              <span className="material-symbols-outlined">payments</span>
            </div>
            <div>
              <h3 className="font-bold text-title-md text-on-surface">Gopay</h3>
              <p className="text-body-sm text-on-surface-variant">E-Wallet</p>
            </div>
          </div>
          <p className="font-bold text-on-surface">Rp {(totalBalance * 0.2).toLocaleString('id-ID')}</p>
        </div>

        <div className="card-glass p-6 flex items-center justify-between hover:border-primary/50 transition-colors cursor-pointer group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-on-surface group-hover:text-primary transition-colors">
              <span className="material-symbols-outlined">wallet</span>
            </div>
            <div>
              <h3 className="font-bold text-title-md text-on-surface">Uang Tunai</h3>
              <p className="text-body-sm text-on-surface-variant">Cash</p>
            </div>
          </div>
          <p className="font-bold text-on-surface">Rp {(totalBalance * 0.1).toLocaleString('id-ID')}</p>
        </div>
      </div>
      
      <button className="w-full py-4 mt-4 rounded-xl border border-dashed border-white/20 text-on-surface-variant hover:text-primary hover:border-primary/50 transition-all flex items-center justify-center gap-2">
        <span className="material-symbols-outlined">add</span>
        Add New Wallet
      </button>
    </div>
  );
}
