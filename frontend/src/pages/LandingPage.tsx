import React from 'react';
import { motion } from 'framer-motion';
import { Target, Zap, LayoutDashboard } from 'lucide-react';
import { ChunkyButton } from '../components/ChunkyButton';
import { ChunkyCard } from '../components/ChunkyCard';

export const LandingPage: React.FC = () => {
  return (
    <div className="chunky-container">
      {/* Header */}
      <header className="flex justify-between items-center mb-4 pb-4 border-b-4 border-black" style={{ borderBottom: '4px solid var(--color-border)' }}>
        <h1 style={{ fontSize: '2rem' }}>GoalOS</h1>
        <div className="flex gap-4">
          <ChunkyButton variant="white" href="/login">Login</ChunkyButton>
          <ChunkyButton href="/register">Get Started</ChunkyButton>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex flex-col items-center text-center py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, type: 'spring', bounce: 0.4 }}
        >
          <h2 style={{ fontSize: '4rem', marginBottom: '1rem', lineHeight: '1.1' }}>
            Turn Your <motion.span 
              animate={{ color: ['#FFD600', '#FF5A5A', '#FFD600'] }}
              transition={{ repeat: Infinity, duration: 4 }}
              style={{ color: 'var(--color-primary)', textShadow: '4px 4px 0px var(--color-border)', display: 'inline-block' }}
            >Dreams</motion.span><br/> Into Daily Missions
          </h2>
          <p style={{ fontSize: '1.25rem', marginBottom: '2rem', maxWidth: '600px', margin: '0 auto 2rem auto' }}>
            The AI-powered operating system for your goals. Break down huge ambitions into bite-sized, actionable daily tasks.
          </p>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <ChunkyButton href="/register" style={{ fontSize: '1.5rem', padding: '1rem 2rem' }}>
              Generate Your First Roadmap
              <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
                <Zap size={24} />
              </motion.div>
            </ChunkyButton>
          </motion.div>
        </motion.div>

        {/* Features Grid */}
        <div className="flex gap-4 mt-4" style={{ marginTop: '4rem', width: '100%', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          <ChunkyCard variant="white" initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2, type: 'spring' }}>
            <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}>
              <Target size={48} style={{ marginBottom: '1rem', color: 'var(--color-accent)' }} />
            </motion.div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>AI Breakdown</h3>
            <p>Give us your big goal and the hours you can commit. Our AI creates a step-by-step roadmap tailored to you.</p>
          </ChunkyCard>
          
          <ChunkyCard variant="yellow" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, type: 'spring' }}>
            <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut', delay: 0.5 }}>
              <LayoutDashboard size={48} style={{ marginBottom: '1rem' }} />
            </motion.div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Dynamic Shift Engine</h3>
            <p>We automatically group your tasks into daily shifts, perfectly fitting your schedule.</p>
          </ChunkyCard>

          <ChunkyCard variant="white" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6, type: 'spring' }}>
            <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut', delay: 1 }}>
              <Zap size={48} style={{ marginBottom: '1rem', color: 'var(--color-primary)' }} />
            </motion.div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Stay Focused</h3>
            <p>Our chunky, distraction-free interface ensures you spend less time planning and more time executing.</p>
          </ChunkyCard>
        </div>
      </main>
    </div>
  );
};
