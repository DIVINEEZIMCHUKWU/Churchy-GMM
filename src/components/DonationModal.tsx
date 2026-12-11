import React, { useState } from 'react';
import { DonationRecord, Language } from '../types';
import { fullTivTranslations } from '../lib/localize';
import { submitDonation } from '../lib/api';
import { GGMILogo } from './GGMILogo';
import {
  X,
  HeartHandshake,
  Building2,
  Smartphone,
  Copy,
  Check,
  CheckCircle2,
  Printer,
  ShieldCheck,
  ArrowRight,
  ChevronLeft,
} from 'lucide-react';

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLanguage?: Language;
  onDonationAdded?: (donation: DonationRecord) => void;
}

type PaymentGateway = 'bank' | 'ussd';

export const DonationModal: React.FC<DonationModalProps> = ({
  isOpen,
  onClose,
  currentLanguage = 'English',
  onDonationAdded,
}) => {
  const [step, setStep] = useState<'amount' | 'method' | 'checkout' | 'receipt'>('amount');

  const [formData, setFormData] = useState<Partial<DonationRecord>>({
    donorName: '',
    email: '',
    phone: '',
    amount: 10000,
    currency: 'NGN',
    designation: 'General Missions',
    paymentMethod: 'Bank Transfer',
  });

  const [selectedGateway, setSelectedGateway] = useState<PaymentGateway>('bank');
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [donationReceipt, setDonationReceipt] = useState<DonationRecord | null>(null);

  if (!isOpen) return null;

  const isTiv = currentLanguage === 'Tiv';
  const tv = fullTivTranslations;

  const presetAmounts = [5000, 10000, 25000, 50000, 100000, 250000];

  const bankAccounts = [
    {
      bank: 'United Bank for Africa (UBA)',
      accountName: 'Global Gospel Missions Initiative',
      accountNumber: '1029754091',
      currency: 'NGN (Naira)',
      ussdHint: '*919#',
    },
    {
      bank: 'Zenith Bank',
      accountName: 'Global Gospel Missions Initiative',
      accountNumber: '1015882910',
      currency: 'NGN (Naira)',
      ussdHint: '*966#',
    },
    {
      bank: 'Guaranty Trust Bank (GTB)',
      accountName: 'Global Gospel Missions Initiative',
      accountNumber: '0123987654',
      currency: 'NGN (Naira)',
      ussdHint: '*737#',
    },
    {
      bank: 'First Bank of Nigeria',
      accountName: 'Global Gospel Missions Initiative',
      accountNumber: '2034567890',
      currency: 'USD (Domiciliary)',
      ussdHint: '*894#',
    },
  ];

  const handleCopy = (accNum: string) => {
    navigator.clipboard.writeText(accNum);
    setCopiedAccount(accNum);
    setTimeout(() => setCopiedAccount(null), 2500);
  };

  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!formData.donorName?.trim() || !formData.amount || formData.amount <= 0) {
      setError(
        isTiv
          ? tv.donErrRequired
          : 'Donor Name and Amount are required.'
      );
      return;
    }

    setLoading(true);
    try {
      const methodLabel: DonationRecord['paymentMethod'] =
        selectedGateway === 'ussd' ? 'USSD' : 'Bank Transfer';

      const record = await submitDonation({
        ...formData,
        paymentMethod: methodLabel,
      });
      setDonationReceipt(record);
      setStep('receipt');
      if (onDonationAdded) onDonationAdded(record);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : isTiv
          ? 'Pamen inyaregh fatyô ga. Kighir shi nôngo.'
          : 'Unable to log donation right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const currencySymbol =
    formData.currency === 'USD' ? '$' : formData.currency === 'GBP' ? '£' : '₦';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#2D2D2D]/80 backdrop-blur-xs overflow-y-auto font-sans">
      <div className="bg-white border border-[#E6E2DE] rounded-2xl max-w-2xl w-full text-[#2D2D2D] shadow-2xl overflow-hidden my-4 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-[#F1ECE7] px-4 sm:px-6 py-4 border-b border-[#E6E2DE] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-xl bg-[#5A5A40] text-white font-bold shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-bold text-[#2D2D2D] truncate">
                {isTiv ? tv.donModalTitle : 'Partner & Donate to GGMI'}
              </h2>
              <p className="text-[11px] sm:text-xs text-[#6B635B] truncate">
                {isTiv
                  ? tv.donModalSub
                  : 'Support rural crusades, medical relief, and free Bible distribution'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close donation dialog"
            className="p-2 rounded-lg text-[#8C8279] hover:text-[#2D2D2D] hover:bg-[#E6E2DE] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {step === 'receipt' && donationReceipt ? (
            <div className="space-y-6 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#F1ECE7] text-[#5A5A40] border border-[#DED4C7] mx-auto">
                <CheckCircle2 className="w-7 h-7 text-[#A68B67]" />
              </div>

              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-[#2D2D2D]">
                  {isTiv ? tv.donSuccessTitle : 'Thank You for Supporting GGMI!'}
                </h3>
                <p className="text-[#6B635B] text-sm mt-1">
                  {isTiv
                    ? tv.donSuccessSub
                    : 'May the Lord multiply your seed and bless your kingdom partnership.'}
                </p>
              </div>

              <div
                id="donation-receipt-print"
                className="bg-[#F8F5F2] p-5 sm:p-6 rounded-2xl border-2 border-[#A68B67] shadow-lg text-left max-w-md mx-auto space-y-4"
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E6E2DE]">
                  <GGMILogo size="xs" currentLanguage={currentLanguage} />
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#5A5A40] text-white shrink-0">
                    {isTiv ? tv.donVerifiedReceipt : 'VERIFIED RECEIPT'}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-[#8C8279] block text-[10px] uppercase">
                      {isTiv ? tv.donPartnerNameLabel : 'Partner Name'}
                    </span>
                    <span className="font-bold text-base text-[#2D2D2D]">
                      {donationReceipt.donorName}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 bg-white p-3 rounded-xl border border-[#E6E2DE]">
                    <div>
                      <span className="text-[#8C8279] block text-[10px]">
                        {isTiv ? tv.donAmountGivenLabel : 'Amount Given'}
                      </span>
                      <span className="font-extrabold text-[#5A5A40] text-sm">
                        {donationReceipt.currency === 'NGN'
                          ? '₦'
                          : donationReceipt.currency === 'USD'
                          ? '$'
                          : '£'}
                        {donationReceipt.amount.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#8C8279] block text-[10px]">
                        {isTiv ? tv.donDesignationLabel : 'Designation'}
                      </span>
                      <span className="font-bold text-[#A68B67]">
                        {isTiv
                          ? tv.donPurposeOptions[donationReceipt.designation] ||
                            donationReceipt.designation
                          : donationReceipt.designation}
                      </span>
                    </div>
                  </div>

                  <div className="text-[11px] text-[#6B635B] pt-1">
                    <span>
                      {isTiv ? tv.donGatewayLabel : 'Payment Method:'}{' '}
                      <strong>{donationReceipt.paymentMethod}</strong>
                    </span>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-[11px] text-[#6B635B] border-t border-[#E6E2DE]">
                    <span>
                      {isTiv ? tv.donRefLabel : 'Ref:'}{' '}
                      <strong className="text-[#2D2D2D]">{donationReceipt.reference}</strong>
                    </span>
                    <span>
                      {isTiv ? tv.donDateLabel : 'Date:'}{' '}
                      <strong className="text-[#2D2D2D]">{donationReceipt.date}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handlePrintReceipt}
                  className="px-4 py-2.5 rounded-xl bg-[#F1ECE7] hover:bg-[#E6E2DE] text-[#2D2D2D] text-xs font-bold flex items-center gap-2 border border-[#DED4C7]"
                >
                  <Printer className="w-4 h-4" />{' '}
                  {isTiv ? tv.donPrintReceipt : 'Print Official Receipt'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDonationReceipt(null);
                    setStep('amount');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white text-xs font-bold"
                >
                  {isTiv ? tv.donMakeAnother : 'Make Another Donation'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-[#F1ECE7] hover:bg-[#E6E2DE] text-[#6B635B] text-xs font-bold"
                >
                  {isTiv ? tv.closeBtn : 'Close'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Progress Indicator */}
              <div className="flex items-center justify-between pb-4 border-b border-[#E6E2DE] text-xs font-bold text-[#6B635B] gap-1">
                <button
                  type="button"
                  onClick={() => setStep('amount')}
                  className={`flex items-center gap-1.5 min-w-0 ${
                    step === 'amount' ? 'text-[#5A5A40]' : 'text-[#8C8279]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                      step === 'amount'
                        ? 'bg-[#5A5A40] text-white'
                        : 'bg-[#E6E2DE] text-[#6B635B]'
                    }`}
                  >
                    1
                  </span>
                  <span className="truncate">{isTiv ? tv.donStep1 : 'Amount & Purpose'}</span>
                </button>
                <span className="text-[#E6E2DE]">›</span>
                <button
                  type="button"
                  onClick={() => formData.amount && formData.donorName?.trim() && setStep('method')}
                  className={`flex items-center gap-1.5 min-w-0 ${
                    step === 'method' ? 'text-[#5A5A40]' : 'text-[#8C8279]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                      step === 'method'
                        ? 'bg-[#5A5A40] text-white'
                        : 'bg-[#E6E2DE] text-[#6B635B]'
                    }`}
                  >
                    2
                  </span>
                  <span className="truncate">{isTiv ? tv.donStep2 : 'Bank / USSD'}</span>
                </button>
                <span className="text-[#E6E2DE]">›</span>
                <span
                  className={`flex items-center gap-1.5 min-w-0 ${
                    step === 'checkout' ? 'text-[#5A5A40]' : 'text-[#8C8279]'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                      step === 'checkout'
                        ? 'bg-[#5A5A40] text-white'
                        : 'bg-[#E6E2DE] text-[#6B635B]'
                    }`}
                  >
                    3
                  </span>
                  <span className="truncate">{isTiv ? tv.donStep3 : 'Confirm Transfer'}</span>
                </span>
              </div>

              {step === 'amount' && (
                <div className="space-y-5">
                  <div className="space-y-3">
                    <label className="block text-xs font-bold text-[#6B635B]">
                      {isTiv ? tv.donSelectAmountLabel : 'Select or Enter Giving Amount'}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {presetAmounts.map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setFormData({ ...formData, amount: amt })}
                          className={`py-3 rounded-xl border text-xs font-extrabold transition-all ${
                            formData.amount === amt
                              ? 'bg-[#5A5A40] border-[#5A5A40] text-white shadow-xs'
                              : 'bg-[#F8F5F2] border-[#E6E2DE] text-[#2D2D2D] hover:bg-[#F1ECE7]'
                          }`}
                        >
                          {currencySymbol}
                          {amt.toLocaleString()}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-3 gap-2.5 pt-1">
                      <div className="col-span-2">
                        <input
                          type="number"
                          min="100"
                          value={formData.amount || ''}
                          onChange={(e) =>
                            setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })
                          }
                          placeholder={
                            isTiv ? tv.donCustomAmountPlaceholder : 'Or enter custom amount...'
                          }
                          className="w-full bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl p-3 text-xs font-bold text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
                        />
                      </div>
                      <div>
                        <select
                          value={formData.currency}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              currency: e.target.value as DonationRecord['currency'],
                            })
                          }
                          className="w-full bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl p-3 text-xs font-bold text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
                        >
                          <option value="NGN">NGN (₦)</option>
                          <option value="USD">USD ($)</option>
                          <option value="GBP">GBP (£)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-[#6B635B]">
                      {isTiv ? tv.donDonorNameLabel : 'Partner Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.donorName || ''}
                      onChange={(e) => setFormData({ ...formData, donorName: e.target.value })}
                      placeholder="e.g. Bro. Terhemba Aondo"
                      className="w-full bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl p-3 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#6B635B] mb-1">
                        {isTiv ? 'Adereshi u Email' : 'Email Address'}
                      </label>
                      <input
                        type="email"
                        value={formData.email || ''}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="email@example.com"
                        className="w-full bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl p-3 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#6B635B] mb-1">
                        {isTiv ? tv.phoneLabel : 'Phone Number'}
                      </label>
                      <input
                        type="text"
                        value={formData.phone || ''}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="0803..."
                        className="w-full bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl p-3 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-[#6B635B]">
                      {isTiv ? tv.donPurposeLabel : 'Designation / Giving Purpose'}
                    </label>
                    <select
                      value={formData.designation}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          designation: e.target.value as DonationRecord['designation'],
                        })
                      }
                      className="w-full bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl p-3 text-xs font-semibold text-[#2D2D2D] focus:outline-none focus:border-[#5A5A40]"
                    >
                      {isTiv ? (
                        Object.entries(tv.donPurposeOptions).map(([val, label]) => (
                          <option key={val} value={val}>
                            {label}
                          </option>
                        ))
                      ) : (
                        <>
                          <option value="General Missions">
                            General Missions &amp; Field Support
                          </option>
                          <option value="Medical Outreach">
                            Rural Medical &amp; Surgery Outreach
                          </option>
                          <option value="Tract & Bibles Printing">
                            Tiv Gospel Tracts &amp; Bibles Printing
                          </option>
                          <option value="Conference Support">
                            Annual Conference Delegate Sponsorship
                          </option>
                          <option value="Rural Evangelism">Rural Church Planting</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      disabled={!formData.amount || formData.amount <= 0 || !formData.donorName?.trim()}
                      onClick={() => setStep('method')}
                      className="px-6 py-3 rounded-xl bg-[#5A5A40] hover:bg-[#484833] disabled:opacity-50 text-white font-bold text-xs shadow-md flex items-center gap-2"
                    >
                      {isTiv ? tv.donProceedBtn : 'Proceed to Bank & USSD Details'}{' '}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {step === 'method' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-[#2D2D2D]">
                      {isTiv ? tv.donSelectGatewayTitle : 'Official Bank Account & USSD'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStep('amount')}
                      className="text-xs text-[#5A5A40] font-bold hover:underline flex items-center gap-1"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" /> {isTiv ? tv.backBtn : 'Back'}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGateway('bank');
                        setStep('checkout');
                      }}
                      className="p-4 rounded-xl border border-[#E6E2DE] hover:border-[#5A5A40] bg-[#F8F5F2] hover:bg-[#F1ECE7] text-left transition-all flex flex-col justify-between gap-3 group"
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="px-2.5 py-1 rounded-md bg-[#5A5A40] text-white font-black text-[11px] tracking-wider">
                          BANK TRANSFER
                        </span>
                        <Building2 className="w-4 h-4 text-[#5A5A40] group-hover:scale-110 transition-transform" />
                      </div>
                      <div>
                        <div className="font-bold text-[#2D2D2D] text-sm">
                          {isTiv ? tv.donBankTitle : 'Official Bank Transfer'}
                        </div>
                        <p className="text-[11px] text-[#6B635B] mt-0.5">
                          {isTiv
                            ? tv.donBankSub
                            : 'Direct bank transfer to UBA, Zenith Bank, GTB, or First Bank with instant receipt logging'}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGateway('ussd');
                        setStep('checkout');
                      }}
                      className="p-4 rounded-xl border border-[#E6E2DE] hover:border-[#5A5A40] bg-[#F8F5F2] hover:bg-[#F1ECE7] text-left transition-all flex flex-col justify-between gap-3 group"
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="px-2.5 py-1 rounded-md bg-[#A68B67] text-white font-black text-[11px] tracking-wider">
                          USSD CODE
                        </span>
                        <Smartphone className="w-4 h-4 text-[#5A5A40] group-hover:scale-110 transition-transform" />
                      </div>
                      <div>
                        <div className="font-bold text-[#2D2D2D] text-sm">
                          {isTiv ? tv.donUssdTitle : 'USSD Quick Transfer'}
                        </div>
                        <p className="text-[11px] text-[#6B635B] mt-0.5">
                          {isTiv
                            ? tv.donUssdSub
                            : 'Dial your bank USSD code from any mobile phone to transfer to GGMI accounts'}
                        </p>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {step === 'checkout' && (
                <form onSubmit={handleProcessPayment} className="space-y-4 text-xs">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E6E2DE]">
                    <div>
                      <h3 className="font-bold text-sm text-[#2D2D2D]">
                        {selectedGateway === 'ussd'
                          ? isTiv
                            ? tv.donUssdTitle
                            : 'USSD Quick Transfer & Confirmation'
                          : isTiv
                          ? tv.donBankTitle
                          : 'Official GGMI Bank Transfer'}
                      </h3>
                      <p className="text-[11px] text-[#6B635B]">
                        {currencySymbol}
                        {formData.amount?.toLocaleString()} —{' '}
                        <strong className="text-[#2D2D2D]">
                          {isTiv && formData.designation
                            ? tv.donPurposeOptions[formData.designation] || formData.designation
                            : formData.designation}
                        </strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep('method')}
                      className="text-xs text-[#5A5A40] font-bold hover:underline"
                    >
                      {isTiv ? tv.donChangeMethod : 'Change Method'}
                    </button>
                  </div>

                  {error && (
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 font-medium">
                      {error}
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="p-3.5 bg-[#F1ECE7] rounded-xl border border-[#DED4C7] text-xs text-[#5A5A40] space-y-2.5">
                      <p className="font-bold">
                        {isTiv
                          ? tv.donOfficialAccountsTitle
                          : 'Official GGMI Bank Accounts for Transfer:'}
                      </p>
                      {bankAccounts.map((acc) => (
                        <div
                          key={acc.accountNumber}
                          className="bg-white p-3 rounded-lg border border-[#E6E2DE] flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-[#2D2D2D] break-words">
                              {acc.bank} — <span className="tabular-nums">{acc.accountNumber}</span>
                            </div>
                            <div className="text-[10px] text-[#6B635B]">
                              {acc.accountName} · {acc.currency}
                              {selectedGateway === 'ussd' ? ` · USSD: ${acc.ussdHint}` : ''}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopy(acc.accountNumber)}
                            className="px-2.5 py-1.5 rounded bg-[#F8F5F2] hover:bg-[#F1ECE7] text-[#5A5A40] font-bold text-[10px] border border-[#E6E2DE] flex items-center gap-1 shrink-0"
                          >
                            {copiedAccount === acc.accountNumber ? (
                              <Check className="w-3 h-3 text-[#5A5A40]" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            {copiedAccount === acc.accountNumber
                              ? tv.copiedBtn
                              : tv.copyBtn}
                          </button>
                        </div>
                      ))}
                    </div>

                    {selectedGateway === 'ussd' && (
                      <div className="p-3 rounded-xl bg-[#F8F5F2] border border-[#E6E2DE] text-[11px] text-[#6B635B] space-y-1">
                        <div className="font-bold text-[#2D2D2D]">
                          {isTiv ? tv.donUssdGuideTitle : 'Quick USSD Dial Codes:'}
                        </div>
                        <p>
                          UBA: <strong>*919#</strong> · Zenith: <strong>*966#</strong> · GTBank:{' '}
                          <strong>*737#</strong> · First Bank: <strong>*894#</strong> · Access:{' '}
                          <strong>*901#</strong>
                        </p>
                      </div>
                    )}

                    <p className="text-[11px] text-[#6B635B] italic">
                      {isTiv
                        ? tv.donBankAfterHint
                        : 'After transferring, click below to log your gift and generate your official stamped GGMI receipt instantly.'}
                    </p>
                  </div>

                  <div className="pt-3 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setStep('method')}
                      className="px-4 py-2.5 rounded-xl bg-[#F1ECE7] text-[#6B635B] font-bold"
                    >
                      {isTiv ? tv.backBtn : 'Back'}
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] disabled:opacity-50 text-white font-bold shadow-md flex items-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#A68B67]" />
                      {loading
                        ? isTiv
                          ? tv.donProcessingBtn
                          : 'Recording Donation...'
                        : `${isTiv ? tv.donCompletePrefix : 'Confirm & Log'} ${currencySymbol}${formData.amount?.toLocaleString()}`}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
