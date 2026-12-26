import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';

export const HowItWorksPage = () => {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    api.paymentConfig().then(setConfig).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Fair, Transparent Matching on Seekshak.com
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-slate-500">
          No wasted monthly subscriptions. Tutors only pay when an actual student accepts their
          application.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="card p-7">
          <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">
            For Students
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-slate-900">100% Free Forever</h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            {[
              'Post your tuition requirement with class, subject, board, timings, and budget.',
              'Your phone number & email stay completely hidden until you accept a tutor.',
              'Compare KYC-verified tutors, ratings, experience, and proposed fees.',
              'Accept a tutor, confirm your demo class, and leave a review afterward.',
            ].map((text) => (
              <li key={text} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <Link to="/register?role=student" className="btn-primary mt-6 w-full">
            Post Tuition Free
          </Link>
        </div>

        <div className="card p-7">
          <span className="rounded-full bg-accent-50 px-3 py-1 text-xs font-bold text-accent-600">
            For Tutors
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-slate-900">
            Pay-Per-Unlock {config ? `— ₹${config.unlockPriceInr} / Match` : ''}
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-slate-600">
            {[
              'Create your profile, upload KYC docs for the Verified Tutor badge, and apply for FREE.',
              'Only pay a one-time unlock fee after a student actually accepts your application.',
              config?.firstUnlockFree
                ? 'Launch Bonus: Your very first accepted match unlocks completely FREE!'
                : 'Zero recurring subscription fees — stop anytime with no wasted balance.',
              `Fake or unreachable number? Report within ${config?.disputeWindowHours || 48}h for 1 free replacement unlock.`,
            ].map((text) => (
              <li key={text} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <Link to="/register?role=tutor" className="btn-accent mt-6 w-full">
            Join as a Tutor
          </Link>
        </div>
      </div>

      <div className="card mt-8 grid gap-6 p-7 sm:grid-cols-3">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">Contact Privacy</h3>
            <p className="mt-1 text-xs text-slate-500">
              No spam calls. Both sides see phone/email only after acceptance &amp; unlock.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">Verified Tutors</h3>
            <p className="mt-1 text-xs text-slate-500">
              KYC documents are stored privately and reviewed before granting the badge.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent-500" />
          <div>
            <h3 className="text-sm font-bold text-slate-900">Bad-Lead Protection</h3>
            <p className="mt-1 text-xs text-slate-500">
              Report invalid numbers before a demo for a free replacement unlock on your next match.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
