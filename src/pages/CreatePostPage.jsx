import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LocateFixed } from 'lucide-react';
import { api } from '../api/client';

export const CreatePostPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    className: '',
    subject: '',
    educationBoard: 'CBSE',
    feeAmount: '',
    feeType: 'monthly',
    modeOfClass: 'offline',
    classSchedule: '5 days/week',
    classTiming: '',
    gender: 'any',
    qualification: '',
    specialReq: '',
    area: '',
    city: '',
    state: '',
    country: 'India',
    latitude: '',
    longitude: '',
  });
  const [error, setError] = useState('');
  const [locNotice, setLocNotice] = useState('');
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const reverseGeocodeViaServer = async (lat, lon) => {
    const res = await api.reverseGeocode(lat, lon);
    const addr = res?.address || {};
    setForm((f) => ({
      ...f,
      area: addr.area || f.area,
      city: addr.city || f.city,
      state: addr.state || f.state,
      country: addr.country || f.country,
    }));
    return addr;
  };

  const detectLocation = async () => {
    setError('');
    setLocNotice('');
    setLocating(true);

    if (!window.isSecureContext) {
      setError('Browser GPS requires HTTPS or http://localhost. Please enter your area and city manually.');
      setLocating(false);
      return;
    }

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser. Please enter your area and city manually.');
      setLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const accuracy = Math.round(pos.coords.accuracy || 0);
        setForm((f) => ({
          ...f,
          latitude: lat.toFixed(6),
          longitude: lon.toFixed(6),
        }));
        try {
          await reverseGeocodeViaServer(lat, lon);
          if (accuracy > 500) {
            setLocNotice('Location detected (approximate). Please check your Area / Locality.');
          } else {
            setLocNotice('Location detected! Please verify your area and city.');
          }
        } catch {
          setLocNotice('Location detected. Please enter your area and city.');
        } finally {
          setLocating(false);
        }
      },
      (geoErr) => {
        if (geoErr.code === 1) {
          setError(
            'Location permission is blocked in your browser. Allow Location in the address bar, or enter your area and city manually.'
          );
        } else if (geoErr.code === 3) {
          setError('GPS request timed out. Please try again or enter your area and city manually.');
        } else {
          setError(
            'Your device/browser could not provide an accurate GPS fix. Please enter your area and city manually.'
          );
        }
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        title: form.title,
        className: form.className,
        subject: form.subject,
        educationBoard: form.educationBoard,
        fee: form.feeAmount,
        feeAmount: Number(form.feeAmount) || 0,
        feeType: form.feeType,
        modeOfClass: form.modeOfClass,
        classSchedule: form.classSchedule,
        classTiming: form.classTiming,
        gender: form.gender,
        qualification: form.qualification,
        specialReq: form.specialReq,
        area: form.area,
        city: form.city,
        state: form.state,
        country: form.country,
        ...(form.latitude && form.longitude
          ? { latitude: Number(form.latitude), longitude: Number(form.longitude) }
          : {}),
      };
      await api.createPost(payload);
      navigate('/student/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link to="/student/dashboard" className="text-sm font-semibold text-brand-600 hover:underline">
        ← Back to Dashboard
      </Link>
      <div className="card mt-4 p-6 sm:p-8">
        <h1 className="text-2xl font-extrabold text-slate-900">Post Tuition Requirement (Free)</h1>
        <p className="mt-1 text-sm text-slate-500">
          Your contact details stay hidden until you accept a tutor and they unlock the match.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Post Title</label>
            <input
              required
              className="input-field"
              placeholder="e.g. Class 10 CBSE Maths & Science Home Tutor"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
            />
          </div>
          <div>
            <label className="label">Class / Grade</label>
            <input
              required
              className="input-field"
              placeholder="e.g. Class 10"
              value={form.className}
              onChange={(e) => set('className', e.target.value)}
            />
          </div>
          <div>
            <label className="label">Subject(s)</label>
            <input
              required
              className="input-field"
              placeholder="e.g. Mathematics, Physics"
              value={form.subject}
              onChange={(e) => set('subject', e.target.value)}
            />
          </div>
          <div>
            <label className="label">Education Board</label>
            <select className="input-field" value={form.educationBoard} onChange={(e) => set('educationBoard', e.target.value)}>
              {['CBSE', 'ICSE', 'State Board', 'IB', 'IGCSE', 'College / Competitive', 'Other'].map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Mode of Class</label>
            <select className="input-field" value={form.modeOfClass} onChange={(e) => set('modeOfClass', e.target.value)}>
              <option value="offline">Offline</option>
              <option value="home">Home Tuition</option>
              <option value="online">Online</option>
              <option value="both">Both</option>
            </select>
          </div>
          <div>
            <label className="label">Fee Budget (₹)</label>
            <input
              type="number"
              required
              min={0}
              className="input-field"
              placeholder="e.g. 4000"
              value={form.feeAmount}
              onChange={(e) => set('feeAmount', e.target.value)}
            />
          </div>
          <div>
            <label className="label">Fee Type</label>
            <select className="input-field" value={form.feeType} onChange={(e) => set('feeType', e.target.value)}>
              <option value="monthly">Monthly</option>
              <option value="hourly">Hourly</option>
              <option value="negotiable">Negotiable</option>
            </select>
          </div>
          <div>
            <label className="label">Schedule</label>
            <input
              className="input-field"
              placeholder="e.g. Mon–Fri"
              value={form.classSchedule}
              onChange={(e) => set('classSchedule', e.target.value)}
            />
          </div>
          <div>
            <label className="label">Preferred Timing</label>
            <input
              className="input-field"
              placeholder="e.g. 5:00 PM – 6:30 PM"
              value={form.classTiming}
              onChange={(e) => set('classTiming', e.target.value)}
            />
          </div>
          <div>
            <label className="label">Tutor Gender Preference</label>
            <select className="input-field" value={form.gender} onChange={(e) => set('gender', e.target.value)}>
              <option value="any">Any</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
            </select>
          </div>
          <div>
            <label className="label">Preferred Qualification</label>
            <input
              className="input-field"
              placeholder="e.g. B.Tech / M.Sc"
              value={form.qualification}
              onChange={(e) => set('qualification', e.target.value)}
            />
          </div>

          <div className="sm:col-span-2 mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-5">
            <h2 className="text-sm font-bold text-slate-900">Location Details</h2>
            <button type="button" disabled={locating} onClick={detectLocation} className="btn-secondary px-3 py-1.5 text-xs">
              <LocateFixed className={`h-3.5 w-3.5 ${locating ? 'animate-spin' : ''}`} />
              {locating ? 'Detecting...' : 'Use GPS'}
            </button>
          </div>
          {locNotice && (
            <div className="sm:col-span-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-700">
              {locNotice}
            </div>
          )}
          <div>
            <label className="label">Area / Locality</label>
            <input className="input-field" placeholder="e.g. Boring Road" value={form.area} onChange={(e) => set('area', e.target.value)} />
          </div>
          <div>
            <label className="label">City</label>
            <input required className="input-field" placeholder="e.g. Patna" value={form.city} onChange={(e) => set('city', e.target.value)} />
          </div>
          <div>
            <label className="label">State</label>
            <input className="input-field" placeholder="e.g. Bihar" value={form.state} onChange={(e) => set('state', e.target.value)} />
          </div>

          <div className="sm:col-span-2">
            <label className="label">Special Requirements</label>
            <textarea
              rows={3}
              className="input-field"
              placeholder="Exam prep goals, student focus areas, etc."
              value={form.specialReq}
              onChange={(e) => set('specialReq', e.target.value)}
            />
          </div>

          <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
            <Link to="/student/dashboard" className="btn-secondary">Cancel</Link>
            <button type="submit" disabled={submitting} className="btn-accent px-8">
              {submitting ? 'Publishing...' : 'Publish Tuition Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
