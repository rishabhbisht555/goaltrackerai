import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../services/api';
import { ChunkyButton } from '../components/ChunkyButton';
import { ChunkyCard } from '../components/ChunkyCard';
import { LogIn } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authApi.login({ email, password });
      localStorage.setItem('token', res.data.data.accessToken);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="flex justify-center items-center" style={{ minHeight: '100vh', padding: '2rem' }}>
      <ChunkyCard style={{ maxWidth: '400px', width: '100%' }}>
        <div className="text-center mb-4">
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome Back</h2>
          <p>Ready to crush your goals?</p>
        </div>
        
        {error && <div style={{ color: 'var(--color-accent)', marginBottom: '1rem', fontWeight: 'bold' }}>{error}</div>}
        
        <form onSubmit={handleLogin} className="flex flex-col">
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
            <LogIn size={20} />
            Login
          </ChunkyButton>
        </form>
        <p className="text-center mt-4">
          Don't have an account? <Link to="/register" style={{ color: 'var(--color-text)', fontWeight: 'bold' }}>Sign up</Link>
        </p>
      </ChunkyCard>
    </div>
  );
};
