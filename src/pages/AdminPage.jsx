import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { api } from '../api/client';
import { LoadingSpinner } from '../components/Feedback';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate } from '../utils/format';

export const AdminPage = () => {
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem('seekshak_admin_key') || '');
  const [inputKey, setInputKey] = useState('');
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [kycList, setKycList] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadAll = async (key) => {
    setLoading(true);
    setError('');
    try {
      const [ov, kyc, disp, usr, pst, pay] = await Promise.all([
        api.adminOverview(key),
        api.adminKycList(key, { status: 'pending' }),
        api.adminDisputes(key, { status: 'open' }),
        api.adminUsers(key, { limit: 30 }),
        api.adminPosts(key, { limit: 30 }),
        api.adminPayments(key, { limit: 30 }),
      ]);
      setOverview(ov.overview);
      setKycList(kyc.submissions || []);
      setDisputes(disp.disputes || []);
      setUsers(usr.users || []);
      setPosts(pst.posts || []);
      setPayments(pay.payments || []);
    } catch (err) {
      setError(err.message);
      if (err.status === 403 || err.status === 503) {
        sessionStorage.removeItem('seekshak_admin_key');
        setAdminKey('');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminKey) loadAll(adminKey);
  }, [adminKey]);

  const handleUnlockAdmin = (e) => {
    e.preventDefault();
    const k = inputKey.trim();
    if (!k) return;
    sessionStorage.setItem('seekshak_admin_key', k);
    setAdminKey(k);
  };

  const reviewKyc = async (tutorUserId, decision) => {
    const rejectionReason = decision === 'reject' ? window.prompt('Rejection reason:') || '' : '';
    if (decision === 'reject' && !rejectionReason) return;
    await api.adminReviewKyc(adminKey, tutorUserId, { decision, rejectionReason });
    loadAll(adminKey);
  };

  const resolveDispute = async (appId, decision) => {
    const adminNote = window.prompt('Admin note (optional):') || '';
    await api.adminResolveDispute(adminKey, appId, { decision, adminNote });
    loadAll(adminKey);
  };

  const toggleUser = async (userId, isActive) => {
    await api.adminUpdateUserStatus(adminKey, userId, !isActive);
    loadAll(adminKey);
  };

  if (!adminKey) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md items-center px-4 py-12">
        <form onSubmit={handleUnlockAdmin} className="card w-full p-7">
          <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">Admin Console</h1>
          <p className="mt-1 text-sm text-slate-500">Enter your server ADMIN_API_KEY to continue.</p>
          {error && <p className="mt-3 text-xs font-semibold text-rose-600">{error}</p>}
          <input
            type="password"
            required
            className="input-field mt-4"
            placeholder="ADMIN_API_KEY"
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
          />
          <button type="submit" className="btn-primary mt-4 w-full">Unlock Console</button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold text-slate-900">Admin Dashboard</h1>
        <button
          type="button"
          className="btn-secondary px-4 py-2 text-xs"
          onClick={() => {
            sessionStorage.removeItem('seekshak_admin_key');
            setAdminKey('');
          }}
        >
          Lock Console
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200">
        {['overview', 'kyc', 'disputes', 'users', 'posts', 'payments'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`border-b-2 px-4 py-2.5 text-sm font-bold capitalize transition ${
              tab === t ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500'
            }`}
          >
            {t}
            {t === 'kyc' && kycList.length > 0 ? ` (${kycList.length})` : ''}
            {t === 'disputes' && disputes.length > 0 ? ` (${disputes.length})` : ''}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading admin data..." />
      ) : tab === 'overview' && overview ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card p-5"><p className="text-xs font-bold uppercase text-slate-400">Total Users</p><p className="mt-1 text-3xl font-extrabold">{overview.users.total}</p><p className="mt-1 text-xs text-slate-500">{overview.users.students} students • {overview.users.tutors} tutors</p></div>
          <div className="card p-5"><p className="text-xs font-bold uppercase text-slate-400">Active Posts</p><p className="mt-1 text-3xl font-extrabold text-brand-600">{overview.posts.active}</p><p className="mt-1 text-xs text-slate-500">{overview.posts.total} total posts</p></div>
          <div className="card p-5"><p className="text-xs font-bold uppercase text-slate-400">Revenue</p><p className="mt-1 text-3xl font-extrabold text-emerald-600">₹{overview.revenue.totalRevenueInr}</p><p className="mt-1 text-xs text-slate-500">{overview.revenue.paidUnlocks} paid • {overview.revenue.freePromoUnlocks} free</p></div>
          <div className="card p-5"><p className="text-xs font-bold uppercase text-slate-400">Action Queue</p><p className="mt-1 text-3xl font-extrabold text-amber-600">{overview.actionQueue.pendingKycCount + overview.actionQueue.openDisputesCount}</p><p className="mt-1 text-xs text-slate-500">{overview.actionQueue.pendingKycCount} KYC • {overview.actionQueue.openDisputesCount} disputes</p></div>
        </div>
      ) : tab === 'kyc' ? (
        <div className="mt-6 space-y-3">
          {kycList.length === 0 ? <div className="card p-6 text-sm text-slate-500">No pending KYC submissions.</div> : kycList.map((k) => (
            <div key={k._id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="font-bold text-slate-900">{k.tutor?.name} ({k.tutorUserId})</p>
                <p className="text-xs text-slate-500">{k.idType.toUpperCase()} {k.idLast4 ? `••••${k.idLast4}` : ''} • {k.qualificationNote}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => reviewKyc(k.tutorUserId, 'approve')} className="btn-primary px-3 py-1.5 text-xs">Approve</button>
                <button type="button" onClick={() => reviewKyc(k.tutorUserId, 'reject')} className="btn-secondary px-3 py-1.5 text-xs text-rose-600">Reject</button>
              </div>
            </div>
          ))}
        </div>
      ) : tab === 'disputes' ? (
        <div className="mt-6 space-y-3">
          {disputes.length === 0 ? <div className="card p-6 text-sm text-slate-500">No open disputes.</div> : disputes.map((d) => (
            <div key={d._id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="font-bold text-slate-900">Tuition #{d.tuitionCode} — {d.dispute.reason.replace(/_/g, ' ')}</p>
                <p className="text-xs text-slate-500">Tutor: {d.tutor?.name} • Student: {d.student?.name}</p>
                {d.dispute.description && <p className="mt-1 text-xs text-slate-600">{d.dispute.description}</p>}
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => resolveDispute(d._id, 'grant_replacement')} className="btn-primary px-3 py-1.5 text-xs">Grant Replacement</button>
                <button type="button" onClick={() => resolveDispute(d._id, 'reject')} className="btn-secondary px-3 py-1.5 text-xs text-rose-600">Reject</button>
              </div>
            </div>
          ))}
        </div>
      ) : tab === 'users' ? (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
              <tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.userId}>
                  <td className="px-4 py-3"><p className="font-bold">{u.name || '—'}</p><p className="text-xs text-slate-500">{u.email || u.phone}</p></td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3"><StatusBadge status={u.isActive ? 'active' : 'expired'} label={u.isActive ? 'Active' : 'Suspended'} /></td>
                  <td className="px-4 py-3"><button type="button" onClick={() => toggleUser(u.userId, u.isActive)} className="btn-secondary px-3 py-1 text-xs">{u.isActive ? 'Suspend' : 'Reactivate'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === 'posts' ? (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
              <tr><th className="px-4 py-3">Code</th><th className="px-4 py-3">Title</th><th className="px-4 py-3">City</th><th className="px-4 py-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {posts.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3 font-bold">#{p.tuitionCode}</td>
                  <td className="px-4 py-3">{p.title || p.subject}</td>
                  <td className="px-4 py-3 text-slate-500">{p.city}</td>
                  <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500">
              <tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Tutor</th><th className="px-4 py-3">Provider</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((pay) => (
                <tr key={pay._id}>
                  <td className="px-4 py-3 text-xs text-slate-500">{formatDate(pay.paidAt || pay.createdAt)}</td>
                  <td className="px-4 py-3">{pay.payer?.name || pay.payerUserId}</td>
                  <td className="px-4 py-3 text-xs uppercase">{pay.provider}</td>
                  <td className="px-4 py-3 font-bold">₹{(pay.amountInPaise / 100).toFixed(0)}</td>
                  <td className="px-4 py-3"><StatusBadge status={pay.status === 'paid' ? 'approved' : pay.status} label={pay.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
