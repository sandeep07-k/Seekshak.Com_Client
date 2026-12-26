import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bookmark, BookmarkCheck, Calendar, Clock, Lock, MapPin } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/Feedback';
import { StatusBadge } from '../components/StatusBadge';
import { formatCurrency } from '../utils/format';

export const TuitionDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [viewer, setViewer] = useState({ isSaved: false, myApplication: null });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [proposedFee, setProposedFee] = useState('');
  const [demoRequestedDate, setDemoRequestedDate] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getPost(id);
      setPost(res.post);
      setViewer(res.viewer || { isSaved: false, myApplication: null });
    } catch {
      setPost(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id, user?.userId]);

  const toggleSave = async () => {
    if (!post) return;
    setBusy(true);
    try {
      if (viewer.isSaved) {
        await api.unsavePost(post._id);
        setViewer((v) => ({ ...v, isSaved: false }));
      } else {
        await api.savePost(post._id);
        setViewer((v) => ({ ...v, isSaved: true }));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      await api.applyPost(post._id, {
        message,
        ...(proposedFee ? { proposedFee: Number(proposedFee) } : {}),
        ...(demoRequestedDate ? { demoRequestedDate } : {}),
      });
      setFeedback('Application sent! You will be notified when the student responds.');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading tuition details..." />;
  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">Tuition post not found</h1>
        <Link to="/tuitions" className="btn-primary mt-4">Back to tuitions</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/tuitions" className="text-sm font-semibold text-brand-600 hover:underline">
        ← Back to Tuitions
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-3">
        <div className="card p-6 sm:p-8 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-400">#{post.tuitionCode}</span>
              <StatusBadge status={post.status} />
            </div>
            {user && (
              <button
                type="button"
                disabled={busy}
                onClick={toggleSave}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                {viewer.isSaved ? <BookmarkCheck className="h-4 w-4 text-brand-600" /> : <Bookmark className="h-4 w-4" />}
                {viewer.isSaved ? 'Saved' : 'Save'}
              </button>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
            {post.title || `${post.className} ${post.subject}`}
          </h1>
          <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-slate-500">
            <MapPin className="h-4 w-4 text-slate-400" />
            {[post.sublocality, post.area, post.city, post.state].filter(Boolean).join(', ') || 'Location flexible'}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Fee Budget</p>
              <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                {formatCurrency(post.feeAmount)} / {post.feeType}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Class / Board</p>
              <p className="mt-0.5 text-sm font-bold text-slate-800">
                {[post.className, post.educationBoard].filter(Boolean).join(' • ') || 'Any'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Mode</p>
              <p className="mt-0.5 text-sm font-bold capitalize text-slate-800">{post.modeOfClass}</p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Schedule</p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                <Calendar className="h-3.5 w-3.5" /> {post.classSchedule || 'Flexible'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Timing</p>
              <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                <Clock className="h-3.5 w-3.5" /> {post.classTiming || 'Flexible'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-400">Tutor Preference</p>
              <p className="mt-0.5 text-xs font-semibold capitalize text-slate-700">
                {post.gender || 'Any'}
              </p>
            </div>
          </div>

          {post.qualification && (
            <div className="mt-5">
              <h3 className="text-xs font-bold uppercase text-slate-500">Required Qualification</h3>
              <p className="mt-1 text-sm text-slate-700">{post.qualification}</p>
            </div>
          )}
          {post.specialReq && (
            <div className="mt-4">
              <h3 className="text-xs font-bold uppercase text-slate-500">Special Requirements</h3>
              <p className="mt-1 whitespace-pre-line text-sm text-slate-700">{post.specialReq}</p>
            </div>
          )}

          <div className="mt-6 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            <Lock className="h-4 w-4 shrink-0 text-slate-400" />
            Student phone &amp; email stay protected until your application is accepted and unlocked.
          </div>
        </div>

        {/* Right Action Card */}
        <div>
          {!user ? (
            <div className="card p-6 text-center">
              <h3 className="text-base font-bold text-slate-900">Apply for Free</h3>
              <p className="mt-1 text-sm text-slate-500">
                Log in as a tutor to apply to this tuition post with zero subscription cost.
              </p>
              <Link to="/login" state={{ from: `/tuitions/${id}` }} className="btn-primary mt-4 w-full">
                Log in to Apply
              </Link>
              <Link to="/register?role=tutor" className="btn-secondary mt-2 w-full">
                Create Tutor Account
              </Link>
            </div>
          ) : user.role === 'tutor' ? (
            viewer.myApplication && viewer.myApplication.status !== 'withdrawn' ? (
              <div className="card p-6">
                <h3 className="text-base font-bold text-slate-900">You Already Applied</h3>
                <div className="mt-3">
                  <StatusBadge status={viewer.myApplication.status} />
                </div>
                <p className="mt-3 text-sm text-slate-500">
                  Track status, unlock contact once accepted, and confirm your demo from your dashboard.
                </p>
                <Link to="/tutor/dashboard" className="btn-primary mt-4 w-full">
                  Go to Tutor Dashboard
                </Link>
              </div>
            ) : (
              <form onSubmit={handleApply} className="card p-6">
                <h3 className="text-base font-bold text-slate-900">Apply for Free</h3>
                <p className="mt-1 text-xs text-slate-500">
                  No fee to apply. Pay only if the student accepts your match.
                </p>
                {feedback && (
                  <div className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                    {feedback}
                  </div>
                )}
                {error && (
                  <div className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                    {error}
                  </div>
                )}
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="label">Message to Student</label>
                    <textarea
                      required
                      rows={4}
                      className="input-field"
                      placeholder="Briefly share your experience with this subject & class..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label">Proposed Fee (₹, optional)</label>
                    <input
                      type="number"
                      className="input-field"
                      placeholder="e.g. 4000"
                      value={proposedFee}
                      onChange={(e) => setProposedFee(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label">Preferred Demo Date (optional)</label>
                    <input
                      type="date"
                      className="input-field"
                      value={demoRequestedDate}
                      onChange={(e) => setDemoRequestedDate(e.target.value)}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy || post.status !== 'active'}
                    className="btn-accent w-full py-2.5"
                  >
                    {busy ? 'Submitting...' : post.status === 'active' ? 'Submit Free Application' : 'Post Closed'}
                  </button>
                </div>
              </form>
            )
          ) : (
            <div className="card p-6">
              <h3 className="text-base font-bold text-slate-900">Student Post View</h3>
              <p className="mt-1 text-sm text-slate-500">
                Manage your own tuition posts and applicants from your dashboard.
              </p>
              <Link to="/student/dashboard" className="btn-primary mt-4 w-full">
                My Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
