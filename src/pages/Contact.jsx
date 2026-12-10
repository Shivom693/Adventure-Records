import React, { useState, useRef } from 'react';
import {
  Phone, Mail, MapPin, Send, CheckCircle2, AlertCircle,
  Paperclip, UploadCloud, X, FileText, Image as ImageIcon, Loader2
} from 'lucide-react';
import { submitSupportTicket } from '../services/dataService';
import { auth } from '../firebase';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: 'General Inquiry',
    subject: 'General Inquiry',
    message: '',
    releaseId: '',
    hp_field: '' // Hidden honeypot
  });

  const [files, setFiles] = useState([]);
  const [fileError, setFileError] = useState('');
  const [status, setStatus] = useState({ submitted: false, error: null, ticketId: null, emailDelivery: null });
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
  const ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.pdf'];
  const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
  const MAX_FILES = 3;

  const handleChange = (e) => {
    const { id, value } = e.target;
    if (id === 'subject') {
      setFormData(prev => ({ ...prev, subject: value, category: value }));
    } else {
      setFormData(prev => ({ ...prev, [id]: value }));
    }
  };

  const handleFileChange = (e) => {
    setFileError('');
    const selectedFiles = Array.from(e.target.files || []);
    if (!selectedFiles.length) return;

    if (files.length + selectedFiles.length > MAX_FILES) {
      setFileError(`You can attach a maximum of ${MAX_FILES} files. You already have ${files.length} attached.`);
      return;
    }

    const validatedFiles = [];
    for (const file of selectedFiles) {
      const ext = '.' + file.name.split('.').pop().toLowerCase();
      if (!ALLOWED_EXTS.includes(ext) || !ALLOWED_TYPES.includes(file.type)) {
        setFileError(`File "${file.name}" is not permitted. Only JPG, PNG, and PDF files are accepted.`);
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        setFileError(`File "${file.name}" exceeds the 5 MB size limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`);
        return;
      }
      validatedFiles.push(file);
    }

    setFiles(prev => [...prev, ...validatedFiles]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemoveFile = (indexToRemove) => {
    setFiles(prev => prev.filter((_, idx) => idx !== indexToRemove));
    setFileError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) return;

    if (formData.hp_field) {
      setStatus({ submitted: true, error: null, ticketId: 'AR-TICK-SECURE' });
      return;
    }

    setLoading(true);
    setStatus({ submitted: false, error: null, ticketId: null });

    const authUser = auth?.currentUser;

    const result = await submitSupportTicket({
      userId: authUser?.uid || null,
      name: formData.name.trim(),
      email: formData.email.trim(),
      subject: formData.subject,
      category: formData.category || 'General Support',
      message: formData.message.trim(),
      releaseId: formData.releaseId?.trim() || null,
      attachments: files
    });

    setLoading(false);

    if (result.success) {
      setStatus({
        submitted: true,
        error: null,
        ticketId: result.ticketId || result.ticket?.ticketId || 'AR-TICK-' + Date.now().toString(36).toUpperCase(),
        emailDelivery: result.emailDelivery || result.ticket?.emailDelivery || { adminSent: false, customerSent: false }
      });
      setFormData({
        name: '',
        email: '',
        category: 'General Inquiry',
        subject: 'General Inquiry',
        message: '',
        releaseId: '',
        hp_field: ''
      });
      setFiles([]);
    } else {
      setStatus({
        submitted: false,
        error: result.error || 'Unable to submit your support ticket. Please check your connection and retry.',
        ticketId: null,
        emailDelivery: null
      });
    }
  };

  return (
    <div className="relative pt-20 overflow-x-hidden min-h-screen bg-white dark:bg-[#0a0a0a] text-[#0a0a0a] dark:text-zinc-100 font-outfit">

      {/* Header (Left-aligned Editorial) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-12 border-b border-black/15 dark:border-white/15">
        <div className="max-w-3xl space-y-4 text-left">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
            Helpdesk &amp; Support
          </p>
          <h1 className="font-heading font-extrabold text-4xl sm:text-6xl text-[#0a0a0a] dark:text-white tracking-tight">
            Contact Our Distribution Team
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed">
            Need help registering your Official Artist Channel, checking catalog releases, resolving payment questions, or submitting takedowns? Get in touch with our operations desk.
          </p>
        </div>
      </section>

      {/* Grid Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 mb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

          {/* Contact details */}
          <div className="lg:col-span-5 space-y-8">
            <div className="minimal-card rounded-none p-8 border-black/15 dark:border-white/15 space-y-6">
              <h3 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">Support Channels</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs leading-relaxed">
                Our operations team operates 9 AM to 6 PM (IST), Monday through Saturday. Support tickets receive automated email tracking and are answered within 12 hours.
              </p>

              <div className="space-y-6 pt-4 border-t border-black/10 dark:border-white/10">
                {/* Phone Call */}
                <div className="flex gap-4 items-start">
                  <div className="p-3 bg-zinc-100 dark:bg-white/5 border border-black/15 dark:border-white/15 text-[#0a0a0a] dark:text-white rounded-none shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-semibold text-[#0a0a0a] dark:text-white text-sm">Direct Phone Hotline</h5>
                    <p className="text-zinc-500 text-xs mt-0.5">Call or WhatsApp Support</p>
                    <a
                      href="tel:+919691546208"
                      className="text-lg font-bold text-[#0a0a0a] dark:text-white hover:underline mt-1 block"
                    >
                      +91 9691546208
                    </a>
                  </div>
                </div>

                {/* Email Support */}
                <div className="flex gap-4 items-start">
                  <div className="p-3 bg-zinc-100 dark:bg-white/5 border border-black/15 dark:border-white/15 text-[#0a0a0a] dark:text-white rounded-none shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-semibold text-[#0a0a0a] dark:text-white text-sm">Email Helpdesk</h5>
                    <p className="text-zinc-500 text-xs mt-0.5">Official Ingestion &amp; Billing Desk</p>
                    <a
                      href="mailto:adventureof693@gmail.com"
                      className="text-zinc-700 dark:text-zinc-300 hover:text-black dark:hover:text-white font-semibold mt-1 block"
                    >
                      adventureof693@gmail.com
                    </a>
                  </div>
                </div>

                {/* Physical Location */}
                <div className="flex gap-4 items-start">
                  <div className="p-3 bg-zinc-100 dark:bg-white/5 border border-black/15 dark:border-white/15 text-[#0a0a0a] dark:text-white rounded-none shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-semibold text-[#0a0a0a] dark:text-white text-sm">Operations Office</h5>
                    <p className="text-zinc-500 text-xs mt-0.5">Distribution Headquarters</p>
                    <p className="text-zinc-600 dark:text-zinc-300 text-xs mt-1 leading-relaxed">
                      Adventure Records, Rode Bus Stand Complex, Satna, MP, 485005, India
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Contact form */}
          <div className="lg:col-span-7">
            <div className="minimal-card rounded-none p-8 sm:p-10 border-black/15 dark:border-white/15 relative">
              <h3 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white mb-2">Open Support Ticket</h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-xs mb-6">Submit your inquiry with optional documents or payment receipts for fast resolution.</p>

              {status.error && (
                <div className="p-4 mb-6 rounded-none bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-400 text-xs flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{status.error}</span>
                </div>
              )}

              {status.submitted ? (
                <div className="p-8 rounded-none bg-emerald-500/10 border border-emerald-500/30 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
                  <h4 className="font-heading font-bold text-xl text-[#0a0a0a] dark:text-white">Ticket Logged Successfully</h4>

                  <div className="inline-block px-4 py-2 bg-white dark:bg-black/60 border border-emerald-500/40 rounded-none my-2">
                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">Your Ticket ID</span>
                    <span className="font-mono text-base font-bold text-[#0a0a0a] dark:text-white">{status.ticketId}</span>
                  </div>

                  {status.emailDelivery?.customerSent ? (
                    <p className="text-zinc-700 dark:text-zinc-300 text-xs max-w-md mx-auto leading-relaxed">
                      A confirmation email has been dispatched to your inbox. Our curation team will review your inquiry within <strong className="text-[#0a0a0a] dark:text-white">12 hours</strong>.
                    </p>
                  ) : (
                    <div className="max-w-md mx-auto p-3 rounded-none bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs leading-relaxed">
                      Your ticket was saved in our support queue, but the confirmation email could not be delivered right now
                      {status.emailDelivery?.customerError ? ` (${status.emailDelivery.customerError})` : ''}. Please keep your Ticket ID for reference.
                    </div>
                  )}

                  <button
                    onClick={() => setStatus({ submitted: false, error: null, ticketId: null, emailDelivery: null })}
                    className="btn-secondary px-6 py-2.5 rounded-none text-xs font-semibold mt-4"
                  >
                    Open Another Support Ticket
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">

                  {/* Anti-bot Honeypot */}
                  <input
                    type="text"
                    id="hp_field"
                    value={formData.hp_field}
                    onChange={handleChange}
                    style={{ display: 'none' }}
                    tabIndex="-1"
                    autoComplete="off"
                  />

                  {/* Name & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label htmlFor="name" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        id="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. Alex Vance"
                        className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="email" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        id="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="artist@domain.com"
                        className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                      />
                    </div>
                  </div>

                  {/* Subject & Release ID */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label htmlFor="subject" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Inquiry Subject / Category *
                      </label>
                      <select
                        id="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        className="w-full bg-zinc-50 dark:bg-[#141414] border border-black/15 dark:border-white/15 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                      >
                        <option value="General Inquiry">General Inquiry</option>
                        <option value="Billing & Pricing">Billing &amp; Pricing / UPI Verification</option>
                        <option value="Track Ingestion Issues">Track Ingestion Issues</option>
                        <option value="ISRC / UPC Codes">ISRC / UPC Barcodes</option>
                        <option value="Official Channels Sync">Official Artist Channel Sync</option>
                        <option value="Copyright & Takedown">Copyright &amp; Takedown Request</option>
                        <option value="Artist Verification">Artist ID Verification</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="releaseId" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Associated Release ID (Optional)
                      </label>
                      <input
                        type="text"
                        id="releaseId"
                        value={formData.releaseId}
                        onChange={handleChange}
                        placeholder="e.g. rel_1740000000"
                        className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors"
                      />
                    </div>
                  </div>

                  {/* Message box */}
                  <div className="space-y-1.5">
                    <label htmlFor="message" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Detail Description *
                    </label>
                    <textarea
                      id="message"
                      required
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Please provide full details about your request, issue, or question..."
                      className="w-full bg-zinc-50 dark:bg-white/5 border border-black/15 dark:border-white/15 rounded-none px-4 py-3 text-xs text-[#0a0a0a] dark:text-white placeholder-zinc-500 focus:outline-none focus:border-black dark:focus:border-white transition-colors resize-none"
                    />
                  </div>

                  {/* Support File Uploads */}
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
                        <Paperclip className="w-3.5 h-3.5 text-[#0a0a0a] dark:text-white" />
                        Attach Documents or Screenshots (Optional)
                      </label>
                      <span className="text-[10px] text-zinc-500">Max 3 files • Up to 5 MB each</span>
                    </div>

                    {fileError && (
                      <div className="p-3 rounded-none bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{fileError}</span>
                      </div>
                    )}

                    {/* Upload Drop Area */}
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border border-dashed border-black/25 dark:border-white/20 hover:border-black dark:hover:border-white rounded-none p-5 text-center cursor-pointer bg-zinc-50 dark:bg-white/[0.02] hover:bg-zinc-100 dark:hover:bg-white/[0.05] transition-colors"
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.pdf"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <UploadCloud className="w-6 h-6 text-zinc-500 dark:text-zinc-400 mx-auto mb-1.5" />
                      <p className="text-xs text-[#0a0a0a] dark:text-zinc-300 font-medium">
                        Click to browse or drop support files
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-0.5">
                        Permitted types: <span className="font-mono">JPG, PNG, PDF</span>
                      </p>
                    </div>

                    {/* Selected Files List */}
                    {files.length > 0 && (
                      <div className="space-y-2 pt-2">
                        {files.map((file, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between p-2.5 px-3 rounded-none bg-black/5 dark:bg-white/5 border border-black/15 dark:border-white/15 text-xs"
                          >
                            <div className="flex items-center gap-2.5 overflow-hidden">
                              {file.type === 'application/pdf' ? (
                                <FileText className="w-4 h-4 text-[#0a0a0a] dark:text-white shrink-0" />
                              ) : (
                                <ImageIcon className="w-4 h-4 text-[#0a0a0a] dark:text-white shrink-0" />
                              )}
                              <span className="text-[#0a0a0a] dark:text-white truncate font-medium max-w-[220px] sm:max-w-xs">{file.name}</span>
                              <span className="text-zinc-500 text-[10px] shrink-0">
                                ({(file.size / 1024).toFixed(0)} KB)
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveFile(idx)}
                              className="p-1 rounded-none hover:bg-black/10 dark:hover:bg-white/10 text-zinc-500 hover:text-black dark:hover:text-white transition-colors ml-2"
                              title="Remove file"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full py-3.5 rounded-none font-semibold text-sm flex items-center justify-center gap-2 transition-opacity disabled:opacity-50 mt-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting Ticket...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Submit Support Ticket</span>
                      </>
                    )}
                  </button>

                </form>
              )}

            </div>
          </div>

        </div>
      </section>

    </div>
  );
};

export default Contact;
