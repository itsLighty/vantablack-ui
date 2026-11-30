'use client';

import React, { forwardRef, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

/* Ore UI: every input is the Ore textbox (mc-field: #313233 well, #1e1e1f
   frame, 2-unit #242425 top shadow, white ring on focus), 52px tall with
   3u/6u padding. Selects are General (light stone) dropdown triggers with a
   chevron, checkboxes are 14×14-unit Ore checkboxes, switches are the Ore
   switch, radios are Ore checkbox-style boxes with a centred pixel dot. An
   invalid textbox gets the Ore red tint + #7b1515 top shadow; the message
   below says why. */

const fieldBase =
  'mc-field w-full text-base leading-5 text-[#ffffff] caret-[#ffffff] placeholder:text-mc-300';
const fieldError = 'mc-field-invalid';
const fieldDisabled = 'cursor-not-allowed';

/* ==========================================================================
   1. Form Root & Layout Items
   ========================================================================== */

export interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void;
}

export const Form = forwardRef<HTMLFormElement, FormProps>(
  ({ className, onSubmit, ...props }, ref) => (
    <form
      ref={ref}
      onSubmit={onSubmit}
      className={cn('space-y-4 w-full', className)}
      noValidate
      {...props}
    />
  )
);
Form.displayName = 'Form';

export interface FormItemProps extends React.HTMLAttributes<HTMLDivElement> {
  error?: string;
}

export const FormItem = forwardRef<HTMLDivElement, FormItemProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('space-y-2 w-full', className)} {...props} />
  )
);
FormItem.displayName = 'FormItem';

export interface FormLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export const FormLabel = forwardRef<HTMLLabelElement, FormLabelProps>(
  ({ className, required, children, ...props }, ref) => (
    <label
      ref={ref}
      className={cn('block select-none text-base font-normal leading-5 text-mc-50', className)}
      {...props}
    >
      {children}
      {required && <span className="ml-1 text-mc-red" aria-hidden="true">*</span>}
    </label>
  )
);
FormLabel.displayName = 'FormLabel';

export const FormControl = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn('relative', className)} {...props} />
  )
);
FormControl.displayName = 'FormControl';

export const FormDescription = forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn('text-base leading-5 text-mc-300', className)}
      {...props}
    />
  )
);
FormDescription.displayName = 'FormDescription';

export interface FormMessageProps extends React.HTMLAttributes<HTMLParagraphElement> {
  error?: string | null;
}

export const FormMessage = forwardRef<HTMLParagraphElement, FormMessageProps>(
  ({ className, error, children, ...props }, ref) => {
    const message = error || children;
    return (
      <AnimatePresence>
        {message ? (
          <motion.div
            initial={{ opacity: 0, y: -4, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -4, height: 0 }}
            transition={motionTransitions.springSnappy}
            className="overflow-hidden"
          >
            <p
              ref={ref}
              role="alert"
              className={cn('flex items-center gap-2 text-base leading-5 text-mc-red', className)}
              {...props}
            >
              <AlertCircle className="size-6 shrink-0" />
              <span>{message}</span>
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    );
  }
);
FormMessage.displayName = 'FormMessage';

/* ==========================================================================
   2. Input Component
   ========================================================================== */

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Optional icon rendered at the start of input */
  leftIcon?: React.ReactNode;
  /** Optional icon rendered at the end of input */
  rightIcon?: React.ReactNode;
  /** Pass an error message or boolean to trigger danger styling */
  error?: string | boolean;
  /** For type="password", automatically provide a show/hide toggle icon */
  showPasswordToggle?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = 'text',
      leftIcon,
      rightIcon,
      error,
      showPasswordToggle = false,
      disabled,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const isPassword = type === 'password';
    const computedType = isPassword && showPassword ? 'text' : type;

    return (
      <div className="relative flex w-full items-center">
        {leftIcon && (
          <div className="pointer-events-none absolute left-[12px] z-10 flex size-6 items-center justify-center text-mc-300 [&>svg]:size-6">
            {leftIcon}
          </div>
        )}

        <input
          ref={ref}
          type={computedType}
          disabled={disabled}
          className={cn(
            fieldBase,
            'h-[52px] px-[12px]',
            leftIcon && 'pl-12',
            (rightIcon || (isPassword && showPasswordToggle)) && 'pr-14',
            error && fieldError,
            disabled && fieldDisabled,
            className
          )}
          {...props}
        />

        {isPassword && showPasswordToggle ? (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-[4px] z-10 flex size-11 cursor-pointer items-center justify-center text-mc-300 hover:bg-[rgb(255_255_255/0.14)] hover:text-mc-50"
          >
            {showPassword ? <EyeOff className="size-6" /> : <Eye className="size-6" />}
          </button>
        ) : (
          rightIcon && (
            <div className="pointer-events-none absolute right-[12px] z-10 flex size-6 items-center justify-center text-mc-300 [&>svg]:size-6">
              {rightIcon}
            </div>
          )
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

/* ==========================================================================
   3. Textarea Component
   ========================================================================== */

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string | boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, disabled, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        disabled={disabled}
        className={cn(
          fieldBase,
          'block min-h-28 resize-y px-[12px] py-[10px]',
          error && fieldError,
          disabled && fieldDisabled,
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';

/* ==========================================================================
   4. Select Component
   ========================================================================== */

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options?: SelectOption[];
  error?: string | boolean;
  /** Title of the Ore menu popup (defaults to aria-label, then "Choose an option") */
  menuTitle?: string;
}

type SelectItem = SelectOption;

/** Read <option> children into items when no `options` array is given. */
const optionsFromChildren = (children: React.ReactNode): SelectItem[] =>
  React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement(child) || child.type !== 'option') return [];
    const p = child.props as React.OptionHTMLAttributes<HTMLOptionElement>;
    const label = typeof p.children === 'string' ? p.children : String(p.value ?? '');
    return [{ value: String(p.value ?? label), label, disabled: p.disabled }];
  });

const CHECK7 = 'M6 1h1v1H6zM5 2h1v1H5zM4 3h1v1H4zM3 4h1v1H3zM2 5h1v1H2zM1 4h1v1H1zM0 3h1v1H0z';

/**
 * Ore dropdown (OreDropdown): a General (light stone) trigger with a pixel
 * chevron opens an Ore titled popup of joined OreMenuButton rows. A hidden
 * native <select> keeps the form value, `ref`, `name` and `onChange` intact.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      options = [],
      children,
      error,
      disabled,
      id,
      value,
      defaultValue,
      menuTitle,
      'aria-label': ariaLabel,
      ...props
    },
    ref
  ) => {
    const items = options.length > 0 ? options : optionsFromChildren(children);
    const uid = useId();
    const listId = `${uid}-list`;
    const selectRef = React.useRef<HTMLSelectElement | null>(null);
    const rootRef = React.useRef<HTMLDivElement>(null);
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    const listRef = React.useRef<HTMLUListElement>(null);
    const [open, setOpen] = React.useState(false);
    const [active, setActive] = React.useState(-1);
    const [current, setCurrent] = React.useState<string>(() =>
      String(value ?? defaultValue ?? items.find((o) => !o.disabled)?.value ?? '')
    );

    const setRefs = (el: HTMLSelectElement | null) => {
      selectRef.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    };

    // controlled value
    React.useEffect(() => {
      if (value !== undefined) setCurrent(String(value));
    }, [value]);

    // a form reset restores the native select; mirror it
    React.useEffect(() => {
      const form = selectRef.current?.form;
      if (!form) return;
      const onReset = () => requestAnimationFrame(() => selectRef.current && setCurrent(selectRef.current.value));
      form.addEventListener('reset', onReset);
      return () => form.removeEventListener('reset', onReset);
    }, []);

    React.useEffect(() => {
      if (!open) return;
      listRef.current?.focus({ preventScroll: true });
      const onDown = (e: PointerEvent) => {
        if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
      };
      document.addEventListener('pointerdown', onDown);
      return () => document.removeEventListener('pointerdown', onDown);
    }, [open]);

    const close = (refocus = true) => {
      setOpen(false);
      if (refocus) triggerRef.current?.focus({ preventScroll: true });
    };

    const openMenu = () => {
      if (disabled) return;
      const i = items.findIndex((o) => o.value === current);
      setActive(i >= 0 ? i : items.findIndex((o) => !o.disabled));
      setOpen(true);
    };

    const pick = (opt: SelectItem) => {
      if (opt.disabled) return;
      const el = selectRef.current;
      if (el && el.value !== opt.value) {
        // native setter + change event, so React's onChange and forms see it
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set?.call(el, opt.value);
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (value === undefined) setCurrent(opt.value);
      close();
    };

    const move = (dir: 1 | -1) => {
      if (!items.length) return;
      let i = active;
      for (let n = 0; n < items.length; n++) {
        i = (i + dir + items.length) % items.length;
        if (!items[i].disabled) return setActive(i);
      }
    };

    const onListKey = (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') move(1);
      else if (e.key === 'ArrowUp') move(-1);
      else if (e.key === 'Enter' || e.key === ' ') {
        if (items[active]) pick(items[active]);
      } else if (e.key === 'Escape' || e.key === 'Tab') {
        if (e.key === 'Tab') return close(false);
        close();
      } else return;
      e.preventDefault();
    };

    const currentItem = items.find((o) => o.value === current);
    const title = menuTitle ?? ariaLabel ?? 'Choose an option';

    return (
      <div ref={rootRef} className="relative w-full">
        {/* the form value lives in a hidden native select */}
        <select
          ref={setRefs}
          disabled={disabled}
          value={value}
          defaultValue={value === undefined ? defaultValue ?? currentItem?.value : undefined}
          aria-hidden="true"
          tabIndex={-1}
          className="sr-only"
          {...props}
        >
          {options.length > 0
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>

        {/* Ore dropdown trigger: General (light stone) button + 16px pixel chevron */}
        <button
          ref={triggerRef}
          id={id}
          type="button"
          disabled={disabled}
          aria-label={ariaLabel}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-invalid={error ? true : undefined}
          onClick={() => (open ? close(false) : openMenu())}
          onKeyDown={(e) => {
            if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
              e.preventDefault();
              openMenu();
            }
          }}
          className={cn(
            'mc-button mc-button-general flex h-[52px] w-full items-center justify-between gap-2 px-[16px] text-left text-base leading-5',
            open && 'mc-button-highlighted',
            error && 'outline-2 outline-solid outline-[#ce2727]',
            className
          )}
        >
          <span className="truncate">{currentItem?.label ?? title}</span>
          {/* pixel art never rotates: the chevron swaps direction */}
          {open ? <ChevronUp className="size-4 shrink-0" aria-hidden /> : <ChevronDown className="size-4 shrink-0" aria-hidden />}
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={motionTransitions.springSnappy}
              // Ore titled menu popup: frame, centred title strip, joined rows
              className="mc-popup-frame absolute left-0 right-0 top-full z-50 mt-2 flex flex-col shadow-[4px_4px_0_0_rgb(0_0_0/0.5)]"
            >
              <div className="mc-popup-header flex min-h-[47px] items-center gap-[8px] px-[14px] py-[6px] text-base leading-5">
                <span className="min-w-0 flex-[1_0_0] break-words text-center">{title}</span>
                <span className="inline-flex shrink-0 items-center gap-[8px]">
                  <button type="button" aria-label="Close" className="mc-cross-button" onClick={() => close()} />
                </span>
              </div>
              <ul
                ref={listRef}
                id={listId}
                role="listbox"
                tabIndex={-1}
                aria-label={title}
                aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
                onKeyDown={onListKey}
                className="flex max-h-72 flex-col overflow-y-auto outline-none"
              >
                {items.map((opt, i) => (
                  <li
                    key={opt.value}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={opt.value === current}
                    aria-disabled={opt.disabled || undefined}
                    data-active={i === active && !opt.disabled ? 'true' : undefined}
                    onMouseEnter={() => !opt.disabled && setActive(i)}
                    onClick={() => pick(opt)}
                    className={cn(
                      // OreMenuButton: content 8px/10px inside the 1u gutter + 1u frame, min 48px
                      'mc-menu-row relative flex min-h-[52px] items-center justify-between gap-[12px] px-[14px] py-[12px] text-base leading-5',
                      opt.disabled && 'cursor-not-allowed'
                    )}
                  >
                    {/* labels wrap rather than clip in narrow forms */}
                    <span className="min-w-0 break-words">{opt.label}</span>
                    {opt.value === current && (
                      <svg viewBox="0 0 7 7" width={14} height={14} fill="currentColor" shapeRendering="crispEdges" aria-hidden className="shrink-0 text-mc-green">
                        <path d={CHECK7} />
                      </svg>
                    )}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);
Select.displayName = 'Select';

/* ==========================================================================
   5. Checkbox Component
   ========================================================================== */

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode;
  description?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, description, checked, defaultChecked, disabled, id, onChange, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const [isChecked, setIsChecked] = React.useState(defaultChecked || false);

    const isControlled = checked !== undefined;
    const currentChecked = isControlled ? checked : isChecked;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!isControlled) {
        setIsChecked(e.target.checked);
      }
      if (onChange) {
        onChange(e);
      }
    };

    return (
      <div className={cn('flex min-h-11 select-none items-center gap-3', disabled && 'cursor-not-allowed', className)}>
        <div className="relative flex shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            checked={currentChecked}
            disabled={disabled}
            onChange={handleChange}
            className="peer sr-only"
            {...props}
          />
          <div
            onClick={(e) => {
              if (!disabled) {
                const input = document.getElementById(inputId) as HTMLInputElement;
                if (input) input.click();
              }
              e.preventDefault();
            }}
            aria-hidden="true"
            className={cn(
              'mc-checkbox group relative cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-white',
              disabled ? 'cursor-not-allowed opacity-50' : 'hover:bg-[#c4c5c9]'
            )}
          >
            {currentChecked && (
              /* The checked Ore box (green + pixel check) fades in over the empty one. */
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={motionTransitions.springSnappy}
                className="mc-checkbox mc-checkbox-checked pointer-events-none absolute -inset-[2px]"
              />
            )}
          </div>
        </div>

        {(label || description) && (
          <label htmlFor={inputId} className="cursor-pointer text-left">
            {label && (
              <div className={cn('text-base leading-5', disabled ? 'text-[#8c8d90]' : 'text-[#ffffff]')}>
                {label}
              </div>
            )}
            {description && <div className="mt-1 text-base leading-5 text-mc-300">{description}</div>}
          </label>
        )}
      </div>
    );
  }
);
Checkbox.displayName = 'Checkbox';

/* ==========================================================================
   6. RadioGroup & RadioGroupItem
   ========================================================================== */

export interface RadioOption {
  value: string;
  label: React.ReactNode;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name: string;
  value?: string;
  defaultValue?: string;
  options?: RadioOption[];
  onChange?: (value: string) => void;
  className?: string;
  children?: React.ReactNode;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  name,
  value,
  defaultValue,
  options = [],
  onChange,
  className,
  children,
}) => {
  const [selectedValue, setSelectedValue] = React.useState(defaultValue || '');
  const isControlled = value !== undefined;
  const current = isControlled ? value : selectedValue;

  const handleSelect = (val: string) => {
    if (!isControlled) {
      setSelectedValue(val);
    }
    if (onChange) {
      onChange(val);
    }
  };

  return (
    <div role="radiogroup" className={cn('space-y-2', className)}>
      {options.length > 0
        ? options.map((opt) => (
            <RadioGroupItem
              key={opt.value}
              name={name}
              value={opt.value}
              checked={current === opt.value}
              disabled={opt.disabled}
              onChange={() => handleSelect(opt.value)}
              label={opt.label}
              description={opt.description}
            />
          ))
        : children}
    </div>
  );
};

export interface RadioGroupItemProps {
  name: string;
  value: string;
  checked?: boolean;
  disabled?: boolean;
  onChange?: () => void;
  label?: React.ReactNode;
  description?: string;
  className?: string;
}

export const RadioGroupItem: React.FC<RadioGroupItemProps> = ({
  name,
  value,
  checked = false,
  disabled = false,
  onChange,
  label,
  description,
  className,
}) => {
  const id = useId();

  return (
    <div className={cn('flex min-h-11 select-none items-center gap-3', disabled && 'cursor-not-allowed', className)}>
      <div className="relative flex shrink-0 items-center justify-center">
        <input
          id={id}
          type="radio"
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          className="peer sr-only"
        />
        {/* Ore radio: the box turns colored (green) when chosen and a white
            3×3-unit dot slides between options (layoutId). */}
        <div
          aria-hidden="true"
          onClick={() => {
            if (!disabled && onChange) onChange();
          }}
          className={cn(
            'mc-checkbox flex cursor-pointer items-center justify-center peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-white',
            checked && '![background:#387e24] shadow-[inset_2px_2px_0_rgb(255_255_255/0.2),inset_-2px_-2px_0_#50913d]',
            disabled && 'cursor-not-allowed opacity-50'
          )}
        >
          {checked && (
            <motion.div
              layoutId={`radio-dot-${name}`}
              className="size-[6px] bg-mc-50"
              transition={motionTransitions.springSnappy}
            />
          )}
        </div>
      </div>

      {(label || description) && (
        <label htmlFor={id} className="cursor-pointer text-left">
          {label && (
            <div className={cn('text-base leading-5', disabled ? 'text-[#8c8d90]' : 'text-mc-50')}>
              {label}
            </div>
          )}
          {description && <div className="mt-1 text-base leading-5 text-mc-300">{description}</div>}
        </label>
      )}
    </div>
  );
};

/* ==========================================================================
   7. Switch / Toggle Component
   ========================================================================== */

export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: string;
  className?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  defaultChecked = false,
  disabled = false,
  onChange,
  label,
  description,
  className,
}) => {
  const [isOn, setIsOn] = React.useState(defaultChecked);
  const isControlled = checked !== undefined;
  const current = isControlled ? checked : isOn;

  const handleToggle = () => {
    if (disabled) return;
    const next = !current;
    if (!isControlled) {
      setIsOn(next);
    }
    if (onChange) {
      onChange(next);
    }
  };

  return (
    <div className={cn('flex min-h-11 select-none items-center justify-between gap-4', disabled && 'cursor-not-allowed', className)}>
      {(label || description) && (
        <div className="min-w-0 cursor-pointer text-left" onClick={handleToggle}>
          {label && (
            <div className={cn('text-base leading-5', disabled ? 'text-[#8c8d90]' : 'text-mc-50')}>
              {label}
            </div>
          )}
          {description && <div className="mt-1 text-base leading-5 text-mc-300">{description}</div>}
        </div>
      )}

      {/* Ore switch: green track with "I" when on, grey with "O" when off; the
          stone handle springs across (cubic-bezier overshoot in the primitive). */}
      <button
        type="button"
        role="switch"
        aria-checked={current}
        aria-label={typeof label === 'string' ? label : undefined}
        disabled={disabled}
        onClick={handleToggle}
        className="mc-switch"
      >
        <span className="mc-switch-handle" />
      </button>
    </div>
  );
};
