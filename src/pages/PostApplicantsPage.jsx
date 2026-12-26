import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BadgeCheck, Mail, Phone, Star, Users } from 'lucide-react';
import { api } from '../api/client';
import { Avatar } from '../components/Avatar';
import { EmptyState, LoadingSpinner } from '../components/Feedback';
import { StatusBadge } from '../components/StatusBadge';
import { formatCurrency } from '../utils/format';

export const PostApplicantsPage = () => {
  const { postId } = useParams();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.postApplications(postId, { limit: 50 });
      setApps(res.applications || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [postId]);

  const setStatus = async (appId, status) => {
    setError('');
    try {
      await api.updateApplicationStatus(appId, { status });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/student/dashboard" className="text-sm font-semibold text-brand-600 hover:underline">
        ← Back to Dashboard
      </Link>
      <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Tutor Applicants</h1>
      <p className="mt-1 text-sm text-slate-500">
        Accept a tutor to match. Once they unlock contact details, you can confirm your demo class.
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="mt-6">
        {loading ? (
          <LoadingSpinner label="Loading applicants..." />
        ) : apps.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No applications yet"
            description="Tutors will appear here as soon as they apply to your tuition post."
          />
        ) : (
          <div className="space-y-4">
            {apps.map((app) => (
              <div key={app._id} className="card p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <Avatar src={app.tutor?.profileImage} name={app.tutor?.name} size="md" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/tutors/${app.tutor?.userId}`}
                          className="font-bold text-slate-900 hover:text-brand-600"
                        >
                          {app.tutor?.name}
                        </Link>
                        {app.tutor?.isVerified && (
                          <BadgeCheck className="h-4 w-4 text-emerald-600" title="Verified Tutor" />
                        )}
                        <StatusBadge status={app.status} />
                        {app.contactUnlocked && <StatusBadge status="completed" label="Contact Unlocked" />}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {app.tutor?.tutorProfile?.experienceYears || 0} yrs exp •{' '}
                        <span className="inline-flex items-center gap-0.5 font-semibold text-amber-600">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {app.tutor?.tutorProfile?.ratingAvg || 'New'}
                        </span>
                        {app.proposedFee ? ` • Proposed: ${formatCurrency(app.proposedFee)}` : ''}
                      </p>
                      {app.message && (
                        <p className="mt-2 max-w-2xl text-sm text-slate-600">{app.message}</p>
                      )}
                      {app.tutorContact && (
                        <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-emerald-700">
                          {app.tutorContact.phone && (
                            <a href={`tel:${app.tutorContact.phone}`} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1">
                              <Phone className="h-3.5 w-3.5" /> {app.tutorContact.phone}
                            </a>
                          )}
                          {app.tutorContact.email && (
                            <a href={`mailto:${app.tutorContact.email}`} className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1">
                              <Mail className="h-3.5 w-3.5" /> {app.tutorContact.email}
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {app.status === 'pending' && (
                      <button type="button" onClick={() => setStatus(app._id, 'shortlisted')} className="btn-secondary px-3 py-1.5 text-xs">
                        Shortlist
                      </button>
                    )}
                    {['pending', 'shortlisted'].includes(app.status) && (
                      <>
                        <button type="button" onClick={() => setStatus(app._id, 'accepted')} className="btn-primary px-3.5 py-1.5 text-xs">
                          Accept Tutor
                        </button>
                        <button type="button" onClick={() => setStatus(app._id, 'rejected')} className="btn-secondary px-3 py-1.5 text-xs text-rose-600">
                          Reject
                        </button>
                      </>
                    )}
                    {app.status === 'accepted' && (
                      <Link to={`/matches/${app._id}`} className="btn-accent px-4 py-2 text-xs">
                        Open Match &amp; Demo →
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
