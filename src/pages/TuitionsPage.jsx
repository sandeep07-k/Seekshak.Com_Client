import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, MapPin, Search } from 'lucide-react';
import { api } from '../api/client';
import { EmptyState, LoadingSpinner } from '../components/Feedback';
import { Pagination } from '../components/Pagination';
import { formatCurrency } from '../utils/format';

export const TuitionsPage = () => {
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState({
    subject: params.get('subject') || '',
    city: params.get('city') || '',
    modeOfClass: params.get('modeOfClass') || '',
    className: params.get('className') || '',
    sort: params.get('sort') || 'newest',
    page: Number(params.get('page')) || 1,
  });
  const [data, setData] = useState({ posts: [], pagination: null });
  const [loading, setLoading] = useState(true);

  const fetchPosts = async (activeFilters) => {
    setLoading(true);
    try {
      const res = await api.listPosts({ ...activeFilters, limit: 12 });
      setData({ posts: res.posts || [], pagination: res.pagination });
    } catch {
      setData({ posts: [], pagination: null });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(filters);
  }, [filters.page, filters.sort, filters.modeOfClass]);

  const applyFilters = (e) => {
    e.preventDefault();
    const next = { ...filters, page: 1 };
    setFilters(next);
    const qs = new URLSearchParams();
    if (next.subject) qs.set('subject', next.subject);
    if (next.city) qs.set('city', next.city);
    if (next.modeOfClass) qs.set('modeOfClass', next.modeOfClass);
    setParams(qs);
    fetchPosts(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Browse Tuition Posts</h1>
          <p className="mt-1 text-sm text-slate-500">
            Tutors apply completely free. Unlock contact only after a student accepts you.
          </p>
        </div>
        <Link to="/student/post/new" className="btn-accent">
          + Post Tuition Free
        </Link>
      </div>

      <form onSubmit={applyFilters} className="card mb-8 grid gap-3 p-4 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            className="input-field pl-10"
            placeholder="Subject (Maths, Science, English...)"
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
          value={filters.modeOfClass}
          onChange={(e) => setFilters((f) => ({ ...f, modeOfClass: e.target.value, page: 1 }))}
        >
          <option value="">All modes</option>
          <option value="online">Online</option>
          <option value="offline">Offline</option>
          <option value="home">Home</option>
          <option value="both">Both</option>
        </select>
        <select
          className="input-field md:col-span-2"
          value={filters.sort}
          onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value, page: 1 }))}
        >
          <option value="newest">Newest</option>
          <option value="fee_high">Highest Fee</option>
          <option value="fee_low">Lowest Fee</option>
        </select>
        <button type="submit" className="btn-primary md:col-span-1">
          Go
        </button>
      </form>

      {loading ? (
        <LoadingSpinner label="Loading tuitions..." />
      ) : data.posts.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No active tuition posts found"
          description="Check back soon or try removing a filter."
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.posts.map((p) => (
              <Link
                key={p._id}
                to={`/tuitions/${p.tuitionCode}`}
                className="card flex flex-col p-5 transition hover:border-brand-200 hover:shadow-soft"
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-400">#{p.tuitionCode} • {p.postedDate}</span>
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 capitalize text-brand-700">
                    {p.modeOfClass}
                  </span>
                </div>
                <h3 className="mt-3 line-clamp-1 text-base font-bold text-slate-900">
                  {p.title || `${p.className} ${p.subject}`}
                </h3>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {[p.className, p.educationBoard].filter(Boolean).join(' • ') || 'Board flexible'}
                </p>
                <p className="mt-2 inline-flex items-center gap-1 text-xs text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {[p.area, p.city].filter(Boolean).join(', ') || 'Location flexible'}
                </p>
                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3.5">
                  <span className="text-sm font-extrabold text-slate-900">
                    {formatCurrency(p.feeAmount)}
                    <span className="text-xs font-normal text-slate-500">/{p.feeType}</span>
                  </span>
                  <span className="text-xs font-semibold text-brand-600">
                    {p.applicationsCount || 0} applied • View →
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
