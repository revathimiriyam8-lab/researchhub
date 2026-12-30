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
