import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeSlash } from '@phosphor-icons/react';
import { apiRequest, setMemoryToken } from '../lib/api';
import type { WorkspacePayload } from '../types/research';
import { BrandMark, Button, FieldLabel, Input, NoticeBanner, Surface } from './ui';

interface AuthViewProps {
  mode: 'login' | 'register';
  onSwitchMode: (mode: 'login' | 'register') => void;
  onBack: () => void;
  onSuccess: (workspace: WorkspacePayload) => void;
}

export function AuthView({ mode, onSwitchMode, onBack, onSuccess }: AuthViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [institution, setInstitution] = useState('');
  const [discipline, setDiscipline] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next: Record<string, string> = {};
    if (mode === 'register' && name.trim().length < 2) {
      next.name = 'Enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (mode === 'register' && password.length < 8) {
      next.password = 'Use at least 8 characters.';
    } else if (mode === 'login' && password.length === 0) {
      next.password = 'Enter your password.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const body =
        mode === 'register'
          ? { name: name.trim(), email: email.trim(), password, institution: institution.trim(), discipline: discipline.trim() }
          : { email: email.trim(), password };
      const res = await apiRequest<{ token: string; workspace: WorkspacePayload }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setMemoryToken(res.token);
      onSuccess(res.workspace);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to complete request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] flex flex-col">
      <header className="w-full max-w-6xl mx-auto px-6 py-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 title-3 text-[var(--text-primary)] hover:opacity-80 motion-surface cursor-pointer whitespace-nowrap shrink-0"
        >
          <BrandMark size={28} />
          <span>ResearchHub</span>
        </button>
        <Button variant="tertiary" size="sm" onClick={onBack}>
          <ArrowLeft size={16} weight="regular" />
          <span>Back to home</span>
        </Button>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Surface className="p-8">
            <h1 className="heading-5 text-[var(--text-primary)]">
              {mode === 'login' ? 'Sign in to ResearchHub' : 'Create your local workspace'}
            </h1>
            <p className="body-6 text-[var(--text-secondary)] mt-2">
              {mode === 'login'
                ? 'Access your saved projects, papers, notes, and local JSON archive.'
                : 'Your account and research records are stored privately in local JSON files.'}
            </p>

            {serverError ? (
              <div className="mt-4">
                <NoticeBanner tone="error" message={serverError} onDismiss={() => setServerError('')} />
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {mode === 'register' ? (
                <div>
                  <FieldLabel htmlFor="auth-name" required>
                    Full name
                  </FieldLabel>
                  <Input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Dr. Ananya Rao"
                    error={errors.name}
                  />
                </div>
              ) : null}
