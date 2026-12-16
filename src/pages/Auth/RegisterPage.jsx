import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Store } from 'lucide-react';
import AuthShell from './AuthShell';
import FormField from '../../components/forms/FormField';
import PasswordInput from '../../components/forms/PasswordInput';
import AuthAlert from '../../components/forms/AuthAlert';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useDemoStore } from '../../context/DemoStoreContext';
import { validateRegisterForm } from '../../utils/validators';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'seller' ? 'seller' : 'buyer';

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: initialRole,
    businessName: '',
  });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const redirectTimerRef = useRef(null);

  const navigate = useNavigate();
  const { register, getDashboardPath } = useAuth();
  const { showToast } = useDemoStore();

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      role: searchParams.get('role') === 'seller' ? 'seller' : prev.role,
    }));
  }, [searchParams]);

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

  const handleRoleSelect = (role) => {
    setFormData((prev) => ({ ...prev, role }));
    if (errors.role) {
      setErrors((prev) => ({ ...prev, role: '' }));
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatusMessage(null);

    const validationErrors = validateRegisterForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    const result = await register({
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      role: formData.role,
      businessName: formData.businessName,
    });
    setSubmitting(false);

    if (!result.ok) {
      setStatusMessage({ type: 'error', text: result.error });
      return;
    }

    const targetPath = getDashboardPath(result.user.role);
    setStatusMessage({
      type: 'success',
      text: `Account created for ${result.user.fullName}! Taking you to your ${result.user.role} dashboard...`,
    });
    showToast(`Welcome to MELORA, ${result.user.fullName}!`);

    redirectTimerRef.current = window.setTimeout(() => {
      navigate(targetPath, { replace: true });
    }, 650);
  };

  return (
    <AuthShell
      title="Create Your MELORA Account"
      subtitle="Join as a Buyer to discover local creations, or as a Seller to showcase your skills."
    >
      <div className="space-y-5">
        {statusMessage && (
          <AuthAlert type={statusMessage.type} message={statusMessage.text} />
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Account Type Selector */}
          <fieldset className="space-y-2">
            <legend className="block text-sm font-medium text-charcoal-900">
              Account type <span className="text-terracotta-600">*</span>
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleRoleSelect('buyer')}
                aria-pressed={formData.role === 'buyer'}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                  formData.role === 'buyer'
                    ? 'border-terracotta-500 bg-terracotta-50/70 ring-1 ring-terracotta-500'
                    : 'border-cream-300 bg-white hover:border-terracotta-300'
                }`}
              >
                <span className="w-9 h-9 rounded-xl bg-white border border-cream-200 text-terracotta-600 flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-charcoal-900">
                    Buyer
                  </span>
                  <span className="block text-xs text-charcoal-600 mt-0.5">
                    Explore crafts &amp; request custom gifts
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleRoleSelect('seller')}
                aria-pressed={formData.role === 'seller'}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                  formData.role === 'seller'
                    ? 'border-terracotta-500 bg-terracotta-50/70 ring-1 ring-terracotta-500'
                    : 'border-cream-300 bg-white hover:border-terracotta-300'
                }`}
              >
                <span className="w-9 h-9 rounded-xl bg-white border border-cream-200 text-terracotta-600 flex items-center justify-center shrink-0">
                  <Store className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-charcoal-900">
                    Seller
                  </span>
                  <span className="block text-xs text-charcoal-600 mt-0.5">
                    List handmade products &amp; accept orders
                  </span>
                </span>
              </button>
            </div>
          </fieldset>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="fullName"
              label="Full name"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="e.g. Priya Menon"
              autoComplete="name"
              error={errors.fullName}
              required
            />

            <FormField
              id="phone"
              label="Phone number"
              type="tel"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 98765 43210"
              autoComplete="tel"
              error={errors.phone}
              required
            />
          </div>

          <FormField
            id="email"
            label="Email address"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="priya@college.edu"
            autoComplete="email"
            error={errors.email}
            required
          />

          {/* Conditional Shop Name field for Seller registrations */}
          {formData.role === 'seller' && (
            <FormField
              id="businessName"
              label="Shop or studio name"
              hint="Optional"
              value={formData.businessName}
              onChange={handleChange}
              placeholder="e.g. Sunlit Loom Studio"
              error={errors.businessName}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <PasswordInput
              id="password"
              label="Password"
              value={formData.password}
              onChange={handleChange}
              placeholder="At least 6 characters"
              autoComplete="new-password"
              error={errors.password}
              required
            />

            <PasswordInput
              id="confirmPassword"
              label="Confirm password"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Re-enter password"
              autoComplete="new-password"
              error={errors.confirmPassword}
              required
            />
          </div>

          <p className="text-[11px] text-charcoal-400">
            Demo privacy note: Passwords are validated in memory only and are not
            written to browser storage.
          </p>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting
              ? 'Creating account...'
              : `Create ${formData.role === 'seller' ? 'Seller' : 'Buyer'} Account`}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </form>

        <p className="text-sm text-center text-charcoal-600 pt-1">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-terracotta-600 hover:text-terracotta-700"
          >
            Sign in here
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
