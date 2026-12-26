import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarCheck,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { api } from '../api/client';
import { Avatar } from '../components/Avatar';
import { formatCurrency } from '../utils/format';

export const HomePage = () => {
  const [searchTab, setSearchTab] = useState('tutors');
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [tutors, setTutors] = useState([]);
  const [posts, setPosts] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.listTutors({ limit: 3, sort: 'rating' }).then((r) => setTutors(r.tutors || [])).catch(() => {});
    api.listPosts({ limit: 3 }).then((r) => setPosts(r.posts || [])).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('subject', query.trim());
    if (city.trim()) params.set('city', city.trim());
    navigate(`/${searchTab}?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-brand-50/70 via-white to-slate-50">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3.5 py-1 text-xs font-semibold text-brand-700 shadow-sm">
              <ShieldCheck className="h-3.5 w-3.5" /> Free for Students • Pay Only on Accepted Match
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Find the Right{' '}
              <span className="bg-gradient-to-r from-[#635BFF] via-[#3579F6] to-[#0EA5E9] bg-clip-text text-transparent">
                Home &amp; Online Tutor
              </span>{' '}
              Near You
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Post your tuition requirement for free, compare KYC-verified tutors, and schedule a
              confirmed demo class — with zero wasted subscriptions.
            </p>

            {/* Quick Search Box */}
            <div className="card mx-auto mt-9 max-w-2xl p-2 shadow-soft">
              <div className="mb-2 flex gap-1 rounded-xl bg-slate-100 p-1">
                <button
                  type="button"
                  onClick={() => setSearchTab('tutors')}
                  className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                    searchTab === 'tutors' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Find Tutors
                </button>
                <button
                  type="button"
                  onClick={() => setSearchTab('tuitions')}
                  className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                    searchTab === 'tuitions' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  Browse Tuitions
                </button>
              </div>
              <form onSubmit={handleSearch} className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    className="input-field border-slate-200 pl-10"
                    placeholder="Subject (e.g. Maths, Physics, English)"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <div className="relative sm:w-44">
                  <MapPin className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    className="input-field border-slate-200 pl-10"
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-primary px-6">
                  Search
                </button>
              </form>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to="/register?role=student" className="btn-accent">
                Post Tuition Free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/register?role=tutor" className="btn-secondary">
                Become a Verified Tutor
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How Seekshak Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            How Seekshak.com Works
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Simple, private, and built on trust for both students and tutors.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: BookOpen,
              step: '01',
              title: 'Student Posts Free',
              desc: 'Share class, subject, board, fee budget, and preferred mode. Phone & email stay private.',
            },
            {
              icon: Users,
              step: '02',
              title: 'Tutors Apply Free',
              desc: 'Nearby qualified tutors apply with their message and fee — no subscription required.',
            },
            {
              icon: Lock,
              step: '03',
              title: 'Unlock on Match',
              desc: 'Once a student accepts, the tutor unlocks verified contact details for a small one-time fee.',
            },
            {
              icon: CalendarCheck,
              step: '04',
              title: 'Confirm Your Demo',
              desc: 'Propose and mutually confirm the demo timing. Fake/unreachable number? Get a free replacement.',
            },
          ].map((item) => (
            <div key={item.step} className="card p-6 transition hover:-translate-y-0.5 hover:shadow-soft">
              <div className="flex items-center justify-between">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <item.icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-extrabold text-slate-300">{item.step}</span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Live Tutors Preview */}
      {tutors.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Top Tutors</h2>
              <p className="mt-1 text-sm text-slate-500">Connect with rated and verified educators.</p>
            </div>
            <Link to="/tutors" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              View all →
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {tutors.map((t) => (
              <Link key={t.userId} to={`/tutors/${t.userId}`} className="card p-5 transition hover:border-brand-200 hover:shadow-soft">
                <div className="flex items-start gap-3.5">
                  <Avatar src={t.profileImage} name={t.name} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="truncate font-bold text-slate-900">{t.name}</h3>
                      {t.isVerified && <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" title="Verified Tutor" />}
                    </div>
                    <p className="truncate text-xs text-slate-500">
                      {t.tutorProfile?.headline || (t.tutorProfile?.subjects || []).slice(0, 2).join(', ') || 'Tutor'}
                    </p>
                    <div className="mt-2 flex items-center gap-3 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {t.tutorProfile?.ratingAvg || 'New'}
                      </span>
                      {t.city && (
                        <span className="inline-flex items-center gap-1 truncate">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" /> {t.city}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Live Tuition Posts Preview */}
      {posts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Latest Tuition Posts</h2>
              <p className="mt-1 text-sm text-slate-500">Tutors apply free to active requirements.</p>
            </div>
            <Link to="/tuitions" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              View all →
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {posts.map((p) => (
              <Link key={p._id} to={`/tuitions/${p.tuitionCode}`} className="card p-5 transition hover:border-brand-200 hover:shadow-soft">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>#{p.tuitionCode}</span>
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 capitalize text-brand-700">
                    {p.modeOfClass}
                  </span>
                </div>
                <h3 className="mt-3 line-clamp-1 font-bold text-slate-900">
                  {p.title || `${p.className} ${p.subject}`}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {[p.city, p.area].filter(Boolean).join(', ') || 'Location flexible'}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-sm font-extrabold text-slate-900">
                    {formatCurrency(p.feeAmount)}
                    <span className="text-xs font-normal text-slate-500">/{p.feeType}</span>
                  </span>
                  <span className="text-xs font-semibold text-brand-600">View &amp; Apply →</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500 px-6 py-12 text-center text-white shadow-soft sm:px-12">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Ready to Start Learning or Teaching?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-brand-100 sm:text-base">
            Join Seekshak.com today — free for students, and tutors pay only when a real student
            accepts their application.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/register?role=student" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-700 shadow-sm transition hover:bg-brand-50">
              I&apos;m a Student
            </Link>
            <Link to="/register?role=tutor" className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20">
              I&apos;m a Tutor
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
