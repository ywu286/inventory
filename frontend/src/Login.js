import { useState } from 'react';
import { login } from './api';
import './Login.css';

export default function Login({ setAuth }) {
  const [username, setU] = useState('');
  const [password, setP] = useState('');

  const handle = async () => {
    const res = await login({ username, password });
    setAuth(res);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1>Inventory System</h1>
        <div className="login-form">
          <input 
            placeholder="username" 
            value={username}
            onChange={e=>setU(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handle()}
          />
          <input 
            placeholder="password" 
            type="password" 
            value={password}
            onChange={e=>setP(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handle()}
          />
          <button onClick={handle}>Login</button>
        </div>
      </div>
    </div>
  );
}