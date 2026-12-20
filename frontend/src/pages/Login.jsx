import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../utils/api';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const result = await loginUser(email, password);

    if (result.error) {
      setError(result.error);
    } else {
      localStorage.setItem('token', result.access_token);
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <form onSubmit={handleSubmit} className="bg-slate-800 p-8 rounded-lg w-96">
        <h1 className="text-2xl font-bold text-white mb-6">Job Application Tracker</h1>
        {import.meta.env.PROD && <>
          <button type="button" className="w-full bg-teal-600 hover:bg-teal-700 text-white p-3 rounded font-semibold" onClick={async () => {
            try {
              const response = await fetch('/api/guest', {method:'POST'});
              const data = await response.json();
              if (!data.access_token) throw Error();
              localStorage.setItem('token', data.access_token);
              navigate('/dashboard');
            } catch { setError('Demo unavailable. Try again in a moment.'); }
          }}>Try demo with sample data</button>
          <p className="text-slate-300 my-4 text-sm">Temporary demo. Use fictional details only.</p>
        </>}

        {error && <p className="text-red-400 mb-4">{error}</p>}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 mb-4 rounded bg-slate-700 text-white placeholder-slate-400"
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 mb-4 rounded bg-slate-700 text-white placeholder-slate-400"
          required
        />

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded font-semibold"
        >
          Login
        </button>

        <p className="text-slate-400 mt-4 text-center">
          Don't have an account?{' '}
          <Link to="/register" className="text-blue-400 hover:underline">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}

export default Login;