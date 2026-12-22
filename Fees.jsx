import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { 
  CreditCard, 
  Download, 
  FileText, 
  CheckCircle, 
  Award, 
  Zap, 
  TrendingDown, 
  Coins, 
  ArrowRight,
  Printer,
  X,
  Sparkles,
  Leaf
} from 'lucide-react';

const Fees = () => {
  const { user, setUser, isOfflineMode } = useAuth();
  
  const [activePayment, setActivePayment] = useState(null);
  const [paymentsList, setPaymentsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatement, setSelectedStatement] = useState(null);
  const [showCertificate, setShowCertificate] = useState(false);
  const [showInvoice, setShowInvoice] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  useEffect(() => {
    const fetchBillingDetails = async () => {
      try {
        const activeRes = await api.get('/payment/active');
        if (activeRes.data.success) {
          setActivePayment(activeRes.data.payment);
        }

        const listRes = await api.get('/payment/history');
        if (listRes.data.success) {
          setPaymentsList(listRes.data.payments);
        }
      } catch (err) {
        console.warn('Backend offline, loading mock billing records.');
        // Set offline mock data
        const currentMonth = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
        const mockActive = {
          _id: 'bill-active-101',
          billingMonth: currentMonth,
          baseFee: 2000,
          energyGenerated: user?.totalElectricityGenerated || 9000,
          discountRate: 20,
          discountApplied: user?.discountEarned || 180,
          remainingAmount: user?.currentGymFees || 1820,
          paymentStatus: (user?.currentGymFees || 1820) === 0 ? 'Paid' : 'Pending',
          invoiceNumber: 'R2W-INV-300592',
          paymentDate: null
        };
        setActivePayment(mockActive);
        
        setPaymentsList([
          {
            _id: 'bill-past-101',
            billingMonth: 'April 2026',
            baseFee: 2000,
            energyGenerated: 7500,
            discountRate: 20,
            discountApplied: 150,
            amountPaid: 1850,
            remainingAmount: 0,
            paymentStatus: 'Paid',
            paymentDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
            invoiceNumber: 'R2W-INV-300481',
            certificateIssued: true
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchBillingDetails();
  }, [user]);

  const handleSettlePayment = async () => {
    if (!activePayment) return;
    setIsProcessingPayment(true);

    try {
      if (isOfflineMode) {
        // Handle mock payment
        setActivePayment(prev => ({
          ...prev,
          amountPaid: prev.remainingAmount,
          remainingAmount: 0,
          paymentStatus: 'Paid',
          paymentDate: new Date().toISOString()
        }));

        setUser(prev => ({
          ...prev,
          currentGymFees: 0,
          walletCredits: 0
        }));

        setPaymentsList(prev => [
          {
            ...activePayment,
            amountPaid: activePayment.remainingAmount,
            remainingAmount: 0,
            paymentStatus: 'Paid',
            paymentDate: new Date().toISOString()
          },
          ...prev
        ]);
        
        setIsProcessingPayment(false);
        return;
      }

      const res = await api.post('/payment/pay', { paymentId: activePayment._id });
      if (res.data.success) {
        // Refresh profile and billing
        const profileRes = await api.get('/auth/me');
        if (profileRes.data.success) setUser(profileRes.data.user);

        const activeRes = await api.get('/payment/active');
        if (activeRes.data.success) setActivePayment(activeRes.data.payment);

        const listRes = await api.get('/payment/history');
        if (listRes.data.success) setPaymentsList(listRes.data.payments);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const openInvoiceModal = (stmt) => {
    setSelectedStatement(stmt);
    setShowInvoice(true);
  };

  const openCertificateModal = (stmt) => {
    setSelectedStatement(stmt);
    setShowCertificate(true);
  };

  const printDocument = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Printable Invoice stylesheet (hides layout details during print) */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden;
          }
          #print-area, #print-area * {
            visibility: visible;
          }
          #print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white !important;
            color: black !important;
          }
          .print-hide {
            display: none !important;
          }
        }
      `}} />

      {/* Header Banner */}
      <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] p-5 rounded-2xl shadow-sm">
        <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-brand-neon" /> Smart Gym Fee Reduction System
        </h3>
        <p className="text-xs text-slate-500 dark:text-dark-muted">Automated discount settlement ledger calibrated with generated energy metrics</p>
      </div>

      {loading ? (
        <div className="p-12 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-neon mx-auto"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active Month Bill Statement */}
          <div className="lg:col-span-2 space-y-6">
            {activePayment && (
              <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-6 shadow-sm relative overflow-hidden">
                {/* Neon status tag */}
                <div className={`absolute top-0 right-0 px-5 py-2.5 rounded-bl-2xl text-[10px] font-black uppercase tracking-wider ${
                  activePayment.paymentStatus === 'Paid'
                    ? 'bg-brand-neon/15 text-brand-neon border-l border-b border-brand-neon/25'
                    : 'bg-yellow-500/10 text-yellow-500 border-l border-b border-yellow-500/25 animate-pulse'
                }`}>
                  {activePayment.paymentStatus}
                </div>

                <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4">
                  Active Invoice Statement — {activePayment.billingMonth}
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-b border-slate-200 dark:border-[#1E2D4A]">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Standard Gym Fee</span>
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-200">₹{activePayment.baseFee}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Generated Electricity</span>
                    <span className="text-sm font-bold text-brand-neon">
                      {activePayment.energyGenerated >= 1000 
                        ? `${(activePayment.energyGenerated / 1000).toFixed(2)} kWh` 
                        : `${Math.round(activePayment.energyGenerated)} Wh`}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Applied Discount</span>
                    <span className="text-sm font-bold text-brand-neon flex items-center gap-1">
                      <TrendingDown className="w-4 h-4 text-brand-neon" /> -₹{Math.round(activePayment.discountApplied)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Remaining Due</span>
                    <span className="text-base font-black text-slate-800 dark:text-white">₹{Math.round(activePayment.remainingAmount)}</span>
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">Statement Code: {activePayment.invoiceNumber}</span>
                    <span className="text-[10px] text-slate-400 font-semibold block">Conversion Calibration: 1 kWh = ₹20</span>
                  </div>

                  <div className="flex gap-3 self-stretch sm:self-auto">
                    <button
                      onClick={() => openInvoiceModal(activePayment)}
                      className="flex-1 sm:flex-none py-2.5 px-4 rounded-xl text-xs font-bold border border-slate-300 dark:border-[#1E2D4A] hover:bg-[#121B2E] text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <FileText className="w-4 h-4" />
                      <span>View Invoice</span>
                    </button>

                    {activePayment.paymentStatus !== 'Paid' ? (
                      <button
                        onClick={handleSettlePayment}
                        disabled={isProcessingPayment}
                        className="flex-1 sm:flex-none py-2.5 px-6 bg-brand-neon hover:shadow-neon-glow text-dark-bg text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all disabled:opacity-50"
                      >
                        <CreditCard className="w-4 h-4 text-dark-bg" />
                        <span>{isProcessingPayment ? 'Processing...' : 'Settle Fees'}</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => openCertificateModal(activePayment)}
                        className="flex-1 sm:flex-none py-2.5 px-6 bg-brand-neon/15 hover:bg-brand-neon/20 border border-brand-neon/25 text-brand-neon text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Award className="w-4 h-4 text-brand-neon" />
                        <span>Eco Certificate</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Past Invoices List */}
            <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] rounded-2xl p-5 shadow-sm space-y-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white">Settled Statement Logs</h4>
              
              {paymentsList.filter(p => p._id !== activePayment?._id).length === 0 ? (
                <p className="text-xs text-slate-400 dark:text-dark-muted py-2">No historical statements registered yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-[#1E2D4A]">
                  {paymentsList.filter(p => p._id !== activePayment?._id).map((p) => (
                    <div key={p._id} className="flex justify-between items-center py-3">
                      <div>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block">{p.billingMonth}</span>
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">Invoice: {p.invoiceNumber}</span>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-xs font-black text-slate-700 dark:text-slate-200 block">₹{p.amountPaid || p.baseFee - p.discountApplied} paid</span>
                          <span className="text-[9px] text-brand-neon font-semibold uppercase">Discount: ₹{Math.round(p.discountApplied)}</span>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => openInvoiceModal(p)}
                            className="p-2 rounded-lg bg-slate-100 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-slate-600 dark:text-slate-300 hover:text-brand-neon transition-colors"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openCertificateModal(p)}
                            className="p-2 rounded-lg bg-slate-100 dark:bg-[#121B2E] border border-slate-200 dark:border-[#1E2D4A] text-slate-600 dark:text-slate-300 hover:text-brand-neon transition-colors"
                          >
                            <Award className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Reward Badges / Contribution Stats */}
          <div className="space-y-6">
            <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] p-5 rounded-2xl shadow-sm space-y-4">
              <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <Coins className="w-4.5 h-4.5 text-brand-neon" /> Eco Rewards Engine
              </h4>
              <p className="text-xs text-slate-400 dark:text-dark-muted leading-relaxed">
                Rep2Watt converts each Watt-hour of workout energy generated by member musculature directly into wallet credits.
              </p>

              <div className="border-t border-slate-200 dark:border-[#1E2D4A] pt-4 space-y-3.5">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-brand-neon/10 flex items-center justify-center border border-brand-neon/20 flex-shrink-0 text-brand-neon font-black text-xs">
                    ₹
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300">₹20 Conversion Rate</h5>
                    <p className="text-[10px] text-slate-400 leading-normal">Every 1 kWh of flywheel generator output yields ₹20 credit directly to your ledger.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20 flex-shrink-0 text-cyan-400 font-black text-xs">
                    XP
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300">1 Wh = 2 Eco Points</h5>
                    <p className="text-[10px] text-slate-400 leading-normal">Gain rank experience points to level up athletic badges and unlock rewards.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Modal Overlay */}
      {showInvoice && selectedStatement && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 print-hide">
          <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl relative animate-zoomIn">
            <button 
              onClick={() => setShowInvoice(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Printable Area */}
            <div id="print-area" className="p-8 space-y-6 text-slate-800 bg-white">
              {/* Header */}
              <div className="flex justify-between items-start border-b border-slate-200 pb-6">
                <div>
                  <h1 className="text-2xl font-black text-slate-800 flex items-center gap-1.5">
                    REP<span className="text-emerald-500">2</span>WATT GYM
                  </h1>
                  <p className="text-xs text-slate-500">Flywheel Smart Energy IoT Campus</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-500 uppercase bg-emerald-50 px-2.5 py-1 rounded">
                    Invoice settled
                  </span>
                  <p className="text-xs text-slate-500 mt-2 font-mono">{selectedStatement.invoiceNumber}</p>
                </div>
              </div>

              {/* Bill Split Details */}
              <div className="grid grid-cols-2 gap-6 text-xs">
                <div>
                  <h5 className="font-bold text-slate-500 uppercase mb-1">Billed To</h5>
                  <p className="font-bold text-slate-800">{user?.name}</p>
                  <p className="text-slate-500">ID: {user?.membershipId}</p>
                  <p className="text-slate-500">Tier: {user?.membershipPlan}</p>
                </div>
                <div className="text-right">
                  <h5 className="font-bold text-slate-500 uppercase mb-1">Billing Month</h5>
                  <p className="font-bold text-slate-800">{selectedStatement.billingMonth}</p>
                  <p className="text-slate-500">Payment Date: {selectedStatement.paymentDate ? new Date(selectedStatement.paymentDate).toLocaleDateString() : 'Pending'}</p>
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full text-left border-collapse text-xs mt-4">
                <thead>
                  <tr className="bg-slate-100 text-slate-600 font-bold border-b border-slate-200">
                    <th className="p-3">Item Description</th>
                    <th className="p-3 text-right">Standard Fee</th>
                    <th className="p-3 text-right">Watt Yield</th>
                    <th className="p-3 text-right">Credit Applied</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr className="text-slate-700">
                    <td className="p-3 font-semibold">Monthly Gym Membership Fee ({selectedStatement.billingMonth})</td>
                    <td className="p-3 text-right">₹{selectedStatement.baseFee}.00</td>
                    <td className="p-3 text-right">
                      {selectedStatement.energyGenerated >= 1000 
                        ? `${(selectedStatement.energyGenerated/1000).toFixed(2)} kWh` 
                        : `${Math.round(selectedStatement.energyGenerated)} Wh`}
                    </td>
                    <td className="p-3 text-right text-emerald-600 font-bold">-₹{Math.round(selectedStatement.discountApplied)}.00</td>
                  </tr>
                </tbody>
              </table>

              {/* Final totals */}
              <div className="border-t border-slate-200 pt-4 flex justify-between items-center">
                <div className="text-[10px] text-slate-400 max-w-sm">
                  *This invoice represents automated discount credits earned via mechanical energy generation.
                </div>
                <div className="text-right space-y-1">
                  <div className="text-xs font-bold text-slate-500">Amount Paid</div>
                  <div className="text-xl font-black text-slate-800">
                    ₹{selectedStatement.paymentStatus === 'Paid' ? selectedStatement.amountPaid || selectedStatement.baseFee - selectedStatement.discountApplied : selectedStatement.remainingAmount}.00
                  </div>
                </div>
              </div>
            </div>

            {/* Print Action Triggers */}
            <div className="p-6 border-t border-slate-200 dark:border-[#1E2D4A] flex justify-end gap-3.5 bg-slate-100/50 dark:bg-[#121B2E]/40">
              <button 
                onClick={printDocument}
                className="py-2.5 px-5 bg-brand-neon hover:shadow-neon-glow text-dark-bg text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all"
              >
                <Printer className="w-4 h-4 text-dark-bg" />
                <span>Print Document</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Certificate Modal Overlay */}
      {showCertificate && selectedStatement && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 print-hide">
          <div className="glass-card border border-slate-200 dark:border-[#1E2D4A] w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl relative animate-zoomIn">
            <button 
              onClick={() => setShowCertificate(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Certificate Print Area */}
            <div id="print-area" className="p-10 text-center relative border-[12px] border-emerald-500/20 bg-slate-900 text-white min-h-[500px] flex flex-col justify-between">
              
              {/* Background watermark icon */}
              <Leaf className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 text-emerald-500/5 pointer-events-none" />

              {/* Top Details */}
              <div className="flex justify-between items-center border-b border-emerald-500/20 pb-4">
                <span className="text-[9px] font-black tracking-widest text-emerald-400 uppercase">REP2WATT GREEN SYSTEM</span>
                <span className="text-[9px] font-mono text-emerald-400">{selectedStatement.invoiceNumber}</span>
              </div>

              {/* Title */}
              <div className="space-y-2 mt-6 relative z-10">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30 shadow-neon-glow mx-auto">
                  <Award className="w-7 h-7 text-emerald-400" />
                </div>
                <h1 className="text-xl sm:text-2xl font-black uppercase tracking-wider text-white">
                  Certificate of Green Contribution
                </h1>
                <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                  Awarded to members who successfully generate renewable energy via physical exercise and reduce standard grid carbon loads.
                </p>
              </div>

              {/* Award Details */}
              <div className="my-8 relative z-10 space-y-4">
                <div>
                  <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">ECO ATHLETE</span>
                  <h2 className="text-2xl font-extrabold text-white mt-1">{user?.name}</h2>
                </div>

                <p className="text-xs text-slate-300 max-w-lg mx-auto leading-relaxed">
                  Has successfully generated a total of{' '}
                  <span className="text-emerald-400 font-black">
                    {selectedStatement.energyGenerated >= 1000 
                      ? `${(selectedStatement.energyGenerated/1000).toFixed(2)} kWh` 
                      : `${Math.round(selectedStatement.energyGenerated)} Wh`}
                  </span>{' '}
                  of clean electricity on the Machine dynamo stations, saving a calculated{' '}
                  <span className="text-emerald-400 font-black">
                    {parseFloat((selectedStatement.energyGenerated * 0.0008).toFixed(3))} kg
                  </span>{' '}
                  of carbon emissions during the billing cycle ending{' '}
                  <span className="font-bold text-white">{selectedStatement.billingMonth}</span>.
                </p>
              </div>

              {/* Footer Signatures */}
              <div className="border-t border-emerald-500/20 pt-6 flex justify-between items-end relative z-10 text-left">
                <div>
                  <Sparkles className="w-5 h-5 text-emerald-400 mb-1" />
                  <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">Rank Achievement</span>
                  <span className="text-xs font-semibold text-white">{user?.badgeLevel || 'Eco Trainee'}</span>
                </div>
                
                <div className="text-right">
                  <div className="h-8 flex items-end justify-end mb-1">
                    {/* Simulated vector signature line */}
                    <span className="w-24 border-b border-slate-500 border-dashed block"></span>
                  </div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Campus Auditor</span>
                  <span className="text-[10px] text-slate-500">Dr. Sarah Vance</span>
                </div>
              </div>
            </div>

            {/* Certificate Print trigger */}
            <div className="p-6 border-t border-slate-200 dark:border-[#1E2D4A] flex justify-end gap-3.5 bg-slate-100/50 dark:bg-[#121B2E]/40">
              <button 
                onClick={printDocument}
                className="py-2.5 px-5 bg-brand-neon hover:shadow-neon-glow text-dark-bg text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all"
              >
                <Printer className="w-4 h-4 text-dark-bg" />
                <span>Print Certificate</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Fees;
