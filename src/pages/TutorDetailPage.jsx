import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BadgeCheck, BookOpen, Briefcase, MapPin, Star } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Avatar } from '../components/Avatar';
import { LoadingSpinner } from '../components/Feedback';
import { formatCurrency, formatDate } from '../utils/format';

export const TutorDetailPage = () => {
  const { userId } = useParams();
  const { user } = useAuth();
  const [tutor, setTutor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [feedback, setFeedback] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.getTutor(userId);
      setTutor(res.tutor);
      setReviews(res.reviews || []);
    } catch {
      setTutor(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [userId]);

  const submitReview = async (e) => {
    e.preventDefault();
    setSavingReview(true);
    setFeedback('');
    try {
      await api.saveTutorReview(userId, { rating: Number(rating), comment });
      setComment('');
      setFeedback('Review saved!');
      await load();
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setSavingReview(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading tutor profile..." />;
  if (!tutor) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">Tutor not found</h1>
        <Link to="/tutors" className="btn-primary mt-4">Back to tutors</Link>
      </div>
    );
  }

  const tp = tutor.tutorProfile || {};

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/tutors" className="text-sm font-semibold text-brand-600 hover:underline">
        ← Back to Tutors
      </Link>

      <div className="card mt-4 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar src={tutor.profileImage} name={tutor.name} size="xl" />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold text-slate-900">{tutor.name}</h1>
              {tutor.isVerified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 border border-emerald-200">
                  <BadgeCheck className="h-3.5 w-3.5" /> Verified Tutor
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-600">{tp.headline || 'Qualified Home & Online Tutor'}</p>
            <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {tp.ratingAvg ? `${tp.ratingAvg} (${tp.ratingCount} reviews)` : 'No reviews yet'}
              </span>
              {tp.experienceYears > 0 && (
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="h-4 w-4 text-slate-400" /> {tp.experienceYears} years experience
                </span>
              )}
              {(tutor.area || tutor.city) && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-slate-400" /> {[tutor.area, tutor.city].filter(Boolean).join(', ')}
                </span>
              )}
            </div>
          </div>
          <div className="rounded-2xl bg-brand-50 px-5 py-4 text-center">
            <p className="text-[11px] font-bold uppercase text-brand-600">Fees</p>
            <p className="mt-0.5 text-xl font-extrabold text-brand-900">
              {tp.monthlyFee ? `${formatCurrency(tp.monthlyFee)}/mo` : tp.hourlyFee ? `${formatCurrency(tp.hourlyFee)}/hr` : 'Negotiable'}
            </p>
            <p className="mt-1 text-xs capitalize text-brand-700">Mode: {tp.teachingMode || 'both'}</p>
          </div>
        </div>

        {tp.bio && (
          <div className="mt-6 border-t border-slate-100 pt-6">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">About</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{tp.bio}</p>
          </div>
        )}

        <div className="mt-6 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-3">
          <div>
            <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-slate-500">
              <BookOpen className="h-3.5 w-3.5" /> Subjects
            </h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(tp.subjects || []).length ? tp.subjects.map((s) => (
                <span key={s} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{s}</span>
              )) : <span className="text-xs text-slate-400">Not listed</span>}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase text-slate-500">Classes &amp; Boards</h3>
            <p className="mt-2 text-sm text-slate-700">
              {[...(tp.classesTaught || []), ...(tp.educationBoards || [])].join(', ') || 'All levels'}
            </p>
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase text-slate-500">Qualifications</h3>
            <p className="mt-2 text-sm text-slate-700">
              {(tp.qualifications || []).join(', ') || 'Not listed'}
            </p>
          </div>
        </div>

        <p className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-500">
          For privacy, phone &amp; email stay hidden until you post a tuition requirement, accept this tutor, and they unlock the match.
        </p>
      </div>

      {/* Reviews */}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="text-lg font-extrabold text-slate-900">Student Reviews ({reviews.length})</h2>
          <div className="mt-4 space-y-3">
            {reviews.length === 0 ? (
              <div className="card p-6 text-sm text-slate-500">No reviews yet for this tutor.</div>
            ) : reviews.map((rev) => (
              <div key={rev._id} className="card p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Avatar src={rev.student?.profileImage} name={rev.student?.name} size="sm" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{rev.student?.name || 'Student'}</p>
                      <p className="text-[11px] text-slate-400">{formatDate(rev.createdAt)}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {rev.rating}/5
                  </span>
                </div>
                {rev.comment && <p className="mt-3 text-sm text-slate-600">{rev.comment}</p>}
              </div>
            ))}
          </div>
        </div>

        <div>
          {user?.role === 'student' ? (
            <form onSubmit={submitReview} className="card p-5">
              <h3 className="text-base font-bold text-slate-900">Leave a Review</h3>
              <div className="mt-4">
                <label className="label">Rating</label>
                <select className="input-field" value={rating} onChange={(e) => setRating(e.target.value)}>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>
              <div className="mt-3">
                <label className="label">Comment</label>
                <textarea
                  rows={3}
                  className="input-field"
                  placeholder="Share your demo or class experience..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                />
              </div>
              {feedback && <p className="mt-2 text-xs font-semibold text-brand-700">{feedback}</p>}
              <button type="submit" disabled={savingReview} className="btn-primary mt-4 w-full">
                {savingReview ? 'Saving...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <div className="card p-5 text-sm text-slate-500">
              <p className="font-bold text-slate-900">Need this tutor?</p>
              <p className="mt-1">Post your free tuition requirement so tutors can apply.</p>
              <Link to="/register?role=student" className="btn-primary mt-4 w-full">
                Post Tuition Free
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
