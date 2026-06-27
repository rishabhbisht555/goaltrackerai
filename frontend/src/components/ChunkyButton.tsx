import React from 'react';
import { Link } from 'react-router-dom';

interface ChunkyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'white';
  href?: string;
  children: React.ReactNode;
}

export const ChunkyButton: React.FC<ChunkyButtonProps> = ({ variant = 'primary', href, children, className = '', ...props }) => {
  const baseClass = `chunky-button ${variant === 'white' ? 'white' : ''} ${className}`;

  if (href) {
    return (
      <Link to={href} className={baseClass}>
        {children}
      </Link>
    );
  }

  return (
    <button className={baseClass} {...props}>
      {children}
    </button>
  );
};
