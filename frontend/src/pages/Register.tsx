import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../services/api';
import { ChunkyButton } from '../components/ChunkyButton';
import { ChunkyCard } from '../components/ChunkyCard';
import { Zap } from 'lucide-react';

export const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authApi.register({ name, email, password });
      localStorage.setItem('token', res.data.data.accessToken);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="flex justify-center items-center" style={{ minHeight: '100vh', padding: '2rem' }}>
      <ChunkyCard style={{ maxWidth: '400px', width: '100%' }}>
        <div className="text-center mb-4">
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Join GoalOS</h2>
          <p>Start executing your dreams today.</p>
        </div>
        
        {error && <div style={{ color: 'var(--color-accent)', marginBottom: '1rem', fontWeight: 'bold' }}>{error}</div>}
        
        <form onSubmit={handleRegister} className="flex flex-col">
          <input 
            type="text" 
            placeholder="Full Name" 
            className="chunky-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input 
            type="email" 
            placeholder="Email Address" 
            className="chunky-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input 
            type="password" 
            placeholder="Password" 
            className="chunky-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <ChunkyButton type="submit" style={{ width: '100%', marginTop: '1rem' }}>
            <Zap size={20} />
            Create Account
          </ChunkyButton>
        </form>
        <p className="text-center mt-4">
          Already have an account? <Link to="/login" style={{ color: 'var(--color-text)', fontWeight: 'bold' }}>Login</Link>
        </p>
      </ChunkyCard>
    </div>
  );
};
