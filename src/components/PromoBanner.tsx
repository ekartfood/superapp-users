import React from 'react';
import { motion } from 'motion/react';

interface PromoBannerProps {
  title: string;
  description: string;
  tag: string;
  image: string;
  color: string;
}

export const PromoBanner: React.FC<PromoBannerProps> = ({ title, description, tag, image, color }) => {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="relative w-full h-44 rounded-3xl overflow-hidden shadow-sm border border-slate-100 group cursor-pointer"
      style={{ backgroundColor: color }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent z-10" />
      
      <img 
        src={image} 
        alt={title}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        referrerPolicy="no-referrer"
      />
      
      <div className="relative z-20 p-6 h-full flex flex-col justify-between text-white">
        <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest w-fit">
          {tag}
        </span>
        
        <div>
          <h3 className="text-xl font-bold leading-tight mb-1">{title}</h3>
          <p className="text-xs text-white/80 line-clamp-2">{description}</p>
        </div>
      </div>
    </motion.div>
  );
};
