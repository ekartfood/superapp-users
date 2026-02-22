import React from 'react';
import { motion } from 'motion/react';
import * as Icons from 'lucide-react';
import { ServiceType } from '../types';

interface ServiceIconProps {
  id: ServiceType;
  name: string;
  iconName: keyof typeof Icons;
  color: string;
  onClick: (id: ServiceType) => void;
}

export const ServiceIcon: React.FC<ServiceIconProps> = ({ id, name, iconName, color, onClick }) => {
  const Icon = Icons[iconName] as React.ElementType;

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => onClick(id)}
      className="flex flex-col items-center gap-2 group"
    >
      <div 
        className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 group-hover:shadow-lg"
        style={{ backgroundColor: color }}
      >
        <Icon className="w-7 h-7 text-white" />
      </div>
      <span className="text-xs font-medium text-slate-600 group-hover:text-slate-900">
        {name}
      </span>
    </motion.button>
  );
};
