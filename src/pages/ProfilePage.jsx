import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, LocateFixed, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Avatar } from '../components/Avatar';
import { LoadingSpinner } from '../components/Feedback';
import { getBestGpsPosition } from '../utils/geolocation';

const toList = (str) =>
  String(str || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const ProfilePage = () => {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);

  // Password change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwFeedback, setPwFeedback] = useState('');

  useEffect(() => {
    api.getProfile().then((res) => {
      const u = res.user;
      setUser(u);
      setForm({
        name: u.name || '',
        email: u.email || '',
        phone: u.phone || '',
        sublocality: u.sublocality || '',
        area: u.area || '',
        city: u.city || '',
        state: u.state || '',
        gradeClass: u.studentProfile?.gradeClass || '',
        educationBoard: u.studentProfile?.educationBoard || '',
        schoolName: u.studentProfile?.schoolName || '',
        preferredSubjects: (u.studentProfile?.preferredSubjects || []).join(', '),
        preferredMode: u.studentProfile?.preferredMode || '',
        learningGoals: u.studentProfile?.learningGoals || '',
        headline: u.tutorProfile?.headline || '',
        bio: u.tutorProfile?.bio || '',
        subjects: (u.tutorProfile?.subjects || []).join(', '),
        classesTaught: (u.tutorProfile?.classesTaught || []).join(', '),
        educationBoards: (u.tutorProfile?.educationBoards || []).join(', '),
        qualifications: (u.tutorProfile?.qualifications || []).join(', '),
        experienceYears: u.tutorProfile?.experienceYears || 0,
        monthlyFee: u.tutorProfile?.monthlyFee || 0,
        hourlyFee: u.tutorProfile?.hourlyFee || 0,
        teachingMode: u.tutorProfile?.teachingMode || 'both',
        gender: u.tutorProfile?.gender || '',
        languages: (u.tutorProfile?.languages || []).join(', '),
        availability: u.tutorProfile?.availability || '',
      });
    });
  }, []);

  if (!form) return <LoadingSpinner label="Loading profile..." />;
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback('');
    setError('');
    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        sublocality: form.sublocality,
        area: form.area,
        city: form.city,
        state: form.state,
        ...(user.role === 'student'
          ? {
              studentProfile: {
                gradeClass: form.gradeClass,
                educationBoard: form.educationBoard,
                schoolName: form.schoolName,
                preferredSubjects: toList(form.preferredSubjects),
                preferredMode: form.preferredMode,
                learningGoals: form.learningGoals,
              },
            }
          : {
              tutorProfile: {
                headline: form.headline,
                bio: form.bio,
                subjects: toList(form.subjects),
                classesTaught: toList(form.classesTaught),
                educationBoards: toList(form.educationBoards),
                qualifications: toList(form.qualifications),
                experienceYears: Number(form.experienceYears) || 0,
                monthlyFee: Number(form.monthlyFee) || 0,
                hourlyFee: Number(form.hourlyFee) || 0,
                teachingMode: form.teachingMode,
                gender: form.gender,
                languages: toList(form.languages),
                availability: form.availability,
              },
            }),
      };
      const res = await api.updateProfile(payload);
      setUser(res.user);
      setFeedback('Profile updated successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDetectLocation = async () => {
    setLocating(true);
    setError('');
    setFeedback('');
    try {
      const pos = await getBestGpsPosition({ targetAccuracyMeters: 30, timeoutMs: 8000 });
      const res = await api.updateLocation({
        latitude: Number(pos.coords.latitude.toFixed(6)),
        longitude: Number(pos.coords.longitude.toFixed(6)),
      });
      const loc = res.location || {};
      setForm((f) => ({
        ...f,
        sublocality: loc.sublocality || f.sublocality,
        area: loc.area || f.area,
        city: loc.city || f.city,
        state: loc.state || f.state,
      }));
      setUser((u) => ({
        ...u,
        sublocality: loc.sublocality || u.sublocality,
        area: loc.area || u.area,
        city: loc.city || u.city,
        state: loc.state || u.state,
        approxArea: loc.approxArea || u.approxArea,
      }));
      const accuracy = Math.round(pos.coords.accuracy || 0);
      setFeedback(
        accuracy > 500
          ? 'Location updated (approximate). Please check your Area / Locality.'
          : 'Location updated successfully!'
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLocating(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    const fd = new FormData();
    fd.append('profileImage', file);
    try {
      const res = await api.uploadProfileImage(fd);
      setUser((u) => ({ ...u, profileImage: res.imageUrl }));
      setFeedback('Profile photo updated!');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemoveImage = async () => {
    setError('');
    try {
      await api.removeProfileImage();
      setUser((u) => ({ ...u, profileImage: '' }));
      setFeedback('Profile photo removed.');
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwFeedback('');
    try {
      const res = await api.changePassword({ currentPassword, newPassword });
      setPwFeedback(res.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPwFeedback(err.message);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to permanently delete your account?')) return;
    try {
      await api.deleteMyAccount();
      await logout();
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-slate-900">Profile &amp; Settings</h1>
      <p className="mt-1 text-sm text-slate-500">Account ID: {user?.userId} • Role: {user?.role}</p>

      {feedback && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700">
          {feedback}
        </div>
      )}
      {error && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {/* Photo Card */}
      <div className="card mt-6 flex flex-wrap items-center gap-5 p-6">
        <Avatar src={user?.profileImage} name={user?.name} size="xl" />
        <div className="flex flex-wrap gap-2">
          <label className="btn-primary cursor-pointer px-4 py-2 text-xs">
            <Camera className="h-4 w-4" /> Upload Photo
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
          </label>
          {user?.profileImage && (
            <button type="button" onClick={handleRemoveImage} className="btn-secondary px-4 py-2 text-xs text-rose-600">
              <Trash2 className="h-4 w-4" /> Remove
            </button>
          )}
        </div>
      </div>

      {/* Main Profile Form */}
      <form onSubmit={handleSave} className="card mt-6 grid gap-4 p-6 sm:grid-cols-2">
        <div>
          <label className="label">Full Name</label>
          <input className="input-field" value={form.name} onChange={(e) => set('name', e.target.value)} />
        </div>
        <div>
          <label className="label">Email</label>
          <input type="email" className="input-field" value={form.email} onChange={(e) => set('email', e.target.value)} />
        </div>
        <div>
          <label className="label">Phone (kept private)</label>
          <input className="input-field" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        </div>
        <div className="sm:col-span-2 mt-2 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-sm font-bold text-slate-900">Location</span>
          <button type="button" disabled={locating} onClick={handleDetectLocation} className="btn-secondary px-3 py-1.5 text-xs">
            <LocateFixed className={`h-3.5 w-3.5 ${locating ? 'animate-spin' : ''}`} />
            {locating ? 'Detecting...' : 'Use GPS'}
          </button>
        </div>
        <div>
          <label className="label">Area / Locality</label>
          <input className="input-field" value={form.area} onChange={(e) => set('area', e.target.value)} />
        </div>
        <div>
          <label className="label">City</label>
          <input className="input-field" value={form.city} onChange={(e) => set('city', e.target.value)} />
        </div>
        <div>
          <label className="label">State</label>
          <input className="input-field" value={form.state} onChange={(e) => set('state', e.target.value)} />
        </div>

        {user?.role === 'student' ? (
          <>
            <div className="sm:col-span-2 mt-2 border-t border-slate-100 pt-4 text-sm font-bold text-slate-900">
              Student Details
            </div>
            <div>
              <label className="label">Class / Grade</label>
              <input className="input-field" value={form.gradeClass} onChange={(e) => set('gradeClass', e.target.value)} />
            </div>
            <div>
              <label className="label">Board</label>
              <input className="input-field" value={form.educationBoard} onChange={(e) => set('educationBoard', e.target.value)} />
            </div>
            <div>
              <label className="label">School / College</label>
              <input className="input-field" value={form.schoolName} onChange={(e) => set('schoolName', e.target.value)} />
            </div>
            <div>
              <label className="label">Preferred Mode</label>
              <select className="input-field" value={form.preferredMode} onChange={(e) => set('preferredMode', e.target.value)}>
                <option value="">Select</option>
                <option value="online">Online</option>
                <option value="offline">Offline</option>
                <option value="both">Both</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Preferred Subjects (comma separated)</label>
              <input className="input-field" value={form.preferredSubjects} onChange={(e) => set('preferredSubjects', e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Learning Goals</label>
              <textarea rows={2} className="input-field" value={form.learningGoals} onChange={(e) => set('learningGoals', e.target.value)} />
            </div>
          </>
        ) : (
          <>
            <div className="sm:col-span-2 mt-2 border-t border-slate-100 pt-4 text-sm font-bold text-slate-900">
              Tutor Profile
            </div>
            <div className="sm:col-span-2">
              <label className="label">Headline</label>
              <input className="input-field" placeholder="e.g. Experienced Maths & Physics Tutor (CBSE/JEE)" value={form.headline} onChange={(e) => set('headline', e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Bio</label>
              <textarea rows={3} className="input-field" value={form.bio} onChange={(e) => set('bio', e.target.value)} />
            </div>
            <div>
              <label className="label">Subjects (comma separated)</label>
              <input className="input-field" value={form.subjects} onChange={(e) => set('subjects', e.target.value)} />
            </div>
            <div>
              <label className="label">Classes Taught (comma separated)</label>
              <input className="input-field" value={form.classesTaught} onChange={(e) => set('classesTaught', e.target.value)} />
            </div>
            <div>
              <label className="label">Boards (comma separated)</label>
              <input className="input-field" value={form.educationBoards} onChange={(e) => set('educationBoards', e.target.value)} />
            </div>
            <div>
              <label className="label">Qualifications (comma separated)</label>
              <input className="input-field" value={form.qualifications} onChange={(e) => set('qualifications', e.target.value)} />
            </div>
            <div>
              <label className="label">Experience (Years)</label>
              <input type="number" min={0} className="input-field" value={form.experienceYears} onChange={(e) => set('experienceYears', e.target.value)} />
            </div>
            <div>
              <label className="label">Teaching Mode</label>
              <select className="input-field" value={form.teachingMode} onChange={(e) => set('teachingMode', e.target.value)}>
                <option value="both">Both</option>
                <option value="online">Online</option>
                <option value="offline">Offline</option>
              </select>
            </div>
            <div>
              <label className="label">Monthly Fee (₹)</label>
              <input type="number" min={0} className="input-field" value={form.monthlyFee} onChange={(e) => set('monthlyFee', e.target.value)} />
            </div>
            <div>
              <label className="label">Hourly Fee (₹)</label>
              <input type="number" min={0} className="input-field" value={form.hourlyFee} onChange={(e) => set('hourlyFee', e.target.value)} />
            </div>
            <div>
              <label className="label">Gender</label>
              <select className="input-field" value={form.gender} onChange={(e) => set('gender', e.target.value)}>
                <option value="">Prefer not to say</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Languages (comma separated)</label>
              <input className="input-field" value={form.languages} onChange={(e) => set('languages', e.target.value)} />
            </div>
          </>
        )}

        <div className="sm:col-span-2 flex justify-end pt-2">
          <button type="submit" disabled={saving} className="btn-primary px-8">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* Security Card */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <form onSubmit={handlePasswordChange} className="card p-6">
          <h2 className="text-base font-bold text-slate-900">Change Password</h2>
          <div className="mt-4 space-y-3">
            <input type="password" placeholder="Current password" className="input-field" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
            <input type="password" required minLength={8} placeholder="New password (8+ chars)" className="input-field" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            {pwFeedback && <p className="text-xs font-semibold text-brand-700">{pwFeedback}</p>}
            <button type="submit" className="btn-secondary w-full">Update Password</button>
          </div>
        </form>

        <div className="card border-rose-200 p-6">
          <h2 className="text-base font-bold text-rose-700">Danger Zone</h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            Delete your account permanently. If you have unlocked match records, personal details are anonymized while payment receipts are retained for audit.
          </p>
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" /> Delete My Account
          </button>
        </div>
      </div>
    </div>
  );
};
