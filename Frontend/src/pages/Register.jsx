import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { AuthField } from '../components/AuthField';
import { AuthLayout } from '../components/AuthLayout';
import { getApiErrorMessage } from '../lib/errorHandler';
import { useAuthStore } from '../store/AuthStore';
import { API_BASE_URL } from '../lib/axiosInstance';
import axios from 'axios';

const PENDING_EMAIL_KEY = 'marketpulse-pending-verification-email';

export function Register() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
  });
  const [otp, setOtp] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const savedEmail = sessionStorage.getItem(PENDING_EMAIL_KEY);
    if (savedEmail) {
      setFormData((prev) => ({ ...prev, email: savedEmail }));
      setStep(2);
    }
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/auth/register`, formData);
      sessionStorage.setItem(PENDING_EMAIL_KEY, formData.email);
      setSuccessMessage(
        response.data?.message || 'A 4-digit OTP has been sent to your email.'
      );
      setStep(2);
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(error, 'Unable to register right now. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOTP = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      await axios.post(`${API_BASE_URL}/auth/verifyOTP`, {
        email: formData.email,
        enteredOTP: otp.trim(),
      });

      sessionStorage.removeItem(PENDING_EMAIL_KEY);

      if (formData.password) {
        const result = await login(formData.email, formData.password);
        if (result.success) {
          navigate('/get-started');
          return;
        }
      }

      navigate('/login');
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(error, 'Invalid or expired OTP. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangeEmail = () => {
    sessionStorage.removeItem(PENDING_EMAIL_KEY);
    setOtp('');
    setErrorMessage('');
    setSuccessMessage('');
    setStep(1);
  };

  return (
    <AuthLayout
      title={step === 1 ? 'Create your account' : 'Verify your email'}
      subtitle={
        step === 1
          ? 'Set up a MarketPulse profile to start tracking retail performance, customer demand, and next-best opportunities.'
          : `Enter the 4-digit OTP sent to ${formData.email}.`
      }
      footer={
        step === 1 ? (
          <p className="text-sm text-center text-muted-foreground">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-emerald-500 hover:text-emerald-400">
              Sign in
            </Link>
          </p>
        ) : (
          <p className="text-sm text-center text-muted-foreground">
            Wrong email?{' '}
            <button
              type="button"
              onClick={handleChangeEmail}
              className="font-semibold text-emerald-500 hover:text-emerald-400"
            >
              Change it here
            </button>
          </p>
        )
      }
    >
      {step === 1 ? (
        <form className="space-y-5" onSubmit={handleRegister}>
          <AuthField
            label="Full Name"
            name="fullName"
            placeholder="John Doe"
            value={formData.fullName}
            onChange={handleChange}
            required
          />
          <AuthField
            label="Email"
            type="email"
            name="email"
            placeholder="you@company.com"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <AuthField
            label="Password"
            type="password"
            name="password"
            placeholder="Create a strong password"
            allowPasswordToggle
            value={formData.password}
            onChange={handleChange}
            required
          />

          {errorMessage ? (
            <p className="text-sm text-red-500" aria-live="polite">
              {errorMessage}
            </p>
          ) : null}

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting}
            className="w-full h-12 text-base font-semibold text-white rounded-2xl bg-emerald-500 hover:bg-emerald-600"
          >
            {isSubmitting ? 'Sending OTP...' : 'Send OTP'}
          </Button>
        </form>
      ) : (
        <form className="space-y-5" onSubmit={handleVerifyOTP}>
          {successMessage ? (
            <p className="text-sm text-emerald-500" aria-live="polite">
              {successMessage}
            </p>
          ) : null}

          <AuthField
            label="4-Digit OTP"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={4}
            placeholder="1234"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
            required
          />

          {errorMessage ? (
            <p className="text-sm text-red-500" aria-live="polite">
              {errorMessage}
            </p>
          ) : null}

          <Button
            type="submit"
            size="lg"
            disabled={isSubmitting || otp.length !== 4}
            className="w-full h-12 text-base font-semibold text-white rounded-2xl bg-emerald-500 hover:bg-emerald-600"
          >
            {isSubmitting ? 'Verifying...' : 'Verify & Continue'}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}