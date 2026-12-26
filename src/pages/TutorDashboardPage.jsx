import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Bookmark, Briefcase, CreditCard, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { EmptyState, LoadingSpinner } from '../components/Feedback';
import { StatusBadge } from '../components/StatusBadge';
import { formatCurrency, formatDate } from '../utils/format';

export const TutorDashboardPage = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState('applications');
  const [apps, setApps] = useState([]);
  const [saved, setSaved] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [aRes, sRes, pRes] = await Promise.all([
        api.myApplications({ limit: 50 }),
        api.savedPosts({ limit: 50 }),
        api.myPayments({ limit: 50 }),
      ]);
      setApps(aRes.applications || []);
      setSaved(sRes.posts || []);
      setPayments(pRes.payments || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const acceptedCount = apps.filter((a) => a.status === 'accepted').length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold text-slate-900">Tutor Dashboard</h1>
            {user?.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Welcome, {user?.name || 'Tutor'} ({user?.userId})
            {user?.freeUnlockReplacements > 0
              ? ` • ${user.freeUnlockReplacements} free replacement unlock(s) available`
              : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/tutor/kyc" className="btn-secondary">
            <ShieldCheck className="h-4 w-4" /> KYC Verification
          </Link>
          <Link to="/tuitions" className="btn-primary">
            Find Tuitions
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-400">Applied</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">{apps.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-400">Accepted Matches</p>
          <p className="mt-1 text-3xl font-extrabold text-emerald-600">{acceptedCount}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-400">Saved Tuitions</p>
          <p className="mt-1 text-3xl font-extrabold text-brand-600">{saved.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-400">KYC Status</p>
          <div className="mt-2">
            <StatusBadge status={user?.kycStatus || 'none'} />
          </div>
        </div>
      </div>

      <div className="mt-8 flex gap-2 border-b border-slate-200">
        {[
          { id: 'applications', label: `Applications (${apps.length})` },
          { id: 'saved', label: `Saved (${saved.length})` },
          { id: 'payments', label: `Payments (${payments.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
              tab === item.id
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {loading ? (
          <LoadingSpinner />
        ) : tab === 'applications' ? (
          apps.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No applications yet"
              description="Browse active tuition requirements and apply for free!"
              action={<Link to="/tuitions" className="btn-primary">Browse Tuitions</Link>}
            />
          ) : (
            <div className="space-y-4">
              {apps.map((app) => (
                <div key={app._id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-400">#{app.tuitionCode}</span>
                      <StatusBadge status={app.status} />
                      {app.contactUnlocked && <StatusBadge status="completed" label="Unlocked" />}
                      {app.demo?.status && app.demo.status !== 'none' && (
                        <StatusBadge status={app.demo.status} label={`Demo: ${app.demo.status}`} />
                      )}
                    </div>
                    <h3 className="mt-2 text-base font-bold text-slate-900">
                      {app.post?.title || `${app.post?.className || ''} ${app.post?.subject || 'Tuition'}`}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {[app.post?.area, app.post?.city].filter(Boolean).join(', ') || 'Online'} • Applied {formatDate(app.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link to={`/matches/${app._id}`} className={app.status === 'accepted' && !app.contactUnlocked ? 'btn-accent px-4 py-2 text-xs' : 'btn-primary px-4 py-2 text-xs'}>
                      {app.status === 'accepted' && !app.contactUnlocked ? `Unlock Contact (₹${app.unlockPriceInr})` : 'Open Match →'}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : tab === 'saved' ? (
          saved.length === 0 ? (
            <EmptyState icon={Bookmark} title="No saved tuitions" description="Bookmark interesting posts to apply later." />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {saved.map((p) => (
                <Link key={p._id} to={`/tuitions/${p.tuitionCode}`} className="card p-5 transition hover:border-brand-200">
                  <span className="text-xs font-bold text-slate-400">#{p.tuitionCode}</span>
                  <h3 className="mt-1 font-bold text-slate-900">{p.title || `${p.className} ${p.subject}`}</h3>
                  <p className="mt-1 text-xs text-slate-500">{formatCurrency(p.feeAmount)}/{p.feeType} • {p.city}</p>
                </Link>
              ))}
            </div>
          )
        ) : payments.length === 0 ? (
          <EmptyState icon={CreditCard} title="No payment receipts yet" description="Unlock receipts will appear here once you unlock an accepted match." />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Tuition</th>
                    <th className="px-5 py-3">Provider</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((pay) => (
                    <tr key={pay._id}>
                      <td className="px-5 py-3 text-xs text-slate-500">{formatDate(pay.paidAt || pay.createdAt)}</td>
                      <td className="px-5 py-3 font-medium text-slate-900">
                        #{pay.post?.tuitionCode} {pay.post?.subject || ''}
                      </td>
                      <td className="px-5 py-3 text-xs uppercase text-slate-500">{pay.provider}</td>
                      <td className="px-5 py-3 font-bold text-slate-900">₹{(pay.amountInPaise / 100).toFixed(0)}</td>
                      <td className="px-5 py-3"><StatusBadge status={pay.status === 'paid' ? 'approved' : pay.status} label={pay.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
