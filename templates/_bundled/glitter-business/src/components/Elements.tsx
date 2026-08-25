import React, { forwardRef } from 'react';

export const Div = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, className = '', ...props }, ref) => <div ref={ref} className={className} {...props}>{children}</div>,
);
Div.displayName = 'Div';

export const A = forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement>>(
  ({ children, className = '', ...props }, ref) => <a ref={ref} className={className} {...props}>{children}</a>,
);
A.displayName = 'A';

export const Button = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ children, className = '', ...props }, ref) => <button ref={ref} className={className} {...props}>{children}</button>,
);
Button.displayName = 'Button';

export const H1 = (props: React.HTMLAttributes<HTMLHeadingElement>) => <h1 {...props} />;
export const H2 = (props: React.HTMLAttributes<HTMLHeadingElement>) => <h2 {...props} />;
export const P = (props: React.HTMLAttributes<HTMLParagraphElement>) => <p {...props} />;
export const Span = (props: React.HTMLAttributes<HTMLSpanElement>) => <span {...props} />;
export const Header = (props: React.HTMLAttributes<HTMLElement>) => <header {...props} />;
export const Nav = (props: React.HTMLAttributes<HTMLElement>) => <nav {...props} />;
export const Main = (props: React.HTMLAttributes<HTMLElement>) => <main {...props} />;
export const Footer = (props: React.HTMLAttributes<HTMLElement>) => <footer {...props} />;
