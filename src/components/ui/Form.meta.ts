import type { VantablackComponentMeta } from '../../types/component';

const meta: VantablackComponentMeta = {
  title: 'Form',
  description: 'A modular, composable form system with accessible inputs, textareas, custom selects, checkboxes, radio groups, switches, and animated validation messages.',
  category: 'Forms',
  tagline: 'Composable, accessible form primitives and controls',
  badges: ['Forms', 'Accessible', 'Spring Motion', 'Tailwind'],
  featured: true,
  createdAt: '2026-08-19',
  features: [
    'Modular layout primitives: Form, FormItem, FormLabel, FormControl, FormDescription, FormMessage',
    'Comprehensive controls: Input, Textarea, Select, Checkbox, RadioGroup, Switch',
    'Spring-animated validation errors and password visibility toggle',
    'Tactile check, radio dot, and toggle switch spring physics',
    'Accessible ARIA semantics, required asterisks, and keyboard navigation',
    'Strict monochrome dark styling matching Vantablack UI surface elevation tokens',
  ],
  props: [
    { name: 'onSubmit', type: '(e: FormEvent) => void', default: 'undefined', description: 'Form submission handler' },
    { name: 'error', type: 'string | boolean', default: 'undefined', description: 'Validation error text or boolean trigger' },
    { name: 'showPasswordToggle', type: 'boolean', default: 'false', description: 'Enables eye icon toggle for password inputs' },
    { name: 'required', type: 'boolean', default: 'false', description: 'Displays red asterisk and enforces requirement' },
    { name: 'leftIcon', type: 'React.ReactNode', default: 'undefined', description: 'Leading icon inside input fields' },
    { name: 'rightIcon', type: 'React.ReactNode', default: 'undefined', description: 'Trailing icon inside input fields' },
  ],
  accessibility: [
    'Every FormLabel names its Input or Textarea: htmlFor points at the control id (generated inside a FormItem when none is given)',
    'Password visibility toggle is a real tab stop with aria-pressed and the ivory focus ring',
    'Required asterisks are decorative (aria-hidden): mark the control itself with aria-required="true", as in the example',
    'Select is a select-only combobox: focus stays on the trigger (aria-expanded, aria-controls, aria-activedescendant into the listbox), and a required Select exposes aria-required on that trigger',
    'ARIA role="alert" on animated validation messages',
    'role="switch" and role="radiogroup" with proper aria-checked attributes',
    'Ivory focus ring on all interactive focusable elements',
  ],
  usageCode: `import { Form, FormItem, FormLabel, FormControl, FormDescription, FormMessage, Input, Button } from "@/components/ui/form";
import { useState } from "react";

export function Demo() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
    } else {
      setError("");
    }
  };

  return (
    <Form onSubmit={handleSubmit} className="max-w-sm">
      <FormItem>
        <FormLabel required htmlFor="email">Email Address</FormLabel>
        <FormControl>
          <Input
            id="email"
            type="email"
            aria-required="true"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={!!error}
          />
        </FormControl>
        <FormDescription>We will never share your email.</FormDescription>
        <FormMessage error={error} />
      </FormItem>
      <Button type="submit" variant="primary" fullWidth>
        Submit
      </Button>
    </Form>
  );
}`,
};

export default meta;
