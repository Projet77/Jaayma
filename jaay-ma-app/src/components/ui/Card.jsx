import React from 'react';

const Card = ({ children, className = '', hover = true, ...props }) => {
    return (
        <div
            className={`
        bg-white rounded-2xl border border-neutral-100 p-6 shadow-sm
        ${hover ? 'hover:shadow-xl hover:shadow-black/5 hover:-translate-y-0.5 transition-all duration-300' : ''}
        ${className}
      `}
            {...props}
        >
            {children}
        </div>
    );
};

export default Card;
