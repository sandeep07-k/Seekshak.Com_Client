import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, ShieldCheck, Upload } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/Feedback';
import { StatusBadge } from '../components/StatusBadge';

export const TutorKycPage = () => {
  const { refreshUser } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [idType, setIdType] = useState('aadhaar');
  const [idLast4, setIdLast4] = useState('');
  const [qualificationNote, setQualificationNote] = useState('');
  const [idFront, setIdFront] = useState(null);
  const [idBack, setIdBack] = useState(null);
  const [qualificationProof, setQualificationProof] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.myKyc();
      setData(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    if (!idFront) {
      setError('Please select the front side of your ID document.');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('idType', idType);
      if (idLast4.trim()) fd.append('idLast4', idLast4.trim());
      if (qualificationNote.trim()) fd.append('qualificationNote', qualificationNote.trim());
      fd.append('idFront', idFront);
      if (idBack) fd.append('idBack', idBack);
      if (qualificationProof) fd.append('qualificationProof', qualificationProof);

      const res = await api.submitKyc(fd);
      setFeedback(res.message);
      await Promise.all([load(), refreshUser()]);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Checking KYC status..." />;

  const kyc = data?.kyc;
  const canSubmit = !kyc || kyc.status === 'rejected';

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/tutor/dashboard" className="text-sm font-semibold text-brand-600 hover:underline">
        ← Back to Dashboard
      </Link>
      <div className="card mt-4 p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="inline-flex items-center gap-2 text-2xl font-extrabold text-slate-900">
              <ShieldCheck className="h-6 w-6 text-brand-600" /> Tutor Verification (KYC)
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Verified tutors get a trust badge and rank higher in student searches.
            </p>
          </div>
          <StatusBadge status={data?.kycStatus || 'none'} />
        </div>

        {data?.isVerified && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
            <BadgeCheck className="h-6 w-6 shrink-0" />
            Your account is verified! Your Verified Tutor badge is visible to all students.
          </div>
        )}

        {kyc?.status === 'pending' && (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Your KYC submission ({kyc.idType.toUpperCase()}{kyc.idLast4 ? ` ••••${kyc.idLast4}` : ''}) is currently under review. We&apos;ll notify you once approved.
          </div>
        )}

        {kyc?.status === 'rejected' && (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            <strong>Previous submission rejected:</strong> {kyc.rejectionReason}. Please resubmit clearer documents below.
          </div>
        )}

        {feedback && <div className="mt-4 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">{feedback}</div>}
        {error && <div className="mt-4 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700">{error}</div>}

        {canSubmit && (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">ID Type</label>
                <select className="input-field" value={idType} onChange={(e) => setIdType(e.target.value)}>
                  <option value="aadhaar">Aadhaar Card</option>
                  <option value="pan">PAN Card</option>
                  <option value="driving_license">Driving License</option>
                  <option value="passport">Passport</option>
                  <option value="voter_id">Voter ID</option>
                </select>
              </div>
              <div>
                <label className="label">Last 4 Digits Only</label>
                <input
                  maxLength={4}
                  className="input-field"
                  placeholder="e.g. 4321"
                  value={idLast4}
                  onChange={(e) => setIdLast4(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="label">Qualification Summary</label>
              <input
                className="input-field"
                placeholder="e.g. B.Tech, M.Sc Physics"
                value={qualificationNote}
                onChange={(e) => setQualificationNote(e.target.value)}
              />
            </div>
            <div>
              <label className="label">ID Front (Required — JPG/PNG/WebP/PDF, max 5MB)</label>
              <input type="file" required accept="image/*,.pdf" className="input-field" onChange={(e) => setIdFront(e.target.files?.[0] || null)} />
            </div>
            <div>
              <label className="label">ID Back (Optional)</label>
              <input type="file" accept="image/*,.pdf" className="input-field" onChange={(e) => setIdBack(e.target.files?.[0] || null)} />
            </div>
            <div>
              <label className="label">Degree / Qualification Certificate (Optional)</label>
              <input type="file" accept="image/*,.pdf" className="input-field" onChange={(e) => setQualificationProof(e.target.files?.[0] || null)} />
            </div>
            <p className="text-xs text-slate-500">
              Documents are stored privately (never publicly accessible) and used only for verification.
            </p>
            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <Upload className="h-4 w-4" /> {submitting ? 'Uploading...' : 'Submit for Verification'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
