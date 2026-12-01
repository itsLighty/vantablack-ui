'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { Button } from './Button';
import { Form, FormItem, FormLabel, FormControl, FormMessage, Input, Checkbox } from './Form';

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginProps {
  /** Card header title */
  title?: string;
  /** Card header description / subtitle */
  description?: string;
  /** Custom logo or icon displayed above title */
  logo?: React.ReactNode;
  /** Error message displayed at top of card */
  error?: string | null;
  /** Submission loading state */
  isLoading?: boolean;
  /** Form submission callback */
  onSubmit?: (data: LoginFormData) => void | Promise<void>;
  /** Callback when "Forgot password?" is clicked */
  onForgotPassword?: () => void;
  /** Callback when secondary "Sign up" action is clicked */
  onSignUpClick?: () => void;
  /** Show social login SSO buttons (GitHub, Google, Apple) */
  showSocialLogins?: boolean;
  /** Callback when a social login provider is clicked */
  onSocialLogin?: (provider: 'github' | 'google' | 'apple') => void;
  /** Custom text for sign up link */
  signUpText?: string;
  /** Additional container styling */
  className?: string;
}

export const Login: React.FC<LoginProps> = ({
  title = 'Welcome back',
  description = 'Sign in to access your Vantablack UI workspace',
  logo = (
    <div className="mc-slot size-9 flex items-center justify-center text-mc-50">
      <Sparkles className="size-6 text-mc-50" />
    </div>
  ),
  error,
  isLoading = false,
  onSubmit,
  onForgotPassword,
  onSignUpClick,
  showSocialLogins = true,
  onSocialLogin,
  signUpText = "Don't have an account? Sign up",
  className,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (onSubmit) {
      onSubmit({ email, password, rememberMe });
    }
  };

  const formId = `login-form-${React.useId().replace(/:/g, '')}`;

  return (
    <div
      className={cn(
        // Ore popup: 1-unit #120c10 outline, #4d3b45 title strip, #2a1d24
        // body with 20px padding, #4d3b45 action strip with the buttons.
        'mc-popup-frame w-full max-w-md mx-auto relative flex flex-col',
        className
      )}
    >
      {/* Header strip: centred 16px title */}
      <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] py-[6px]">
        <h2 className="text-base font-normal text-mc-50 text-center">{title}</h2>
      </div>

      <div className="mc-popup-body flex flex-col">
        {/* Intro */}
        {(logo || description) && (
          <div className="flex flex-col items-center text-center mb-5 relative z-10">
            {logo && <div className={cn(description && 'mb-3')}>{logo}</div>}
            {description && <p className="text-base text-mc-300 max-w-xs">{description}</p>}
          </div>
        )}

        {/* Top Error Alert Banner: Ore danger message strip */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={motionTransitions.springSnappy}
              className="mb-5 overflow-hidden"
            >
              {/* Ore message strip (flat, no outline): red face, white ink
                  from --msg-text, 16px icon slot on the first text line. */}
              <div
                role="alert"
                className="mc-message flex items-start gap-2 text-base leading-5"
                style={{ '--msg': '#c93636', '--msg-text': '#fbf9de' } as React.CSSProperties}
              >
                <span aria-hidden="true" className="flex h-5 w-4 shrink-0 items-center justify-center">
                  {/* 8×8-unit Ore "!" glyph: exactly fills the 16px slot */}
                  <svg viewBox="0 0 8 8" width={16} height={16} fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
                    <path d="M3 0h2v5H3zM3 6h2v2H3z" />
                  </svg>
                </span>
                <span className="min-w-0 flex-1">{error}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Social Login Options */}
        {showSocialLogins && (
          <div className="mb-5">
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="default"
                size="md"
                onClick={() => onSocialLogin?.('github')}
                className="w-full min-w-0 px-[10px]"
                leftIcon={
                  <svg className="size-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    {/* pixelarticons "github" (MIT) */}
                    <path d="M5 2h4v2H7v2H5V2Zm0 10H3V6h2v6Zm2 2H5v-2h2v2Zm2 2v-2H7v2H3v-2H1v2h2v2h4v4h2v-4h2v-2H9Zm0 0v2H7v-2h2Zm6-12v2H9V4h6Zm4 2h-2V4h-2V2h4v4Zm0 6V6h2v6h-2Zm-2 2v-2h2v2h-2Zm-2 2v-2h2v2h-2Zm0 2h-2v-2h2v2Zm0 0h2v4h-2v-4Z" />
                  </svg>
                }
              >
                GitHub
              </Button>
              <Button
                type="button"
                variant="default"
                size="md"
                onClick={() => onSocialLogin?.('google')}
                className="w-full min-w-0 px-[10px]"
                leftIcon={
                  <svg className="size-6 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    {/* pixelarticons "google" (MIT) */}
                    <path d="M17 21H7v-2h10v2ZM7 19H5v-2h2v2Zm12 0h-2v-2h2v2ZM5 17H3V7h2v10Zm16 0h-2v-4h-6v-2h8v6ZM7 7H5V5h2v2Zm12 0h-2V5h2v2Zm-2-2H7V3h10v2Z" />
                  </svg>
                }
              >
                Google
              </Button>
            </div>

            {/* Ore labeled divider */}
            <div className="relative flex items-center gap-3 mt-5">
              <div className="mc-separator-top flex-1" />
              <span className="shrink-0 text-base text-mc-300">or continue with</span>
              <div className="mc-separator-top flex-1" />
            </div>
          </div>
        )}

        {/* Main Login Form */}
        <Form id={formId} onSubmit={handleSubmit} className="space-y-4">
          {/* Email Field */}
          <FormItem>
            <FormLabel required>Email</FormLabel>
            <FormControl>
              <Input
                type="email"
                placeholder="name@company.com"
                autoComplete="email"
                aria-required="true"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (validationErrors.email) {
                    setValidationErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                leftIcon={<Mail className="size-6" />}
                error={!!validationErrors.email}
                className="h-[46px]"
              />
            </FormControl>
            <FormMessage error={validationErrors.email} />
          </FormItem>

          {/* Password Field */}
          <FormItem>
            <div className="flex flex-wrap items-center justify-between gap-x-2">
              <FormLabel required>Password</FormLabel>
              {onForgotPassword && (
                <button
                  type="button"
                  onClick={onForgotPassword}
                  className="text-base text-mc-300 hover:text-mc-50 hover:underline focus-visible:underline outline-none cursor-pointer whitespace-nowrap"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <FormControl>
              <Input
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                aria-required="true"
                showPasswordToggle
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (validationErrors.password) {
                    setValidationErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                leftIcon={<Lock className="size-6" />}
                error={!!validationErrors.password}
                className="h-[46px]"
              />
            </FormControl>
            <FormMessage error={validationErrors.password} />
          </FormItem>

          {/* Remember Me */}
          <div className="pt-1">
            <Checkbox
              label="Remember this device"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
          </div>
        </Form>
      </div>

      {/* Action strip: one gold CTA, stone secondary */}
      <div className="mc-popup-actions flex flex-col gap-2 px-2 py-3">
        <Button
          type="submit"
          form={formId}
          variant="primary"
          size="md"
          fullWidth
          isLoading={isLoading}
          loadingText="Authenticating..."
          rightIcon={!isLoading ? <ArrowRight className="size-6" /> : undefined}
        >
          Sign In
        </Button>
        {onSignUpClick && (
          <Button type="button" variant="secondary" size="md" fullWidth onClick={onSignUpClick} className="h-auto min-h-[52px] px-[10px] py-2 whitespace-normal text-center">
            {signUpText}
          </Button>
        )}
      </div>
    </div>
  );
};
