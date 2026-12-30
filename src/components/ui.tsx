import React, { useEffect, useRef, useState } from 'react';
import { X, WarningCircle, CheckCircle } from '@phosphor-icons/react';

export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="8" fill="#49384F" />
      <path
        d="M9 9h6.5a3.5 3.5 0 0 1 0 7H12v7H9V9Zm3 2.6v1.8h3.2a.9.9 0 0 0 0-1.8H12Zm4.6 5.9 4.2 5.5H24l-4.4-5.7a3 3 0 0 0-3 .2Z"
        fill="#F2EEE6"
      />
      <circle cx="22.5" cy="10.5" r="2.2" fill="#B78A50" />
    </svg>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'error' | 'warning';
type ButtonSize = 'lg' | 'md' | 'sm' | 'xsm';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  const variantStyles: Record<ButtonVariant, string> = {
    primary:
      'bg-[var(--action-primary)] text-[#faf8f4] border border-[var(--border-action-primary)] hover:bg-[var(--action-primary-hover)] active:bg-[var(--action-primary-click)] disabled:bg-[var(--action-primary-disabled)] disabled:border-transparent disabled:text-[var(--text-tertiary)]',
    secondary:
      'bg-[var(--action-secondary)] text-[var(--text-primary)] border border-[var(--border-primary)] hover:bg-[var(--action-secondary-hover)] active:bg-[var(--surface-tertiary)] disabled:opacity-50',
    tertiary:
      'bg-transparent text-[var(--text-secondary)] border border-transparent hover:bg-[var(--surface-primary-hover)] hover:text-[var(--text-primary)] disabled:opacity-50',
    error:
      'bg-[var(--action-error)] text-[#faf8f4] border border-transparent hover:bg-[var(--action-error-hover)] disabled:opacity-50',
    warning:
      'bg-[var(--surface-warning-subtle)] text-[var(--text-warning)] border border-[var(--border-primary)] hover:opacity-90 disabled:opacity-50',
  };

  const sizeStyles: Record<ButtonSize, string> = {
    lg: 'button-lg py-3 px-4 rounded-xl min-h-[44px]',
    md: 'button-md py-2 px-3 rounded-lg min-h-[40px]',
    sm: 'button-sm py-2 px-3 rounded-lg min-h-[36px]',
    xsm: 'button-xsm py-1 px-2 rounded-md min-h-[32px]',
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer motion-surface active:scale-[0.98] disabled:cursor-not-allowed ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function FieldLabel({
  htmlFor,
  children,
  required,
}: {
  htmlFor?: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="block title-4 text-[var(--text-primary)] mb-1"
    >
      {children}
      {required ? <span className="text-[var(--text-accent)] ml-1">*</span> : null}
    </label>
  );
}

export function Input({
  className = '',
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  return (
    <div>
      <input
        className={`w-full rounded-lg bg-[var(--surface-primary)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] body-6 px-3 py-2 min-h-[40px] border motion-surface ${
          error ? 'border-[var(--border-error)]' : 'border-[var(--border-primary)] hover:border-[var(--border-strong)]'
        } ${className}`}
        {...props}
      />
      {error ? (
        <p className="caption-4 text-[var(--text-error)] mt-1 flex items-center gap-1">
          <WarningCircle size={14} weight="regular" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

export function TextArea({
  className = '',
  error,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string }) {
  return (
    <div>
      <textarea
        className={`w-full rounded-lg bg-[var(--surface-primary)] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] body-6 px-3 py-2 border motion-surface ${
          error ? 'border-[var(--border-error)]' : 'border-[var(--border-primary)] hover:border-[var(--border-strong)]'
        } ${className}`}
        {...props}
      />
      {error ? (
        <p className="caption-4 text-[var(--text-error)] mt-1 flex items-center gap-1">
          <WarningCircle size={14} weight="regular" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

export function Select({
  className = '',
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`w-full rounded-lg bg-[var(--surface-primary)] text-[var(--text-primary)] body-6 px-3 py-2 min-h-[40px] border border-[var(--border-primary)] hover:border-[var(--border-strong)] motion-surface ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

export function Surface({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl ${className}`}
    >
      {children}
    </div>
  );
}

export function HairlineDivider({ className = '' }: { className?: string }) {
  return <div className={`h-px w-full bg-[var(--border-subtle)] ${className}`} role="separator" />;
}

/**
 * Unboxed static metadata separated by typographic middots (zero pill enclosures).
 */
export function MetaRow({
  items,
  className = '',
}: {
  items: Array<string | number | undefined | null>;
  className?: string;
}) {
  const clean = items.filter((i) => i !== undefined && i !== null && String(i).trim() !== '');
  if (clean.length === 0) return null;
  return (
    <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 caption-4 text-[var(--text-tertiary)] ${className}`}>
      {clean.map((item, idx) => (
        <React.Fragment key={`${idx}-${String(item)}`}>
          {idx > 0 ? <span aria-hidden="true">·</span> : null}
          <span className="tabular-nums">{String(item)}</span>
        </React.Fragment>
      ))}
    </div>
  );
}

export function NoticeBanner({
  tone,
  message,
  onDismiss,
}: {
  tone: 'error' | 'success' | 'info';
  message: string;
  onDismiss?: () => void;
}) {
  if (!message) return null;
  const styles = {
    error: 'bg-[var(--surface-error-subtle)] text-[var(--text-error)] border-[var(--border-error)]',
    success: 'bg-[var(--surface-success-subtle)] text-[var(--text-success)] border-[var(--border-primary)]',
    info: 'bg-[var(--surface-info-subtle)] text-[var(--text-primary)] border-[var(--border-primary)]',
  };
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-lg border px-3 py-2 body-6 ${styles[tone]}`}
    >
      <div className="flex items-start gap-2">
        {tone === 'error' ? (
          <WarningCircle size={18} weight="regular" className="shrink-0 mt-0.5" />
        ) : (
          <CheckCircle size={18} weight="regular" className="shrink-0 mt-0.5" />
        )}
        <span>{message}</span>
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="shrink-0 p-1 rounded hover:opacity-75 cursor-pointer"
        >
          <X size={14} weight="regular" />
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  secondaryLabel,
  onSecondary,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
}) {
  return (
    <div className="bg-[var(--surface-primary)] border border-[var(--border-primary)] rounded-2xl p-8 text-center flex flex-col items-center gap-3">
      <h3 className="heading-6 text-[var(--text-primary)]">{title}</h3>
