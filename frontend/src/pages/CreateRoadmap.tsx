import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { roadmapsApi } from '../services/api';
import { ChunkyButton } from '../components/ChunkyButton';
import { ChunkyCard } from '../components/ChunkyCard';
import { Sparkles, CheckCircle2 } from 'lucide-react';

export const CreateRoadmap: React.FC = () => {
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDescription, setGoalDescription] = useState('');
  const [totalHours, setTotalHours] = useState(10);
  const [dailyLimitMinutes, setDailyLimitMinutes] = useState(60);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const loadingSteps = [
    "Understanding your goal...",
    "Creating learning roadmap...",
    "Breaking goal into micro tasks...",
    "Optimizing schedule...",
    "Preparing dashboard..."
  ];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setError('');

    // Simulate progress animation for the UI feel
    const interval = setInterval(() => {
      setLoadingStep(prev => (prev < loadingSteps.length - 1 ? prev + 1 : prev));
    }, 2000);

    try {
      await roadmapsApi.create({
        goalTitle,
        goalDescription,
        totalHours: Number(totalHours),
        dailyLimitMinutes: Number(dailyLimitMinutes)
      });
      clearInterval(interval);
      navigate('/dashboard'); // Navigate to dashboard after creation
    } catch (err: any) {
      clearInterval(interval);
      setIsGenerating(false);
      setError(err.response?.data?.message || 'Failed to generate roadmap. Please try again.');
    }
  };

  if (isGenerating) {
    return (
      <div className="flex justify-center items-center flex-col" style={{ minHeight: '100vh', padding: '2rem', backgroundColor: 'var(--color-primary)' }}>
        <ChunkyCard variant="white" style={{ maxWidth: '500px', width: '100%', padding: '3rem 2rem' }}>
          <div className="flex justify-center mb-6">
            <motion.div
              animate={{ rotate: 360, scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            >
              <Sparkles size={64} style={{ color: 'var(--color-primary)' }} />
            </motion.div>
          </div>
          <h2 className="text-center mb-8" style={{ fontSize: '2rem' }}>AI is working its magic...</h2>
          
          <div className="flex flex-col gap-4">
            <AnimatePresence>
              {loadingSteps.map((step, index) => (
                index <= loadingStep && (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-3"
                    style={{ fontSize: '1.25rem', fontWeight: 'bold' }}
                  >
                    <CheckCircle2 color="var(--color-accent)" fill="#fff" />
                    {step}
                  </motion.div>
                )
              ))}
            </AnimatePresence>
          </div>
        </ChunkyCard>
      </div>
    );
  }

  return (
    <div className="chunky-container">
      <header className="mb-8 flex justify-between items-center">
        <h1 style={{ fontSize: '2.5rem' }}>Create New Goal</h1>
        <ChunkyButton variant="white" href="/dashboard">Cancel</ChunkyButton>
      </header>

      <div className="flex justify-center">
        <ChunkyCard style={{ maxWidth: '600px', width: '100%' }}>
          {error && <div style={{ color: 'var(--color-accent)', marginBottom: '1rem', fontWeight: 'bold' }}>{error}</div>}
          
          <form onSubmit={handleGenerate} className="flex flex-col gap-4">
            <div>
              <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '0.5rem' }}>What is your goal?</label>
              <input 
                type="text" 
                placeholder="e.g. Crack Google Backend Interview" 
                className="chunky-input"
                style={{ marginBottom: 0 }}
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '0.5rem' }}>Description</label>
              <textarea 
                placeholder="I want to become a backend engineer in Google..." 
                className="chunky-input"
                style={{ marginBottom: 0, minHeight: '120px', resize: 'vertical' }}
                value={goalDescription}
                onChange={(e) => setGoalDescription(e.target.value)}
                required
              />
            </div>

            <div className="flex gap-4">
              <div className="w-full">
                <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '0.5rem' }}>Total Hours to Commit</label>
                <input 
                  type="number" 
                  min="1"
                  className="chunky-input"
                  style={{ marginBottom: 0 }}
                  value={totalHours}
                  onChange={(e) => setTotalHours(Number(e.target.value))}
                  required
                />
              </div>
              <div className="w-full">
                <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '0.5rem' }}>Daily Limit (Minutes)</label>
                <input 
                  type="number" 
                  min="10"
                  max="480"
                  className="chunky-input"
                  style={{ marginBottom: 0 }}
                  value={dailyLimitMinutes}
                  onChange={(e) => setDailyLimitMinutes(Number(e.target.value))}
                  required
                />
              </div>
            </div>

            <ChunkyButton type="submit" style={{ marginTop: '1.5rem', padding: '1rem', fontSize: '1.25rem' }}>
              <Sparkles size={24} />
              Generate Roadmap
            </ChunkyButton>
          </form>
        </ChunkyCard>
      </div>
    </div>
  );
};
