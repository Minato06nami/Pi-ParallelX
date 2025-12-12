import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  ...props 
}) => {
  const baseStyles = "font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-pi2-dark";
  
  const variants = {
    primary: "bg-pi2-primary hover:bg-blue-600 text-white focus:ring-pi2-primary",
    secondary: "bg-pi2-surface hover:bg-gray-700 text-gray-200 border border-gray-600 focus:ring-gray-500",
    accent: "bg-pi2-accent hover:bg-violet-600 text-white focus:ring-pi2-accent",
    danger: "bg-pi2-error hover:bg-red-600 text-white focus:ring-pi2-error"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className} disabled:opacity-50 disabled:cursor-not-allowed`}
      {...props}
    >
      {children}
    </button>
  );
};
