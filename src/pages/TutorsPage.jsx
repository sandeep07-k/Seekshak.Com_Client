import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BadgeCheck, MapPin, Search, Star, Users } from 'lucide-react';
import { api } from '../api/client';
import { Avatar } from '../components/Avatar';
import { EmptyState, LoadingSpinner } from '../components/Feedback';
import { Pagination } from '../components/Pagination';
import { formatCurrency } from '../utils/format';

export const TutorsPage = () => {
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState({
    subject: params.get('subject') || '',
    city: params.get('city') || '',
    mode: params.get('mode') || '',
    verifiedOnly: params.get('verifiedOnly') === 'true',
    sort: params.get('sort') || 'newest',
    page: Number(params.get('page')) || 1,
  });
  const [data, setData] = useState({ tutors: [], pagination: null });
  const [loading, setLoading] = useState(true);

  const fetchTutors = async (activeFilters) => {
    setLoading(true);
    try {
      const res = await api.listTutors({
        subject: activeFilters.subject,
        city: activeFilters.city,
        mode: activeFilters.mode,
        verifiedOnly: activeFilters.verifiedOnly ? 'true' : '',
        sort: activeFilters.sort,
        page: activeFilters.page,
        limit: 12,
      });
      setData({ tutors: res.tutors || [], pagination: res.pagination });
    } catch {
      setData({ tutors: [], pagination: null });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTutors(filters);
  }, [filters.page, filters.sort, filters.mode, filters.verifiedOnly]);

  const applyFilters = (e) => {
    e.preventDefault();
    const next = { ...filters, page: 1 };
    setFilters(next);
    const qs = new URLSearchParams();
    if (next.subject) qs.set('subject', next.subject);
    if (next.city) qs.set('city', next.city);
    if (next.mode) qs.set('mode', next.mode);
    if (next.verifiedOnly) qs.set('verifiedOnly', 'true');
    setParams(qs);
    fetchTutors(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-900">Find Verified Tutors</h1>
        <p className="mt-1 text-sm text-slate-500">
          Browse tutors by subject, city, teaching mode, and verification badge.
        </p>
      </div>

      <form onSubmit={applyFilters} className="card mb-8 grid gap-3 p-4 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input-field pl-10"
            placeholder="Subject (Maths, Physics, Coding...)"
            value={filters.subject}
            onChange={(e) => setFilters((f) => ({ ...f, subject: e.target.value }))}
          />
        </div>
        <div className="relative md:col-span-3">
          <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input-field pl-10"
            placeholder="City"
            value={filters.city}
            onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}
          />
        </div>
        <select
          className="input-field md:col-span-2"
          value={filters.mode}
          onChange={(e) => setFilters((f) => ({ ...f, mode: e.target.value, page: 1 }))}
        >
          <option value="">All modes</option>
          <option value="online">Online</option>
          <option value="offline">Offline</option>
          <option value="both">Both</option>
        </select>
        <select
          className="input-field md:col-span-2"
          value={filters.sort}
          onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value, page: 1 }))}
        >
          <option value="newest">Newest</option>
          <option value="rating">Top Rated</option>
          <option value="experience">Most Experienced</option>
          <option value="fee_low">Lowest Fee</option>
        </select>
        <button type="submit" className="btn-primary md:col-span-1">
          Go
        </button>
        <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 md:col-span-12">
          <input
            type="checkbox"
            checked={filters.verifiedOnly}
            onChange={(e) => setFilters((f) => ({ ...f, verifiedOnly: e.target.checked, page: 1 }))}
            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
          />
          Show Verified (KYC approved) tutors only
        </label>
      </form>

      {loading ? (
        <LoadingSpinner label="Searching tutors..." />
      ) : data.tutors.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No tutors matched your search"
          description="Try clearing a filter or broadening the subject/city."
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.tutors.map((t) => (
              <Link
                key={t.userId}
                to={`/tutors/${t.userId}`}
                className="card flex flex-col p-5 transition hover:border-brand-200 hover:shadow-soft"
              >
                <div className="flex items-start gap-3.5">
                  <Avatar src={t.profileImage} name={t.name} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="truncate font-bold text-slate-900">{t.name}</h3>
                      {t.isVerified && (
                        <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" title="Verified Tutor" />
                      )}
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                      {t.tutorProfile?.headline || 'Home & Online Tutor'}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {t.tutorProfile?.ratingAvg ? `${t.tutorProfile.ratingAvg} (${t.tutorProfile.ratingCount})` : 'New'}
                      </span>
                      {t.tutorProfile?.experienceYears > 0 && (
                        <span>{t.tutorProfile.experienceYears} yrs exp</span>
                      )}
                    </div>
                  </div>
                </div>

                {(t.tutorProfile?.subjects || []).length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {t.tutorProfile.subjects.slice(0, 4).map((sub) => (
                      <span
                        key={sub}
                        className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                  <span className="inline-flex items-center gap-1 text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {[t.area, t.city].filter(Boolean).join(', ') || 'Online'}
                  </span>
                  <span className="font-bold text-slate-900">
                    {t.tutorProfile?.monthlyFee
                      ? `${formatCurrency(t.tutorProfile.monthlyFee)}/mo`
                      : t.tutorProfile?.hourlyFee
                      ? `${formatCurrency(t.tutorProfile.hourlyFee)}/hr`
                      : 'Negotiable'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <Pagination
            pagination={data.pagination}
            onPageChange={(page) => setFilters((f) => ({ ...f, page }))}
          />
        </>
      )}
    </div>
  );
};
