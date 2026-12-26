import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Plus, Trash2, Users } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { EmptyState, LoadingSpinner } from '../components/Feedback';
import { StatusBadge } from '../components/StatusBadge';
import { formatCurrency } from '../utils/format';

export const StudentDashboardPage = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.myPosts({ limit: 50 });
      setPosts(res.posts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const changeStatus = async (postId, status) => {
    setError('');
    setNotice('');
    try {
      const res = await api.updatePostStatus(postId, status);
      if (res.warning) setNotice(res.warning);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Delete this tuition post permanently?')) return;
    setError('');
    try {
      await api.deletePost(postId);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const activeCount = posts.filter((p) => p.status === 'active').length;
  const totalApplicants = posts.reduce((acc, p) => acc + (p.applicationsCount || 0), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Student Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Welcome, {user?.name || 'Student'} ({user?.userId}) — Manage your tuition posts &amp; tutors.
          </p>
        </div>
        <Link to="/student/post/new" className="btn-accent">
          <Plus className="h-4 w-4" /> Post Tuition Free
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-400">Total Posts</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">{posts.length}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-400">Active Posts</p>
          <p className="mt-1 text-3xl font-extrabold text-emerald-600">{activeCount}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-bold uppercase text-slate-400">Tutor Applications</p>
          <p className="mt-1 text-3xl font-extrabold text-brand-600">{totalApplicants}</p>
        </div>
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
          {notice}
        </div>
      )}

      <div className="mt-8">
        <h2 className="mb-4 text-lg font-extrabold text-slate-900">My Tuition Posts</h2>
        {loading ? (
          <LoadingSpinner label="Loading your posts..." />
        ) : posts.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="You haven't posted any tuition yet"
            description="Posting is 100% free. Share your requirements and verified tutors will apply."
            action={
              <Link to="/student/post/new" className="btn-primary">
                Create Your First Post
              </Link>
            }
          />
        ) : (
          <div className="space-y-4">
            {posts.map((p) => (
              <div key={p._id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-400">#{p.tuitionCode}</span>
                    <StatusBadge status={p.status} />
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-600">
                      {p.modeOfClass}
                    </span>
                  </div>
                  <Link
                    to={`/tuitions/${p.tuitionCode}`}
                    className="mt-2 block truncate text-base font-bold text-slate-900 hover:text-brand-600"
                  >
                    {p.title || `${p.className} ${p.subject}`}
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {formatCurrency(p.feeAmount)}/{p.feeType} • {[p.area, p.city].filter(Boolean).join(', ') || 'Online'} • Posted {p.postedDate}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link to={`/student/posts/${p._id}/applications`} className="btn-primary px-4 py-2 text-xs">
                    <Users className="h-3.5 w-3.5" /> Applicants ({p.applicationsCount || 0})
                  </Link>
                  {p.status === 'active' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => changeStatus(p._id, 'filled')}
                        className="btn-secondary px-3 py-2 text-xs"
                      >
                        Mark Filled
                      </button>
                      <button
                        type="button"
                        onClick={() => changeStatus(p._id, 'paused')}
                        className="btn-secondary px-3 py-2 text-xs"
                      >
                        Pause
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => changeStatus(p._id, 'active')}
                      className="btn-secondary px-3 py-2 text-xs"
                    >
                      Reactivate
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(p._id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete post"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
