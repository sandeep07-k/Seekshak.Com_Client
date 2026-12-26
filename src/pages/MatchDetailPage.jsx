import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, CalendarCheck, CheckCircle2, Lock, Mail, Phone, ShieldAlert } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/Feedback';
import { StatusBadge } from '../components/StatusBadge';
import { formatDateTime } from '../utils/format';

export const MatchDetailPage = () => {
  const { id } = useParams();
  const { user, refreshUser } = useAuth();
  const [app, setApp] = useState(null);
  const [payConfig, setPayConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Demo proposal form
  const [demoDate, setDemoDate] = useState('');
  const [demoMode, setDemoMode] = useState('online');
  const [demoPlace, setDemoPlace] = useState('');
  const [demoNote, setDemoNote] = useState('');

  // Dispute form
  const [reportReason, setReportReason] = useState('wrong_number');
  const [reportDesc, setReportDesc] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [aRes, cfg] = await Promise.all([api.getApplication(id), api.paymentConfig()]);
      setApp(aRes.application);
      setPayConfig(cfg);
      if (aRes.application?.post?.modeOfClass) {
        setDemoMode(aRes.application.post.modeOfClass === 'both' ? 'online' : aRes.application.post.modeOfClass);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleUnlock = async () => {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const orderRes = await api.createUnlockOrder(id);
      if (orderRes.unlocked || orderRes.alreadyUnlocked) {
        setFeedback(orderRes.message || 'Contact unlocked!');
        await Promise.all([load(), refreshUser()]);
        return;
      }

      if (orderRes.provider === 'mock') {
        const confirmMock = window.confirm(
          `Mock Checkout: Simulate payment of ₹${orderRes.order.amountInr} to unlock contact details?`
        );
        if (!confirmMock) return;
        const verified = await api.verifyUnlockPayment(id, {
          razorpay_order_id: orderRes.order.id,
          razorpay_payment_id: `pay_mock_${Date.now()}`,
        });
        setFeedback(verified.message);
        await Promise.all([load(), refreshUser()]);
      } else {
        setError('Live Razorpay Checkout script should be loaded with your live RAZORPAY_KEY_ID.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleProposeDemo = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const res = await api.proposeDemo(id, {
        scheduledAt: new Date(demoDate).toISOString(),
        mode: demoMode,
        meetingLinkOrLocation: demoPlace,
        note: demoNote,
      });
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDemoAction = async (action) => {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      let res;
      if (action === 'confirm') res = await api.confirmDemo(id);
      else if (action === 'complete') res = await api.completeDemo(id);
      else if (action === 'cancel') {
        const reason = window.prompt('Optional cancellation reason:') || '';
        res = await api.cancelDemo(id, { reason });
      }
      setFeedback(res.message);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleReport = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const res = await api.reportMatch(id, { reason: reportReason, description: reportDesc });
      setFeedback(res.message);
      setReportDesc('');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading match details..." />;
  if (!app) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="font-bold text-slate-900">{error || 'Match not found'}</p>
        <Link to="/" className="btn-primary mt-4">Go Home</Link>
      </div>
    );
  }

  const isTutor = user?.role === 'tutor';
  const contact = isTutor ? app.studentContact : app.tutorContact;
  const demo = app.demo || { status: 'none' };
  const myConfirmed = isTutor ? demo.tutorConfirmed : demo.studentConfirmed;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to={isTutor ? '/tutor/dashboard' : `/student/posts/${app.post?._id}/applications`}
        className="text-sm font-semibold text-brand-600 hover:underline"
      >
        ← Back
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400">Tuition #{app.tuitionCode}</span>
            <StatusBadge status={app.status} />
            {app.contactUnlocked && <StatusBadge status="completed" label="Contact Unlocked" />}
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            {app.post?.title || `${app.post?.className} ${app.post?.subject}`}
          </h1>
        </div>
      </div>

      {feedback && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          {feedback}
        </div>
      )}
      {error && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* Contact Card */}
      <div className="card mt-6 p-6">
        <h2 className="text-base font-extrabold text-slate-900">
          {isTutor ? 'Student Contact Details' : 'Tutor Contact Details'}
        </h2>

        {app.contactUnlocked && contact ? (
          <div className="mt-4 flex flex-wrap gap-3">
            {contact.phone && (
              <a href={`tel:${contact.phone}`} className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700 border border-emerald-200">
                <Phone className="h-4 w-4" /> {contact.phone}
              </a>
            )}
            {contact.email && (
              <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-700 border border-emerald-200">
                <Mail className="h-4 w-4" /> {contact.email}
              </a>
            )}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5">
            <div className="flex items-start gap-3">
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-800">Contact details are locked</p>
                {isTutor && app.status === 'accepted' ? (
                  <>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {payConfig?.policySummary}
                    </p>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={handleUnlock}
                      className="btn-accent mt-4"
                    >
                      {busy
                        ? 'Processing...'
                        : user?.freeUnlockReplacements > 0
                        ? 'Unlock Free (Replacement Credit)'
                        : payConfig?.firstUnlockFree
                        ? 'Unlock Match Now'
                        : `Pay ₹${payConfig?.unlockPriceInr || app.unlockPriceInr} to Unlock`}
                    </button>
                  </>
                ) : (
                  <p className="mt-1 text-xs text-slate-500">
                    {isTutor
                      ? 'Once the student accepts your application, you can unlock their verified contact details here.'
                      : 'Waiting for the tutor to unlock your contact details so you can schedule the demo.'}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Demo Scheduling & Mutual Confirmation */}
      {app.contactUnlocked && (
        <div className="card mt-6 p-6">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-base font-extrabold text-slate-900">
              <CalendarCheck className="h-5 w-5 text-brand-600" /> Demo Class Confirmation
            </h2>
            <StatusBadge status={demo.status} label={`Demo: ${demo.status}`} />
          </div>

          {demo.status !== 'none' && (
            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm">
              <p className="font-bold text-slate-900">
                {formatDateTime(demo.scheduledAt)} • <span className="capitalize">{demo.mode}</span>
              </p>
              {demo.meetingLinkOrLocation && (
                <p className="mt-1 text-slate-600">{demo.meetingLinkOrLocation}</p>
              )}
              {demo.note && <p className="mt-1 text-xs text-slate-500">Note: {demo.note}</p>}
              <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold">
                <span className={demo.studentConfirmed ? 'text-emerald-700' : 'text-slate-400'}>
                  {demo.studentConfirmed ? '✓ Student confirmed' : '○ Student pending'}
                </span>
                <span className={demo.tutorConfirmed ? 'text-emerald-700' : 'text-slate-400'}>
                  {demo.tutorConfirmed ? '✓ Tutor confirmed' : '○ Tutor pending'}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {demo.status === 'proposed' && !myConfirmed && (
                  <button type="button" disabled={busy} onClick={() => handleDemoAction('confirm')} className="btn-primary px-4 py-2 text-xs">
                    <CheckCircle2 className="h-4 w-4" /> Confirm Demo
                  </button>
                )}
                {demo.status === 'confirmed' && (
                  <button type="button" disabled={busy} onClick={() => handleDemoAction('complete')} className="btn-primary px-4 py-2 text-xs">
                    Mark Demo Completed
                  </button>
                )}
                {['proposed', 'confirmed'].includes(demo.status) && (
                  <button type="button" disabled={busy} onClick={() => handleDemoAction('cancel')} className="btn-secondary px-4 py-2 text-xs text-rose-600">
                    Cancel Demo
                  </button>
                )}
              </div>
            </div>
          )}

          {['none', 'cancelled'].includes(demo.status) && (
            <form onSubmit={handleProposeDemo} className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="label">Date &amp; Time</label>
                <input
                  type="datetime-local"
                  required
                  className="input-field"
                  value={demoDate}
                  onChange={(e) => setDemoDate(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Mode</label>
                <select className="input-field" value={demoMode} onChange={(e) => setDemoMode(e.target.value)}>
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                  <option value="home">Home</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Meeting Link or Location</label>
                <input
                  className="input-field"
                  placeholder="Google Meet link or area address"
                  value={demoPlace}
                  onChange={(e) => setDemoPlace(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Note (optional)</label>
                <input
                  className="input-field"
                  placeholder="Topics to cover in the demo"
                  value={demoNote}
                  onChange={(e) => setDemoNote(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <button type="submit" disabled={busy} className="btn-primary">
                  Propose Demo Timing
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Bad-Lead Dispute Report (Tutor only, after unlock) */}
      {isTutor && app.contactUnlocked && (
        <div className="card mt-6 p-6">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-2 text-base font-extrabold text-slate-900">
              <ShieldAlert className="h-5 w-5 text-amber-500" /> Bad-Lead Protection
            </h2>
            {app.dispute?.status !== 'none' && <StatusBadge status={app.dispute?.status} />}
          </div>
          {app.dispute?.status && app.dispute.status !== 'none' ? (
            <p className="mt-3 text-sm text-slate-600">
              Report reason: <strong className="capitalize">{app.dispute.reason.replace(/_/g, ' ')}</strong>
              {app.dispute.adminNote ? ` — ${app.dispute.adminNote}` : ''}
            </p>
          ) : (
            <form onSubmit={handleReport} className="mt-3 space-y-3">
              <p className="flex items-start gap-2 text-xs text-slate-500">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                Normal demo cancellations aren&apos;t refundable since the match was delivered. Report fake/unreachable numbers within 48h for 1 free replacement unlock.
              </p>
              <select className="input-field" value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
                <option value="wrong_number">Wrong / Invalid Number</option>
                <option value="student_unresponsive">Student Unresponsive</option>
                <option value="student_cancelled_before_contact">Student Cancelled Before Contact</option>
                <option value="duplicate_post">Duplicate Post</option>
                <option value="other">Other</option>
              </select>
              <textarea
                rows={2}
                className="input-field"
                placeholder="Briefly describe what happened..."
                value={reportDesc}
                onChange={(e) => setReportDesc(e.target.value)}
              />
              <button type="submit" disabled={busy} className="btn-secondary text-xs">
                Submit Bad-Lead Report
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
