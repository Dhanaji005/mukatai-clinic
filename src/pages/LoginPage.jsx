import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  ClipboardList,
  Lock,
  Stethoscope,
  User,
  AlertCircle,
} from 'lucide-react';
import { DEMO_CREDENTIALS } from '../data/seedData';
import { useHospital } from '../context/HospitalContext';

export default function LoginPage() {
  const [role, setRole] = useState('reception');
  const [username, setUsername] = useState(DEMO_CREDENTIALS.reception.username);
  const [password, setPassword] = useState(DEMO_CREDENTIALS.reception.password);
  const [error, setError] = useState('');
  const { login } = useHospital();
  const navigate = useNavigate();

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setUsername(DEMO_CREDENTIALS[nextRole].username);
    setPassword(DEMO_CREDENTIALS[nextRole].password);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const result = login(role, username, password);
    if (result.ok) {
      navigate(role === 'reception' ? '/reception' : '/doctor', {
        replace: true,
      });
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-white to-blue-50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Building2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Muktai Hospital HMS
            </h1>
            <p className="text-xs font-medium text-slate-500">
              Hospital Management System
            </p>
          </div>
        </div>

        {/* Role Selector */}
        <div className="mt-6">
          <p className="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Select Portal Role
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleRoleSwitch('reception')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
                role === 'reception'
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              Reception
            </button>
            <button
              type="button"
              onClick={() => handleRoleSwitch('doctor')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
                role === 'doctor'
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Stethoscope className="h-4 w-4" aria-hidden="true" />
              Doctor
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="login-username"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Username
            </label>
            <div className="relative">
              <User
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="login-username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-lg border border-slate-300 py-2.5 pr-3 pl-9 text-sm text-slate-900"
                placeholder="Enter username"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 py-2.5 pr-3 pl-9 text-sm text-slate-900"
                placeholder="Enter password"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            Sign in to {role === 'reception' ? 'Reception' : 'Doctor'} Dashboard
          </button>
        </form>

        {/* Demo Credentials Box */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
          <p className="font-semibold text-slate-800">Demo Credentials</p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <div>
              <p className="font-semibold text-blue-700">Reception</p>
              <p>
                User: <code className="font-mono text-slate-900">reception</code>
              </p>
              <p>
                Pass: <code className="font-mono text-slate-900">demo123</code>
              </p>
            </div>
            <div>
              <p className="font-semibold text-blue-700">Doctor</p>
              <p>
                User: <code className="font-mono text-slate-900">doctor</code>
              </p>
              <p>
                Pass: <code className="font-mono text-slate-900">demo123</code>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
