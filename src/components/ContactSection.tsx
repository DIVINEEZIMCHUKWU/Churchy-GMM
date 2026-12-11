import React, { useState } from 'react';
import { Language, ContactMessage } from '../types';
import { fullTivTranslations } from '../lib/localize';
import { submitContactMessage } from '../lib/api';
import {
  PhoneCall,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  CheckCircle2,
  Loader2,
  ExternalLink,
} from 'lucide-react';

interface ContactSectionProps {
  currentLanguage?: Language;
  onMessageAdded?: (msg: ContactMessage) => void;
}

const OFFICIAL_EMAIL = 'globalgospelmissionsinitiative@gmail.com';

function buildEmailLinks(data: {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}) {
  const emailSubject = `[GGMI Website] ${data.subject} - ${data.name}`;
  const bodyLines = [
    `Full Name: ${data.name}`,
    `Email Address: ${data.email}`,
    data.phone ? `Phone Number: ${data.phone}` : null,
    `Subject: ${data.subject}`,
    '',
    'Message:',
    data.message,
  ].filter((line): line is string => line !== null);
  const emailBody = bodyLines.join('\n');

  return {
    mailto: `mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent(
      emailSubject
    )}&body=${encodeURIComponent(emailBody)}`,
    gmailWeb: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      OFFICIAL_EMAIL
    )}&su=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`,
  };
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  currentLanguage = 'English',
  onMessageAdded,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Inquiry',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailLinks, setEmailLinks] = useState<{ mailto: string; gmailWeb: string } | null>(null);

  const isTiv = currentLanguage === 'Tiv';
  const tv = fullTivTranslations;

  const triggerMailtoRedirect = (mailtoUrl: string) => {
    const link = document.createElement('a');
    link.href = mailtoUrl;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) return;

    const payloadSnapshot = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      subject: formData.subject,
      message: formData.message.trim(),
    };

    setLoading(true);
    try {
      const saved = await submitContactMessage(payloadSnapshot);
      onMessageAdded?.(saved);

      const links = buildEmailLinks(payloadSnapshot);
      setEmailLinks(links);
      setSubmitted(true);
      setFormData({ name: '', email: '', phone: '', subject: 'General Inquiry', message: '' });

      triggerMailtoRedirect(links.mailto);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isTiv
          ? tv.msgErrorFallback
          : 'Failed to submit message. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-14 sm:py-20 bg-[#F1ECE7] text-[#2D2D2D] border-b border-[#E6E2DE] font-sans"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#2D2D2D] tracking-tight">
            {isTiv ? tv.contactHeading : 'Contact GGMI'}
          </h2>
          <p className="text-[#6B635B] text-sm sm:text-base">
            {isTiv
              ? tv.contactSub
              : 'Reach out for partnerships, conference inquiries, prayer, or gospel materials.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Contact Details Cards (Left 5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E6E2DE] space-y-2 shadow-xs">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-[#F1ECE7] text-[#5A5A40] border border-[#DED4C7] shrink-0">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] uppercase font-bold text-[#A68B67] block">
                    {isTiv ? tv.officialPhoneLines : 'Official Phone Lines'}
                  </span>
                  <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-1 sm:gap-2 mt-0.5">
                    <a
                      href="tel:+2348066246499"
                      className="text-sm sm:text-base font-bold text-[#2D2D2D] hover:text-[#5A5A40] tabular-nums"
                    >
                      +234 806 624 6499
                    </a>
                    <span className="hidden sm:inline text-stone-300">|</span>
                    <a
                      href="tel:+2348060899922"
                      className="text-sm sm:text-base font-bold text-[#2D2D2D] hover:text-[#5A5A40] tabular-nums"
                    >
                      +234 806 089 9922
                    </a>
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#6B635B] pt-1">
                {isTiv
                  ? tv.phoneHelpText
                  : 'Call or SMS for immediate prayer, conference inquiries, and counseling.'}
              </p>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E6E2DE] space-y-2 shadow-xs">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-[#F1ECE7] text-[#5A5A40] border border-[#DED4C7] shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] uppercase font-bold text-[#A68B67] block">
                    {isTiv ? tv.officialEmailLabel : 'Official Email'}
                  </span>
                  <a
                    href="mailto:globalgospelmissionsinitiative@gmail.com"
                    className="text-xs sm:text-sm font-bold text-[#2D2D2D] hover:text-[#5A5A40] block break-all mt-0.5"
                  >
                    globalgospelmissionsinitiative@gmail.com
                  </a>
                </div>
              </div>
              <p className="text-xs text-[#6B635B] pt-1">
                {isTiv
                  ? tv.emailHelpText
                  : 'Official correspondence, partnership pledges, and international affairs.'}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href="https://wa.me/2348066246499?text=Hello%20GGMI,%20I%20would%20like%20to%20inquire%20about..."
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] p-3.5 rounded-2xl bg-[#5A5A40] hover:bg-[#484833] text-white font-semibold text-xs flex items-center justify-between gap-2 shadow-xs transition-colors"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <MessageSquare className="w-4 h-4 text-[#C8AD86] shrink-0" />
                  <span className="truncate">{isTiv ? tv.whatsappLine1 : 'WhatsApp Line 1'}</span>
                </span>
                <span aria-hidden="true">→</span>
              </a>

              <a
                href="https://wa.me/2348060899922?text=Hello%20GGMI,%20I%20would%20like%20to%20inquire%20about..."
                target="_blank"
                rel="noreferrer"
                className="min-h-[44px] p-3.5 rounded-2xl bg-[#5A5A40] hover:bg-[#484833] text-white font-semibold text-xs flex items-center justify-between gap-2 shadow-xs transition-colors"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <MessageSquare className="w-4 h-4 text-[#C8AD86] shrink-0" />
                  <span className="truncate">{isTiv ? tv.whatsappLine2 : 'WhatsApp Line 2'}</span>
                </span>
                <span aria-hidden="true">→</span>
              </a>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E6E2DE] space-y-2 shadow-xs">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-[#F1ECE7] text-[#5A5A40] border border-[#DED4C7] shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] uppercase font-bold text-[#A68B67] block">
                    {isTiv ? tv.hqLocationLabel : 'Headquarters Location'}
                  </span>
                  <div className="text-xs font-bold text-[#2D2D2D] mt-0.5 leading-relaxed">
                    {isTiv ? tv.hqLocationLine1 : 'GGMI International Camp Ground & Missions Secretariat,'}
                    <br />
                    {isTiv ? tv.hqLocationLine2 : 'Makurdi, Benue State, Nigeria.'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Message Form (Right 7 Cols) */}
          <div className="lg:col-span-7 bg-white p-5 sm:p-8 rounded-2xl border border-[#E6E2DE] space-y-5 shadow-xs">
            <h3 className="text-lg sm:text-xl font-bold text-[#2D2D2D]">
              {isTiv ? tv.sendDirectMsgTitle : 'Send Us a Direct Message'}
            </h3>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            {submitted ? (
              <div className="p-6 bg-[#F1ECE7] border border-[#DED4C7] rounded-xl text-center space-y-4 text-[#5A5A40]">
                <CheckCircle2 className="w-9 h-9 text-[#A68B67] mx-auto" />
                <div className="space-y-1.5">
                  <h4 className="font-bold text-base text-[#2D2D2D]">
                    {isTiv ? tv.msgSuccessTitle : 'Message Recorded & Directed to GGMI Email!'}
                  </h4>
                  <p className="text-xs text-[#6B635B] max-w-md mx-auto leading-relaxed">
                    {isTiv
                      ? tv.msgSuccessSub
                      : 'Your message has been logged for our Secretariat and prepared for globalgospelmissionsinitiative@gmail.com. Complete or send directly via your email interface below:'}
                  </p>
                </div>

                {emailLinks && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
                    <a
                      href={emailLinks.mailto}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#5A5A40] hover:bg-[#484833] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
                    >
                      <Mail className="w-4 h-4 text-[#C8AD86] shrink-0" />
                      <span className="truncate">
                        {isTiv
                          ? tv.openEmailAppBtn
                          : 'Open Email App (globalgospelmissionsinitiative@gmail.com)'}
                      </span>
                    </a>

                    <a
                      href={emailLinks.gmailWeb}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-[#F8F5F2] text-[#5A5A40] border border-[#DED4C7] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4 text-[#A68B67] shrink-0" />
                      <span>{isTiv ? tv.openGmailWebBtn : 'Open in Gmail Web'}</span>
                    </a>
                  </div>
                )}

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setEmailLinks(null);
                    }}
                    className="text-xs font-semibold text-[#5A5A40] hover:underline"
                  >
                    {isTiv ? tv.sendAnotherMsgBtn : 'Send Another Message'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#6B635B] font-semibold mb-1.5">
                      {isTiv ? tv.fullNameLabel : 'Your Full Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder={isTiv ? tv.fullNamePlaceholder : 'e.g. Moses Ter'}
                      className="w-full min-h-[42px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D] focus:border-[#5A5A40] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[#6B635B] font-semibold mb-1.5">
                      {isTiv ? tv.emailLabel : 'Email Address *'}
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="myemail@gmail.com"
                      className="w-full min-h-[42px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D] focus:border-[#5A5A40] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#6B635B] font-semibold mb-1.5">
                      {isTiv ? tv.phoneLabel : 'Phone Number'}
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+234..."
                      className="w-full min-h-[42px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D] focus:border-[#5A5A40] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[#6B635B] font-semibold mb-1.5">
                      {isTiv ? tv.subjectLabel : 'Subject'}
                    </label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full min-h-[42px] bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D] focus:border-[#5A5A40] focus:outline-none"
                    >
                      {isTiv ? (
                        tv.subjectOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))
                      ) : (
                        <>
                          <option value="General Inquiry">General Inquiry</option>
                          <option value="Conference Registration">Conference Registration</option>
                          <option value="Gospel Tracts Request">Request Gospel Literature (Tiv/English)</option>
                          <option value="Missions Partnership">Missions Partnership / Donation</option>
                          <option value="Prayer Request">Prayer Request</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[#6B635B] font-semibold mb-1.5">
                    {isTiv ? tv.yourMessageLabel : 'Your Message *'}
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder={isTiv ? tv.yourMessagePlaceholder : 'Write your message here...'}
                    className="w-full bg-[#F8F5F2] border border-[#E6E2DE] rounded-xl p-3 text-[#2D2D2D] focus:border-[#5A5A40] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={loading}
                    className="min-h-[44px] w-full sm:w-auto px-6 py-3 rounded-xl bg-[#A68B67] hover:bg-[#8E7657] disabled:opacity-50 text-white font-semibold text-xs shadow-md inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    {loading
                      ? isTiv
                        ? tv.sendingBtn
                        : 'Sending...'
                      : isTiv
                      ? tv.sendMsgBtn
                      : 'Send Message'}
                  </button>
                  <span className="text-[11px] text-[#6B635B]">
                    {isTiv
                      ? tv.msgEmailRedirectHint
                      : 'Logs to GGMI Secretariat & opens globalgospelmissionsinitiative@gmail.com'}
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
