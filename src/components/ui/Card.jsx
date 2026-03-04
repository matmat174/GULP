import React from 'react';

const Card = ({ children, className = "" }) => (
  <div className={`bg-zinc-900 border border-zinc-800 rounded-2xl p-4 ${className}`}>
    {children}
  </div>
);

export default Card;
