import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';

interface BaseProps {
  variant?: Variant;
  className?: string;
  children: ReactNode;
}

type ButtonAsButton = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const variantClasses: Record<Variant, string> = {
  primary: [
    'bg-ink text-paper border-2 border-ink',
    'shadow-[4px_4px_0_var(--lime)]',
    'motion-safe:hover:-translate-y-[2px] motion-safe:hover:shadow-[6px_6px_0_var(--lime)]',
    'motion-safe:active:translate-x-[2px] motion-safe:active:translate-y-[2px] motion-safe:active:shadow-none',
  ].join(' '),
  secondary: [
    'bg-paper text-ink border-2 border-ink',
    'shadow-[3px_3px_0_var(--ink)]',
    'motion-safe:hover:-translate-y-[2px] motion-safe:hover:shadow-[5px_5px_0_var(--ink)]',
    'motion-safe:active:translate-x-[2px] motion-safe:active:translate-y-[2px] motion-safe:active:shadow-none',
  ].join(' '),
  ghost: [
    'bg-transparent text-ink border-2 border-transparent',
    'hover:border-ink/30 hover:bg-paper-2/60',
  ].join(' '),
};

const baseClasses = [
  'inline-flex items-center justify-center gap-2',
  'min-h-[48px] px-5 py-2.5 rounded-[var(--radius-paper)]',
  'font-semibold text-base leading-none tracking-tight',
  'transition-[transform,box-shadow,background-color] duration-150 ease-[var(--ease-out)]',
  'cursor-pointer select-none no-underline',
  'disabled:opacity-50 disabled:pointer-events-none',
].join(' ');

export function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
  const classes = `${baseClasses} ${variantClasses[variant]} ${className}`.trim();

  if ('href' in props && props.href !== undefined) {
    const { href, ...anchorProps } = props;
    return (
      <a href={href} className={classes} {...anchorProps}>
        {children}
      </a>
    );
  }

  return (
    <button type="button" className={classes} {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  );
}
