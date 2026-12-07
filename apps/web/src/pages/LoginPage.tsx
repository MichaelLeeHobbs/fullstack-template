// ===========================================
// Login Page
// ===========================================

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  Link,
  Divider,
} from '@mui/material';
import { Link as RouterLink, Navigate, useNavigate } from 'react-router';
import { useMutation } from '@tanstack/react-query';
import { loginSchema, type LoginInput } from '@fullstack-template/shared';
import { useLogin } from '../hooks/useAuth.js';
import { useAuthStore } from '../stores/auth.store.js';
import { useNotification } from '../hooks/useNotification.js';
import { accountApi } from '../api/account.api.js';
import { mfaApi } from '../api/mfa.api.js';
import { useSsoProviders } from '../hooks/useSso.js';

export function LoginPage() {
  const [showVerificationMessage, setShowVerificationMessage] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaError, setMfaError] = useState('');
  const [mfaLoading, setMfaLoading] = useState(false);
  const login = useLogin();
  const navigate = useNavigate();
  const notify = useNotification();
  const {
    isAuthenticated,
    intendedDestination,
    setIntendedDestination,
    mfaTempToken,
    mfaMethods,
    clearMfa,
    setAuth,
  } = useAuthStore();

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const { data: ssoProviders } = useSsoProviders();

  const resendVerification = useMutation({
    mutationFn: () => accountApi.resendVerificationPublic({ email: getValues('email') }),
    onSuccess: () => {
      notify.success('Verification email sent! Please check your inbox.');
    },
    onError: () => {
      notify.error('Failed to resend verification email. Please try again.');
    },
  });

  // Redirect if already logged in
  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  const onSubmit = (data: LoginInput) => {
    setShowVerificationMessage(false);
    login.mutate(data, {
      onSuccess: () => {
        // If MFA is required, the hook sets mfaTempToken/mfaMethods
        // and does NOT navigate. We stay on this page to show MFA input.
        if (!useAuthStore.getState().mfaTempToken) {
          notify.success('Welcome back!');
          const destination = intendedDestination || '/home';
          setIntendedDestination(null);
          navigate(destination, { replace: true });
        }
      },
      onError: (error) => {
        if (error.message === 'EMAIL_NOT_VERIFIED') {
          setShowVerificationMessage(true);
        } else {
          notify.error(error.message || 'Login failed');
        }
      },
    });
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaTempToken || !mfaCode) return;

    setMfaError('');
    setMfaLoading(true);

    try {
      const data = await mfaApi.verifyLogin({
        tempToken: mfaTempToken,
        method: mfaMethods[0] || 'totp',
        code: mfaCode,
      });
      setAuth(data.user, data.accessToken);
      clearMfa();
      notify.success('Welcome back!');
      const destination = intendedDestination || '/home';
      setIntendedDestination(null);
      navigate(destination, { replace: true });
    } catch (error) {
      setMfaError(error instanceof Error ? error.message : 'MFA verification failed');
    } finally {
      setMfaLoading(false);
    }
  };

  const handleBackToLogin = () => {
    clearMfa();
    setMfaCode('');
    setMfaError('');
  };

  // MFA code input view
  if (mfaTempToken) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 'calc(100vh - 200px)',
        }}
      >
        <Card sx={{ width: '100%', maxWidth: 400 }}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" gutterBottom align="center">
              Two-Factor Authentication
            </Typography>
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
              Enter the 6-digit code from your authenticator app, or use a backup code.
            </Typography>

            {mfaError && (
              <Alert severity="error" role="alert" sx={{ mb: 2 }}>
                {mfaError}
              </Alert>
            )}

            <Box component="form" onSubmit={handleMfaSubmit} noValidate>
              <TextField
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                label="Authentication Code"
                fullWidth
                margin="normal"
                autoFocus
                autoComplete="one-time-code"
                slotProps={{ htmlInput: { inputMode: 'text' } }}
              />
              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                sx={{ mt: 2 }}
                disabled={mfaLoading || !mfaCode}
              >
                {mfaLoading ? 'Verifying...' : 'Verify'}
              </Button>
              <Button
                fullWidth
                sx={{ mt: 1 }}
                onClick={handleBackToLogin}
              >
                Back to Login
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 'calc(100vh - 200px)',
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 400 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" gutterBottom align="center">
            Login
          </Typography>

          {ssoProviders && ssoProviders.length > 0 && (
            <>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
                {ssoProviders.map((p) => (
                  <Button
                    key={p.slug}
                    variant="outlined"
                    fullWidth
                    onClick={() => { window.location.href = `/api/v1/sso/${p.slug}/login`; }}
                  >
                    Sign in with {p.name}
                  </Button>
                ))}
              </Box>
              <Divider sx={{ my: 2 }}>
                <Typography variant="body2" color="text.secondary">or</Typography>
              </Divider>
            </>
          )}

          {showVerificationMessage && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              <Typography variant="body2" gutterBottom>
                Please verify your email before logging in. Check your inbox for the verification
                link.
              </Typography>
              <Button
                size="small"
                onClick={() => resendVerification.mutate()}
                disabled={resendVerification.isPending}
              >
                {resendVerification.isPending ? 'Sending...' : 'Resend verification email'}
              </Button>
            </Alert>
          )}

          {login.isError && !showVerificationMessage && (
            <Alert severity="error" role="alert" sx={{ mb: 2 }}>
              {login.error?.message || 'Login failed'}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <TextField
              {...register('email')}
              label="Email"
              type="email"
              fullWidth
              margin="normal"
              required
              error={!!errors.email}
              helperText={errors.email?.message}
              autoComplete="email"
              autoFocus
            />
            <TextField
              {...register('password')}
              label="Password"
              type="password"
              fullWidth
              margin="normal"
              required
              error={!!errors.password}
              helperText={errors.password?.message}
              autoComplete="current-password"
            />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
              <Link component={RouterLink} to="/forgot-password" variant="body2">
                Forgot password?
              </Link>
            </Box>
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              sx={{ mt: 2 }}
              disabled={login.isPending}
            >
              {login.isPending ? 'Logging in...' : 'Login'}
            </Button>
          </Box>

          <Typography variant="body2" align="center" sx={{ mt: 3 }}>
            Don't have an account?{' '}
            <Link component={RouterLink} to="/register">
              Register
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
