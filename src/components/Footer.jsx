import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export const Footer = () => (
  <footer className="mt-auto border-t border-slate-200 bg-white">
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <BrandLogo />
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
            Connecting students with verified home and online tutors across India. Free for
            students, fair pay-per-match for tutors — zero wasted subscriptions.
          </p>
        </div>
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Explore</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li><Link to="/tuitions" className="hover:text-brand-600">Browse Tuitions</Link></li>
            <li><Link to="/tutors" className="hover:text-brand-600">Find Verified Tutors</Link></li>
            <li><Link to="/how-it-works" className="hover:text-brand-600">How It Works</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">Account</h4>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li><Link to="/register?role=student" className="hover:text-brand-600">Post Tuition (Free)</Link></li>
            <li><Link to="/register?role=tutor" className="hover:text-brand-600">Join as a Tutor</Link></li>
            <li><Link to="/login" className="hover:text-brand-600">Log in</Link></li>
            <li><Link to="/admin" className="hover:text-brand-600">Admin Console</Link></li>
          </ul>
        </div>
      </div>
      <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-400 sm:flex-row">
        <p>© {new Date().getFullYear()} Seekshak.com. All rights reserved.</p>
        <p>Built for students &amp; tutors.</p>
      </div>
    </div>
  </footer>
);
