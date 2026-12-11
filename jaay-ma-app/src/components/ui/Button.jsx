import React from 'react';

const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    className = '',
    ...props
}) => {
    const baseStyles = 'inline-flex items-center justify-center gap-2 rounded-full font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-black/20 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]';

    const variants = {
        primary: 'bg-black text-white hover:bg-neutral-800 shadow-lg shadow-black/10',
        secondary: 'bg-neutral-900 text-white hover:bg-neutral-800',
        outline: 'border-2 border-neutral-200 text-neutral-900 hover:border-black hover:bg-neutral-50',
        ghost: 'text-neutral-600 hover:bg-neutral-100 hover:text-black',
        white: 'bg-white text-black hover:bg-neutral-50 shadow-md',
        accent: 'bg-primary-600 text-white hover:bg-primary-700 shadow-lg shadow-primary-500/25',
    };

    const sizes = {
        sm: 'px-4 py-2 text-xs',
        md: 'px-6 py-2.5 text-sm',
        lg: 'px-8 py-3.5 text-base',
    };

    return (
        <button
            className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;
