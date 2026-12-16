import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Shield, ShoppingBag, Store } from 'lucide-react';
import AuthShell from './AuthShell';
import FormField from '../../components/forms/FormField';
import PasswordInput from '../../components/forms/PasswordInput';
import AuthAlert from '../../components/forms/AuthAlert';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useDemoStore } from '../../context/DemoStoreContext';
import { validateLoginForm } from '../../utils/validators';

const DEMO_PERSONAS = [
  {
    role: 'buyer',
    label: 'Demo Buyer',
    email: 'buyer@melora.demo',
    icon: ShoppingBag,
  },
  {
    role: 'seller',
    label: 'Demo Seller',
    email: 'seller@melora.demo',
    icon: Store,
  },
  {
    role: 'admin',
    label: 'Demo Admin',
    email: 'admin@melora.demo',
    icon: Shield,
  },
];

export default function LoginPage() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const redirectTimerRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginAsDemoRole, getDashboardPath } = useAuth();
  const { showToast } = useDemoStore();

  const redirectNotice = location.state?.notice;

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const resolveRedirectPath = (user) => {
    const requested = location.state?.from?.pathname;
    if (!requested) return getDashboardPath(user.role);

    if (requested.startsWith('/seller-dashboard') && user.role !== 'seller') {
      return getDashboardPath(user.role);
    }
    if (requested.startsWith('/buyer-dashboard') && user.role !== 'buyer') {
      return getDashboardPath(user.role);
    }
    if (requested.startsWith('/admin') && user.role !== 'admin') {
      return getDashboardPath(user.role);
    }
    return requested;
  };

  const completeLogin = (user) => {
    const targetPath = resolveRedirectPath(user);
    setStatusMessage({
      type: 'success',
      text: `Welcome back, ${user.fullName}! Opening your ${user.role} demo dashboard...`,
    });
    showToast(`Signed in as ${user.fullName} (${user.role})`);
    redirectTimerRef.current = window.setTimeout(() => {
      navigate(targetPath, { replace: true });
    }, 650);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatusMessage(null);

    const validationErrors = validateLoginForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    const result = await login(formData);
    setSubmitting(false);

    if (!result.ok) {
      setStatusMessage({ type: 'error', text: result.error });
      return;
    }

    completeLogin(result.user);
  };

  const handleQuickDemoLogin = async (role) => {
    setErrors({});
    setSubmitting(true);
    const result = await loginAsDemoRole(role);
    setSubmitting(false);

    if (!result.ok) {
      setStatusMessage({ type: 'error', text: result.error });
      return;
    }
    completeLogin(result.user);
  };

  return (
    <AuthShell
      title="Welcome Back to MELORA"
      subtitle="Sign in with your demo credentials or use one-click demo access below."
    >
      <div className="space-y-6">
        {redirectNotice && !statusMessage && (
          <AuthAlert type="info" message={redirectNotice} />
        )}

        {statusMessage && (
          <AuthAlert type={statusMessage.type} message={statusMessage.text} />
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormField
            id="email"
            label="Email address"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="buyer@melora.demo"
            autoComplete="email"
            error={errors.email}
            required
          />

          <PasswordInput
            id="password"
            label="Password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Minimum 6 characters"
            autoComplete="current-password"
            error={errors.password}
            required
            labelRight={
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-terracotta-600 hover:text-terracotta-700"
              >
                Forgot password?
              </Link>
            }
          />

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </form>

        {/* One-Click Demo Personas */}
        <div className="pt-5 border-t border-cream-200 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-600">
              Quick Demo Access
            </p>
            <span className="text-[11px] text-charcoal-400">No password required</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {DEMO_PERSONAS.map((persona) => {
              const Icon = persona.icon;
              return (
                <button
                  key={persona.role}
                  type="button"
                  onClick={() => handleQuickDemoLogin(persona.role)}
                  className="p-3 rounded-xl border border-cream-200 bg-cream-50 hover:bg-peach-100/70 hover:border-terracotta-300 text-left transition-colors group"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold text-charcoal-900 group-hover:text-terracotta-700">
                    <Icon className="w-4 h-4 text-terracotta-500" aria-hidden="true" />
                    <span>{persona.label}</span>
                  </div>
                  <p className="text-[11px] text-charcoal-600 mt-1 truncate">
                    {persona.email}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-sm text-center text-charcoal-600">
          New to MELORA?{' '}
          <Link
            to="/register"
            className="font-semibold text-terracotta-600 hover:text-terracotta-700"
          >
            Create a demo account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
