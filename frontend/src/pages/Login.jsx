import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

/**
 * Login Page Component
 * Kullanıcı giriş sayfası
 */
const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(username, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Giriş başarısız');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-discord-darkest flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-discord-darker rounded-lg p-8 w-full max-w-md shadow-2xl"
      >
        <h1 className="text-3xl font-bold text-white mb-2 text-center">
          Hoş Geldiniz!
        </h1>
        <p className="text-discord-lightGray text-center mb-6">
          Hesabınıza giriş yapın
        </p>

        {error && (
          <div className="bg-discord-red/10 border border-discord-red text-discord-red px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-discord-lightGray text-sm font-semibold mb-2">
              KULLANICI ADI
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-discord-dark text-white px-4 py-3 rounded focus:outline-none focus:ring-2 focus:ring-discord-blue"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="block text-discord-lightGray text-sm font-semibold mb-2">
              ŞİFRE
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-discord-dark text-white px-4 py-3 rounded focus:outline-none focus:ring-2 focus:ring-discord-blue"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-discord-blue hover:bg-discord-blueHover text-white font-semibold py-3 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Giriş yapılıyor...' : 'Giriş Yap'}
          </button>
        </form>

        <p className="text-discord-lightGray text-sm mt-4">
          Hesabınız yok mu?{' '}
          <Link to="/register" className="text-discord-blue hover:underline">
            Kayıt Ol
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
