import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import AuthShell from './AuthShell';
import FormField from '../../components/forms/FormField';
import AuthAlert from '../../components/forms/AuthAlert';
import Button from '../../components/common/Button';
import { authService } from '../../services/authService';
import { validateForgotPasswordEmail } from '../../utils/validators';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [resultBanner, setResultBanner] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setResultBanner(null);

    const validationError = validateForgotPasswordEmail(email);
    if (validationError) {
      setError(validationError);
      return;
    }

    const response = await authService.requestPasswordReset(email);
    setResultBanner({
      type: response.ok ? 'success' : 'error',
      text: response.message || response.error,
    });
  };

  return (
    <AuthShell
      title="Reset Your Password"
      subtitle="Enter your account email to simulate a password recovery request in demo mode."
    >
      <div className="space-y-5">
        {resultBanner && (
          <AuthAlert type={resultBanner.type} message={resultBanner.text} />
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <FormField
            id="reset-email"
            label="Account email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError('');
            }}
            placeholder="buyer@melora.demo"
            autoComplete="email"
            error={error}
            required
          />

          <Button type="submit" size="lg" className="w-full">
            <Mail className="w-4 h-4" aria-hidden="true" />
            Send Demo Reset Link
          </Button>
        </form>

        <div className="pt-2 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta-600 hover:text-terracotta-700"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Sign In
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
