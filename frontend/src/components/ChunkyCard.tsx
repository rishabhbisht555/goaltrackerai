import React from 'react';
import type { HTMLMotionProps } from 'framer-motion';
import { motion } from 'framer-motion';

interface ChunkyCardProps extends HTMLMotionProps<"div"> {
  variant?: 'white' | 'yellow';
  children: React.ReactNode;
}

export const ChunkyCard: React.FC<ChunkyCardProps> = ({ variant = 'white', children, className = '', ...props }) => {
  const baseClass = `chunky-card ${variant === 'yellow' ? 'yellow' : ''} ${className}`;

  return (
    <motion.div 
      className={baseClass} 
      whileHover={{ y: -4, boxShadow: '10px 10px 0px #1A1A1A' }}
      transition={{ type: 'spring', stiffness: 300 }}
      {...props as any}
    >
      {children}
    </motion.div>
  );
};
