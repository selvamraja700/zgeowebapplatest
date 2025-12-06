// frontend/src/pages/RegisterPage.jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { api } from '../services/api.js';

const DEPARTMENTS = ['MCA', 'MSC', 'MCOM', 'MBA'];

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    fullName: '',
    password: '',
    department: 'MCA'
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // username availability flow
  const [usernameStatus, setUsernameStatus] = useState(null); // null | 'checking' | 'ok' | 'taken'
  const [usernameValidated, setUsernameValidated] = useState(false);
  const [usernameSuggestions, setUsernameSuggestions] = useState([]);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({ ...prev, [name]: value }));

    // If username changes, reset validation state
    if (name === 'username') {
      setUsernameStatus(null);
      setUsernameValidated(false);
      setUsernameSuggestions([]);
    }
  };

  const checkUsername = async () => {
    const username = form.username.trim();
    if (!username) return;

    setUsernameStatus('checking');
    setUsernameValidated(false);
    setUsernameSuggestions([]);

    try {
      const res = await api.get(`/auth/username-check/${encodeURIComponent(username)}`);

      if (res.data.available) {
        setUsernameStatus('ok');
        setUsernameValidated(true);
      } else {
        setUsernameStatus('taken');
        setUsernameValidated(true);
        setUsernameSuggestions(res.data.suggestions || []);
      }
    } catch {
      setUsernameStatus(null);
      setUsernameValidated(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // 🔒 Force username validation before submit
    if (!usernameValidated || usernameStatus !== 'ok') {
      setError('Please validate your username and make sure it is available before registering.');
      return;
    }

    setLoading(true);

    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const isDetailsDisabled = !usernameValidated || usernameStatus !== 'ok';

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-6">
      <div className="w-full max-w-md rounded-xl border bg-white p-6 shadow-sm">
        <h1 className="text-center text-2xl font-bold text-slate-800">Register</h1>
        <p className="mt-1 text-center text-xs text-slate-500">Create your account</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">

          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-slate-700">Username</label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                name="username"
                value={form.username}
                onChange={handleChange}
                className="w-full rounded-lg border px-3 py-2 text-sm bg-blue-50 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                required
              />
              <button
                type="button"
                onClick={checkUsername}
                className="whitespace-nowrap rounded-lg border border-blue-500 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 active:bg-blue-100"
              >
                Check
              </button>
            </div>

            {/* helper text */}
            <p className="mt-1 text-[11px] text-amber-600">
              ⚠ Please validate your username before filling the rest of the form.
            </p>

            {usernameStatus === 'checking' && (
              <p className="mt-1 text-[11px] text-slate-500">Checking availability…</p>
            )}
            {usernameStatus === 'ok' && (
              <p className="mt-1 text-[11px] text-emerald-600">
                ✅ Username is available. You can fill the remaining fields now.
              </p>
            )}
            {usernameStatus === 'taken' && (
              <div className="mt-1 text-[11px] text-rose-600">
                <p>❌ Username is already taken. Try one of these:</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {usernameSuggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({ ...prev, username: s }));
                        setUsernameStatus('ok');
                        setUsernameValidated(true);
                        setUsernameSuggestions([]);
                      }}
                      className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] text-rose-700 border border-rose-200 hover:bg-rose-100"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              disabled={isDetailsDisabled}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-blue-50 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none disabled:bg-slate-100 disabled:text-slate-400"
            />
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700">Full Name</label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              required
              disabled={isDetailsDisabled}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-blue-50 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none disabled:bg-slate-100 disabled:text-slate-400"
            />
          </div>

          {/* Password with Eye Toggle */}
          <div>
            <label className="block text-sm font-medium text-slate-700">Password</label>
            <div className="relative mt-1">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
                disabled={isDetailsDisabled}
                className="w-full rounded-lg border px-3 py-2 pr-10 text-sm bg-blue-50 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none disabled:bg-slate-100 disabled:text-slate-400"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-slate-700"
                tabIndex={-1}
              >
                {showPassword ? (
                  // Eye Off Icon
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                      d="M13.875 18.825A10.05 10.05 0 0112 19c-5.523 0-10-4.477-10-10
                       0-1.07.167-2.1.474-3.067M6.586 6.586A9.953 9.953 0 0112 5c5.523 0 
                       10 4.477 10 10 0 1.086-.174 2.13-.497 3.108M3 3l18 18"
                    />
                  </svg>
                ) : (
                  // Eye Icon
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.8"
                      d="M1.5 12s4.5-7.5 10.5-7.5S22.5 12 22.5 12
                       18 19.5 12 19.5 1.5 12 1.5 12z"
                    />
                    <circle cx="12" cy="12" r="3" strokeWidth="1.8" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Department */}
          <div>
            <label className="block text-sm font-medium text-slate-700">Department</label>
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              disabled={isDetailsDisabled}
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-blue-50 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none disabled:bg-slate-100 disabled:text-slate-400"
            >
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Error */}
          <div className="min-h-[34px]">
            {error && (
              <p className="rounded-lg bg-rose-100 border border-rose-300 p-2 text-xs text-rose-700">
                {error}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || isDetailsDisabled}
            className="w-full rounded-lg bg-green-600 hover:bg-green-700 active:bg-green-800 disabled:bg-green-300 text-white font-semibold py-2.5 shadow-sm transition-all disabled:cursor-not-allowed"
          >
            {loading ? 'Registering…' : 'Register'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-blue-600 hover:underline">
            Login
          </Link>
        </p>
      </div>

      <p className="mt-6 text-[10px] text-slate-500 opacity-75 tracking-wide text-center">
        Designed by <span className="font-semibold text-slate-700">TrackTechBytezz</span>
      </p>
    </div>
  );
}
