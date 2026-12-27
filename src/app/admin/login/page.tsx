'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, useState, Suspense } from 'react';
import { Button } from '@/components/button';
import { BrandMark } from '@/components/brand-mark/brand-mark';
import { Card } from '@/components/card';
import { Loader } from '@/components/loader';
import { ThemeToggle } from '@/components/theme-toggle';
import shellStyles from '@/features/admin/shell/admin-shell.module.scss';
import panelStyles from '@/features/admin/components/panel/admin-panel.module.scss';
import formStyles from '@/features/admin/components/form-fields/form-fields.module.scss';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Login failed');
      const from = searchParams.get('from') || '/admin';
      router.push(from);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={shellStyles.loginWrap}>
      <Card variant="gradient" padding="lg" hoverable={false} className={shellStyles.loginCard}>
        <div>
          <div className={shellStyles.loginHeader}>
            <div className={shellStyles.loginBrand}>
              <BrandMark size={26} />
              <h1 className={shellStyles.loginTitle}>Portfolio Admin</h1>
            </div>
            <ThemeToggle compact />
          </div>
          <p className={shellStyles.subtitle}>Sign in with your D1 admin account.</p>
        </div>
        {error && <div className={`${shellStyles.alert} ${shellStyles.alertError}`}>{error}</div>}
        <form onSubmit={onSubmit} className={panelStyles.panel}>
          <div className={formStyles.field}>
            <label className={formStyles.label} htmlFor="username">
              Username
            </label>
            <input
              id="username"
              className={formStyles.input}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>
          <div className={formStyles.field}>
            <label className={formStyles.label} htmlFor="password">
              Password
            </label>
            <input
              id="password"
              className={formStyles.input}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          <Button type="submit" variant="primary" size="compact" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className={shellStyles.loadingWrap}>
          <Loader fullPage={false} />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
