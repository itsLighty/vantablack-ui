'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';
import { Button } from './Button';
import { Form, FormItem, FormLabel, FormControl, FormMessage, Input, Checkbox } from './Form';

export interface SignUpFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
  agreeToTerms: boolean;
}

export interface SignUpProps {
  /** Card header title */
  title?: string;
  /** Card header description / subtitle */
  description?: string;
  /** Custom logo or icon displayed above title */
  logo?: React.ReactNode;
  /** Server error message */
  error?: string | null;
  /** Submission loading state */
  isLoading?: boolean;
  /** Form submission callback */
  onSubmit?: (data: SignUpFormData) => void | Promise<void>;
  /** Callback when "Sign in" redirect link is clicked */
  onSignInClick?: () => void;
  /** Show social sign-up SSO buttons */
  showSocialSignUp?: boolean;
  /** Callback when social login provider is clicked */
  onSocialSignUp?: (provider: 'github' | 'google') => void;
  /** Require password confirmation field */
  requireConfirmPassword?: boolean;
  /** Custom terms of service link URL or text */
  termsText?: React.ReactNode;
  /** Custom text for switch to sign in */
  signInText?: string;
  /** Additional container styling */
  className?: string;
}

export const SignUp: React.FC<SignUpProps> = ({
  title = 'Create an account',
  description = 'Join Vantablack UI to access components and templates',
  logo = (
    <div className="mc-slot flex size-11 items-center justify-center">
      <Sparkles className="size-4 text-mc-50" />
    </div>
  ),
  error,
  isLoading = false,
  onSubmit,
  onSignInClick,
  showSocialSignUp = true,
  onSocialSignUp,
  requireConfirmPassword = true,
  termsText = (
    <span>
      I agree to the{' '}
      <a href="#terms" className="text-mc-blue underline underline-offset-4">
        Terms of Service
      </a>{' '}
      and{' '}
      <a href="#privacy" className="text-mc-blue underline underline-offset-4">
        Privacy Policy
      </a>
    </span>
  ),
  signInText = 'Already have an account? Sign in',
  className,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string | undefined>>({});

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 8) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    return score; // 0 to 4
  };

  const strength = getPasswordStrength(password);
  const strengthLabels = ['Weak', 'Fair', 'Good', 'Strong'];

  const validate = () => {
    const errors: Record<string, string> = {};

    if (!name.trim()) {
      errors.name = 'Full name is required';
    }

    if (!email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }

    if (requireConfirmPassword) {
      if (!confirmPassword) {
        errors.confirmPassword = 'Please confirm your password';
      } else if (confirmPassword !== password) {
        errors.confirmPassword = 'Passwords do not match';
      }
    }

    if (!agreeToTerms) {
      errors.terms = 'You must accept the terms and conditions';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    if (onSubmit) {
      onSubmit({ name, email, password, confirmPassword, agreeToTerms });
    }
  };

  const strengthFill =
    strength >= 3 ? 'bg-[#9ddf77]' : strength === 2 ? 'bg-[#d9a441]' : 'bg-[#c93636]';
  const strengthText =
    strength >= 3 ? 'text-mc-green' : strength === 2 ? 'text-mc-yellow' : 'text-mc-red';

  return (
    <div
      className={cn(
        // Ore popup: header strip (16px title), body, action strip with the
        // one gold CTA.
        'mc-popup-frame relative mx-auto w-full max-w-[500px] overflow-hidden text-mc-50',
        className
      )}
    >
      <div className="mc-popup-header flex min-h-[47px] items-center justify-center px-[14px] py-[6px] text-center">
        <h2 className="text-base font-normal leading-5 text-mc-50">{title}</h2>
      </div>

      <Form onSubmit={handleSubmit} className="space-y-0">
      <div className="mc-popup-body space-y-5">
      {/* Intro: logo + description */}
      {(logo || description) && (
        <div className="flex flex-col items-center gap-3 text-center">
          {logo}
          {description && <p className="max-w-sm text-base leading-5 text-mc-300">{description}</p>}
        </div>
      )}

      {/* Error: Ore danger message strip */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={motionTransitions.springSnappy}
            className="overflow-hidden"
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

      {/* Social Sign Up Options */}
      {showSocialSignUp && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onSocialSignUp?.('github')}
              className="w-full min-w-0"
              leftIcon={
                <svg className="size-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
              }
            >
              GitHub
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onSocialSignUp?.('google')}
              className="w-full min-w-0"
              leftIcon={
                <svg className="size-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12.24 10.285V14.4h6.806c-.275 1.765-2.056 5.174-6.806 5.174-4.095 0-7.439-3.389-7.439-7.574s3.344-7.574 7.439-7.574c2.33 0 3.891.989 4.785 1.849l3.254-3.138C18.189 1.186 15.479 0 12.24 0c-6.635 0-12 5.365-12 12s5.365 12 12 12c6.926 0 11.52-4.869 11.52-11.726 0-.788-.085-1.39-.189-1.989H12.24z" />
                </svg>
              }
            >
              Google
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <div className="mc-separator-top flex-1" />
            <span className="shrink-0 text-base leading-5 text-mc-300">or sign up with email</span>
            <div className="mc-separator-top flex-1" />
          </div>
        </div>
      )}

      {/* Main Sign-Up Form */}
        {/* Full Name */}
        <FormItem>
          <FormLabel required>Full Name</FormLabel>
          <FormControl>
            <Input
              type="text"
              placeholder="Jane Doe"
              autoComplete="name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (validationErrors.name) {
                  setValidationErrors((prev) => ({ ...prev, name: undefined }));
                }
              }}
              leftIcon={<User className="size-4" />}
              error={!!validationErrors.name}
            />
          </FormControl>
          <FormMessage error={validationErrors.name} />
        </FormItem>

        {/* Email Address */}
        <FormItem>
          <FormLabel required>Email Address</FormLabel>
          <FormControl>
            <Input
              type="email"
              placeholder="name@company.com"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (validationErrors.email) {
                  setValidationErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              leftIcon={<Mail className="size-4" />}
              error={!!validationErrors.email}
            />
          </FormControl>
          <FormMessage error={validationErrors.email} />
        </FormItem>

        {/* Password */}
        <FormItem>
          <FormLabel required>Password</FormLabel>
          <FormControl>
            <Input
              type="password"
              placeholder="At least 8 characters"
              autoComplete="new-password"
              showPasswordToggle
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (validationErrors.password) {
                  setValidationErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              leftIcon={<Lock className="size-4" />}
              error={!!validationErrors.password}
            />
          </FormControl>

          {/* Password Strength Indicator: Ore progress construction, 4 segments */}
          {password.length > 0 && (
            <div className="space-y-2 pt-2">
              <div className="mc-progress flex gap-[2px]" aria-hidden="true">
                {[1, 2, 3, 4].map((step) => (
                  <div key={step} className={cn('h-full flex-1', strength >= step && strengthFill)} />
                ))}
              </div>
              <div className="flex items-center justify-between text-base leading-5 text-mc-300">
                <span>Strength</span>
                <span className={strengthText}>{strengthLabels[strength - 1] || 'Weak'}</span>
              </div>
            </div>
          )}
          <FormMessage error={validationErrors.password} />
        </FormItem>

        {/* Confirm Password */}
        {requireConfirmPassword && (
          <FormItem>
            <FormLabel required>Confirm Password</FormLabel>
            <FormControl>
              <Input
                type="password"
                placeholder="Re-enter your password"
                autoComplete="new-password"
                showPasswordToggle
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (validationErrors.confirmPassword) {
                    setValidationErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                  }
                }}
                leftIcon={<Lock className="size-4" />}
                error={!!validationErrors.confirmPassword}
              />
            </FormControl>
            <FormMessage error={validationErrors.confirmPassword} />
          </FormItem>
        )}

        {/* Terms Agreement Checkbox */}
        <div className="pt-1">
          <Checkbox
            label={termsText}
            checked={agreeToTerms}
            onChange={(e) => {
              setAgreeToTerms(e.target.checked);
              if (validationErrors.terms) {
                setValidationErrors((prev) => ({ ...prev, terms: undefined }));
              }
            }}
          />
          <FormMessage error={validationErrors.terms} />
        </div>

      </div>

      {/* Ore action strip: one gold CTA + seamless switch to sign in */}
      <div className="mc-popup-actions space-y-2 p-2">
        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          isLoading={isLoading}
          loadingText="Creating account..."
          rightIcon={!isLoading ? <ArrowRight className="size-4" /> : undefined}
          className="min-w-0"
        >
          Create Account
        </Button>
        {onSignInClick && (
          <button
            type="button"
            onClick={onSignInClick}
            className="h-11 w-full cursor-pointer px-3 text-base text-mc-50 outline-none hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-mc-50"
          >
            {signInText}
          </button>
        )}
      </div>
      </Form>
    </div>
  );
};
