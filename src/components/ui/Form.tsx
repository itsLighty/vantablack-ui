'use client';

import React, { forwardRef, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motionTransitions } from '../../lib/motion-tokens';

/* Ore UI: every input is the Ore textbox (mc-field: #1a1216 well, #120c10
   frame, 2-unit #171014 top shadow, white ring on focus), 52px tall with
   3u/6u padding. Selects are General (light stone) dropdown triggers with a
   chevron, checkboxes are 14×14-unit Ore checkboxes, switches are the Ore
   switch, radios are Ore checkbox-style boxes with a centred pixel dot. An
   invalid textbox gets the Ore red tint + #7b1515 top shadow; the message
   below says why. */

const fieldBase =
  'mc-field w-full text-base leading-5 text-[#fbf9de] caret-[#fbf9de] placeholder:text-mc-300';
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

/* A FormItem ties its control to its FormMessage: while a message shows, the
   control is aria-invalid and aria-describedby the message, so an error is
   never carried by the red tint alone. */
interface FormItemContextValue {
  /** Default ids, used when the label / message is given no `id` of its own */
  baseLabelId: string;
  baseMessageId: string;
  /** Default id for the item's Input / Textarea when it is given none */
  baseControlId: string;
  /** The ids actually rendered (null while absent), registered by
      FormLabel / FormMessage / Input / Textarea so a caller-supplied `id`
      still resolves */
  labelId: string | null;
  messageId: string | null;
  controlId: string | null;
  setLabelId: (id: string | null) => void;
  setMessageId: (id: string | null) => void;
  setControlId: React.Dispatch<React.SetStateAction<string | null>>;
}
const FormItemContext = React.createContext<FormItemContextValue | null>(null);

/** aria-invalid / aria-describedby for a control inside a FormItem. */
function useFieldA11y(error: string | boolean | undefined, describedBy: string | undefined) {
  const ctx = React.useContext(FormItemContext);
  const linked = ctx?.messageId ?? undefined;
  const invalid = Boolean(error) || Boolean(linked);
  const ids = [describedBy, linked].filter(Boolean).join(' ') || undefined;
  return { invalid, a11y: { 'aria-invalid': invalid || undefined, 'aria-describedby': ids } };
}

/** The id of an Input / Textarea inside a FormItem: the caller's `id`, else
    the item's default. It is registered so the item's FormLabel points its
    `htmlFor` at it, and the visible label names the control. */
function useFieldId(id: string | undefined, fallback?: string) {
  const ctx = React.useContext(FormItemContext);
  const fieldId = id ?? ctx?.baseControlId ?? fallback;
  const setControlId = ctx?.setControlId;
  React.useEffect(() => {
    if (!setControlId || !fieldId) return;
    setControlId(fieldId);
    return () => setControlId((cur) => (cur === fieldId ? null : cur));
  }, [setControlId, fieldId]);
  return fieldId;
}

export const FormItem = forwardRef<HTMLDivElement, FormItemProps>(
  ({ className, error: _error, ...props }, ref) => {
    const uid = useId();
    const [labelId, setLabelId] = React.useState<string | null>(null);
    const [messageId, setMessageId] = React.useState<string | null>(null);
    const [controlId, setControlId] = React.useState<string | null>(null);
    const ctx = React.useMemo(
      () => ({
        baseLabelId: `${uid}-label`,
        baseMessageId: `${uid}-message`,
        baseControlId: `${uid}-control`,
        labelId,
        messageId,
        controlId,
        setLabelId,
        setMessageId,
        setControlId,
      }),
      [uid, labelId, messageId, controlId]
    );
    return (
      <FormItemContext.Provider value={ctx}>
        <div ref={ref} className={cn('space-y-2 w-full', className)} {...props} />
      </FormItemContext.Provider>
    );
  }
);
FormItem.displayName = 'FormItem';

export interface FormLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export const FormLabel = forwardRef<HTMLLabelElement, FormLabelProps>(
  ({ className, required, children, id, htmlFor, ...props }, ref) => {
    // Inside a FormItem the label registers its id, so controls that are not
    // labelable by `htmlFor` (the Select trigger) can be aria-labelledby it,
    // and it points `htmlFor` at the item's registered Input / Textarea.
    const ctx = React.useContext(FormItemContext);
    const labelId = id ?? ctx?.baseLabelId;
    const setLabelId = ctx?.setLabelId;
    React.useEffect(() => {
      if (!setLabelId || !labelId) return;
      setLabelId(labelId);
      return () => setLabelId(null);
    }, [setLabelId, labelId]);
    return (
      <label
        ref={ref}
        id={labelId}
        htmlFor={htmlFor ?? ctx?.controlId ?? undefined}
        className={cn('block select-none text-base font-normal leading-5 text-mc-50', className)}
        {...props}
      >
        {children}
        {required && <span className="ml-1 text-mc-red" aria-hidden="true">*</span>}
      </label>
    );
  }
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
  ({ className, error, children, id, ...props }, ref) => {
    const message = error || children;
    const ctx = React.useContext(FormItemContext);
    const shown = Boolean(message);
    // Register the id actually rendered (a caller's `id` wins), so the
    // control's aria-describedby always resolves to this message.
    const renderedId = id ?? ctx?.baseMessageId;
    const setMessageId = ctx?.setMessageId;
    React.useEffect(() => {
      if (!setMessageId) return;
      setMessageId(shown && renderedId ? renderedId : null);
      return () => setMessageId(null);
    }, [setMessageId, shown, renderedId]);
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
            {/* #ff8a8a on the dark surfaces: 7:1 on #2a1d24, 6.8:1 on #22171d */}
            <p
              ref={ref}
              id={renderedId}
              role="alert"
              className={cn('flex items-center gap-2 text-base leading-5 text-mc-red', className)}
              {...props}
            >
              <AlertCircle className="size-6 shrink-0" aria-hidden="true" />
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
      id,
      'aria-describedby': describedBy,
      ...props
    },
    ref
  ) => {
    const { invalid, a11y } = useFieldA11y(error, describedBy);
    const ownId = useId();
    const [showPassword, setShowPassword] = React.useState(false);
    const isPassword = type === 'password';
    const hasToggle = isPassword && showPasswordToggle;
    const inputId = useFieldId(id, hasToggle ? `${ownId}-input` : undefined);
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
          id={inputId}
          type={computedType}
          disabled={disabled}
          className={cn(
            fieldBase,
            'h-[52px] px-[12px]',
            leftIcon && 'pl-12',
            (rightIcon || hasToggle) && 'pr-14',
            invalid && fieldError,
            disabled && fieldDisabled,
            className
          )}
          {...a11y}
          {...props}
        />

        {hasToggle ? (
          /* A real tab stop after the field: a toggle button whose state is
             aria-pressed, with the 1-unit ivory ring inside its 44px box. */
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            disabled={disabled}
            // a toggle keeps one name; its state is aria-pressed (true = shown)
            aria-label="Show password"
            aria-pressed={showPassword}
            aria-controls={inputId}
            className="absolute right-[4px] z-10 flex size-11 cursor-pointer items-center justify-center text-mc-300 outline-none hover:bg-[rgb(255_255_255/0.14)] hover:text-mc-50 focus-visible:text-mc-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-mc-50 disabled:cursor-not-allowed"
          >
            {showPassword ? <EyeOff className="size-6" aria-hidden /> : <Eye className="size-6" aria-hidden />}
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
  ({ className, error, disabled, id, 'aria-describedby': describedBy, ...props }, ref) => {
    const { invalid, a11y } = useFieldA11y(error, describedBy);
    const textareaId = useFieldId(id);
    return (
      <textarea
        ref={ref}
        id={textareaId}
        disabled={disabled}
        className={cn(
          fieldBase,
          'block min-h-28 resize-y px-[12px] py-[10px]',
          invalid && fieldError,
          disabled && fieldDisabled,
          className
        )}
        {...a11y}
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
      'aria-labelledby': labelledBy,
      'aria-describedby': describedBy,
      'aria-required': ariaRequired,
      required,
      ...props
    },
    ref
  ) => {
    const { invalid, a11y } = useFieldA11y(error, describedBy);
    const itemCtx = React.useContext(FormItemContext);
    // The required state belongs to the focusable trigger (a combobox, which
    // supports aria-required); the hidden native select keeps `required` only
    // for constraint validation.
    const isRequired = Boolean(required) || ariaRequired === true || ariaRequired === 'true';
    const items = options.length > 0 ? options : optionsFromChildren(children);
    const uid = useId();
    const listId = `${uid}-list`;
    const valueId = `${uid}-value`;
    const nameId = `${uid}-name`;
    const selectRef = React.useRef<HTMLSelectElement | null>(null);
    const rootRef = React.useRef<HTMLDivElement>(null);
    const triggerRef = React.useRef<HTMLButtonElement>(null);
    const listRef = React.useRef<HTMLUListElement>(null);
    const popupRef = React.useRef<HTMLDivElement>(null);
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

    // The popup leaves the tab order the moment it starts closing: it is
    // inert for its whole exit animation, so neither Tab nor Shift+Tab can
    // land on its Close button or list while it fades out.
    const retire = () => popupRef.current?.setAttribute('inert', '');

    React.useEffect(() => {
      if (!open) return;
      // a popup reopened mid-exit is the same node: make it live again
      popupRef.current?.removeAttribute('inert');
      // select-only combobox: DOM focus stays on the trigger, which points at
      // the keyboard-active option with aria-activedescendant
      const onDown = (e: PointerEvent) => {
        if (rootRef.current?.contains(e.target as Node)) return;
        retire();
        setOpen(false);
      };
      document.addEventListener('pointerdown', onDown);
      return () => document.removeEventListener('pointerdown', onDown);
    }, [open]);

    // Keep the keyboard-active option inside the list's scrolled area.
    React.useEffect(() => {
      if (!open || active < 0) return;
      document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' });
    }, [open, active, listId]);

    const close = (refocus = true) => {
      // focus first, then inert: focus never sits inside an inert subtree
      if (refocus) triggerRef.current?.focus({ preventScroll: true });
      retire();
      setOpen(false);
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

    const edge = (dir: 1 | -1) => {
      const order = items.map((_, i) => i);
      if (dir === -1) order.reverse();
      const i = order.find((n) => !items[n].disabled);
      if (i !== undefined) setActive(i);
    };

    // Select-only combobox keys (WAI-ARIA APG), handled on the trigger.
    const onTriggerKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.altKey && e.key === 'ArrowDown' && !open) {
        openMenu();
      } else if (!open) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') openMenu();
        else if (e.key === 'Home' || e.key === 'End') {
          openMenu();
          edge(e.key === 'Home' ? 1 : -1);
        } else return;
      } else if (e.altKey && e.key === 'ArrowUp') {
        if (items[active]) pick(items[active]);
        else close();
      } else if (e.key === 'ArrowDown') move(1);
      else if (e.key === 'ArrowUp') move(-1);
      else if (e.key === 'Home') edge(1);
      else if (e.key === 'End') edge(-1);
      else if (e.key === 'Enter' || e.key === ' ') {
        if (items[active]) pick(items[active]);
      } else if (e.key === 'Tab') {
        // Tab and Shift+Tab close the menu; the browser's own Tab moves on
        // from the trigger (the popup is already inert), so Shift+Tab never
        // lands on Close.
        close();
        return;
      } else if (e.key === 'Escape') {
        close();
      } else return;
      e.preventDefault();
    };

    const currentItem = items.find((o) => o.value === current);
    const title = menuTitle ?? ariaLabel ?? 'Choose an option';
    // The trigger's name is its field label plus its current value
    // ("Deployment Region US East (N. Virginia)"): a caller's
    // aria-labelledby, else its aria-label (held in a hidden span so it can
    // be joined with the value), else the FormItem's FormLabel, then the value.
    const nameFrom = labelledBy ?? (ariaLabel ? nameId : itemCtx?.labelId ?? undefined);
    // with no option chosen the value span shows the title, which may be the
    // aria-label itself: name it once
    const triggerLabelledBy = nameFrom
      ? currentItem || nameFrom !== nameId
        ? `${nameFrom} ${valueId}`
        : nameFrom
      : undefined;

    return (
      <div ref={rootRef} className="relative w-full">
        {/* an aria-label, kept as text so the trigger's name can add the value */}
        {ariaLabel && !labelledBy ? (
          <span id={nameId} hidden>
            {ariaLabel}
          </span>
        ) : null}
        {/* the form value lives in a hidden native select */}
        <select
          ref={setRefs}
          disabled={disabled}
          value={value}
          defaultValue={value === undefined ? defaultValue ?? currentItem?.value : undefined}
          aria-hidden="true"
          tabIndex={-1}
          required={required}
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
          // select-only combobox (a button cannot carry aria-required)
          role="combobox"
          aria-label={triggerLabelledBy ? undefined : ariaLabel}
          aria-labelledby={triggerLabelledBy}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
          aria-required={isRequired || undefined}
          {...a11y}
          onClick={() => (open ? close(false) : openMenu())}
          onKeyDown={onTriggerKey}
          // Space activates a button on keyup: the keydown handler already acted
          onKeyUp={(e) => {
            if (e.key === ' ') e.preventDefault();
          }}
          className={cn(
            'mc-button mc-button-general flex h-[52px] w-full items-center justify-between gap-2 px-[16px] text-left text-base leading-5',
            open && 'mc-button-highlighted',
            invalid && 'outline-2 outline-solid outline-[#c93636]',
            className
          )}
        >
          <span id={valueId} className="truncate">{currentItem?.label ?? title}</span>
          {/* pixel art never rotates: the chevron swaps direction */}
          {open ? <ChevronUp className="size-4 shrink-0" aria-hidden /> : <ChevronDown className="size-4 shrink-0" aria-hidden />}
        </button>

        <AnimatePresence>
          {open && (
            <motion.div
              ref={popupRef}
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
                // a pointer on an option keeps focus on the combobox
                onMouseDown={(e) => e.preventDefault()}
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
                      // keyboard-active / hovered row: 2px inset ivory outline over
                      // the darker face (the face change alone is only 1.19:1)
                      'data-[active=true]:z-[1] data-[active=true]:outline-2 data-[active=true]:outline-solid data-[active=true]:-outline-offset-2 data-[active=true]:outline-[#fbf9de]',
                      opt.disabled && 'cursor-not-allowed'
                    )}
                  >
                    {/* labels wrap rather than clip in narrow forms */}
                    <span className="min-w-0 break-words">{opt.label}</span>
                    {opt.value === current && (
                      <svg viewBox="0 0 7 7" width={14} height={14} fill="currentColor" shapeRendering="crispEdges" aria-hidden className="shrink-0 text-[#e1be7b]">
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
              'mc-checkbox group relative cursor-pointer peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-mc-50',
              disabled ? 'cursor-not-allowed opacity-50' : 'hover:bg-[#ebe3cb]'
            )}
          >
            {currentChecked && (
              /* The checked Ore box (gold + pixel check) fades in over the empty one. */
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
              <div className={cn('text-base leading-5', disabled ? 'text-[#aba092]' : 'text-[#fbf9de]')}>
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
        {/* Ore radio: the box turns gold when chosen and a dark
            3×3-unit dot slides between options (layoutId). */}
        <div
          aria-hidden="true"
          onClick={() => {
            if (!disabled && onChange) onChange();
          }}
          className={cn(
            'mc-checkbox flex cursor-pointer items-center justify-center peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-mc-50',
            checked && '![background:#e1be7b] shadow-[inset_2px_2px_0_rgb(255_255_255/0.2),inset_-2px_-2px_0_#f0d9a6]',
            disabled && 'cursor-not-allowed opacity-50'
          )}
        >
          {checked && (
            <motion.div
              layoutId={`radio-dot-${name}`}
              className="size-[6px] bg-[#1e1418]"
              transition={motionTransitions.springSnappy}
            />
          )}
        </div>
      </div>

      {(label || description) && (
        <label htmlFor={id} className="cursor-pointer text-left">
          {label && (
            <div className={cn('text-base leading-5', disabled ? 'text-[#aba092]' : 'text-mc-50')}>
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
            <div className={cn('text-base leading-5', disabled ? 'text-[#aba092]' : 'text-mc-50')}>
              {label}
            </div>
          )}
          {description && <div className="mt-1 text-base leading-5 text-mc-300">{description}</div>}
        </div>
      )}

      {/* Ore switch: gold track with "I" when on, grey with "O" when off; the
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
