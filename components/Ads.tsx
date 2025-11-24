import React from 'react';

interface Props {
  className?: string;
  label?: string;
}

export const AdSlot: React.FC<Props> = ({ className = "", label = "Ad Space" }) => {
  return (
    <div className={`w-full bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center p-4 text-gray-400 text-sm font-medium ${className}`}>
      {label}
    </div>
  );
};
