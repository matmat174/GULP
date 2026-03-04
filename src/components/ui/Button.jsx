import React from 'react';

const Button = ({ children, onClick, variant = "primary", className = "", disabled = false }) => {
  const variants = {
    primary: "bg-[#CEFF00] text-black font-bold hover:bg-[#b8e600]",
    secondary: "bg-zinc-800 text-white hover:bg-zinc-700",
    danger: "bg-red-600 text-white hover:bg-red-700",
    outline: "border border-[#CEFF00] text-[#CEFF00] hover:bg-[#CEFF00] hover:text-black"
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-6 py-3 rounded-xl transition-all active:scale-95 disabled:opacity-50 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

export default Button;
