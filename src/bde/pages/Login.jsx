import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Login = () => {
  const navigate = useNavigate();
  const { login, loading, error } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [validationErrors, setValidationErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 4) {
      errors.password = 'Password must be at least 4 characters';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Clear validation error for this field when user starts typing
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const result = await login(formData.email, formData.password);

    if (result.success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      {/* Hero Section */}
      <div className="hidden w-full lg:flex md:w-[55%] flex-col justify-between text-white p-12 md:p-16" style={{ backgroundColor: 'var(--color-secondary)' }}>
        <div className="flex flex-col items-center justify-center flex-1 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="text-5xl rounded-lg flex items-center justify-center" style={{ width: '70px', height: '70px' }}>📦</div>
            <h1 className="text-3xl font-bold tracking-tight">CraftEdge World</h1>
          </div>
          <span className="inline-block px-4 py-1 rounded-full text-xs font-semibold tracking-wider mb-4" style={{ backgroundColor: 'rgba(255, 255, 255, 0.2)', color: 'white' }}>CRM</span>
          <p className="text-lg md:text-xl leading-relaxed max-w-sm font-light opacity-95">
            Centralized Lead Management Across All Verticals
          </p>
        </div>
        <div className="text-center pt-8" style={{ borderTopColor: 'rgba(255, 255, 255, 0.1)', borderTopWidth: '1px' }}>
          <p className="text-xs tracking-widest" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>CEA · CEC · CES · CEPIS</p>
        </div>
      </div>

      {/* Form Section */}
      <div className="w-full lg:w-[45%] flex items-center justify-center p-6 md:p-8" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="w-full max-w-md">
          <h2 className="text-4xl md:text-2xl font-bold mb-3" style={{ color: '#1a1a1a' }}>Welcome Back</h2>
          <p className="mb-5" style={{ color: '#999999', fontSize: '1rem', fontWeight: '400' }}>Sign in to CraftEdge World CRM</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-3" style={{ color: '#1a1a1a' }}>
                Email Address
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-base pointer-events-none">✉️</span>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@craftedge.com"
                  style={{
                    backgroundColor: validationErrors.email ? '#fef2f2' : '#f5f5f5',
                    borderColor: validationErrors.email ? '#ef4444' : '#e5e5e5',
                    color: '#111',
                    fontSize: '0.95rem',
                  }}
                  className={`w-full pl-12 pr-4 py-3 border border-solid rounded-lg transition-all focus:outline-none ${
                    validationErrors.email ? 'focus:ring-2 focus:ring-red-200' : 'focus:border-gray-300'
                  }`}
                  onFocus={(e) => {
                    e.target.style.backgroundColor = '#ffffff';
                  }}
                  onBlur={(e) => {
                    e.target.style.backgroundColor = validationErrors.email ? '#fef2f2' : '#f5f5f5';
                  }}
                />
              </div>
              {validationErrors.email && (
                <p className="text-xs mt-2" style={{ color: '#ef4444' }}>
                  ⚠️ {validationErrors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium mb-3" style={{ color: '#1a1a1a' }}>
                Password
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-base pointer-events-none">🔒</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  style={{
                    backgroundColor: validationErrors.password ? '#fef2f2' : '#f5f5f5',
                    borderColor: validationErrors.password ? '#ef4444' : '#e5e5e5',
                    color: '#111',
                    fontSize: '0.95rem',
                  }}
                  className={`w-full pl-12 pr-12 py-3 border border-solid rounded-lg transition-all focus:outline-none ${
                    validationErrors.password ? 'focus:ring-2 focus:ring-red-200' : 'focus:border-gray-300'
                  }`}
                  onFocus={(e) => {
                    e.target.style.backgroundColor = '#ffffff';
                  }}
                  onBlur={(e) => {
                    e.target.style.backgroundColor = validationErrors.password ? '#fef2f2' : '#f5f5f5';
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-lg hover:opacity-70 transition-opacity"
                  style={{ color: '#999999' }}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              {validationErrors.password && (
                <p className="text-xs mt-2" style={{ color: '#ef4444' }}>
                  ⚠️ {validationErrors.password}
                </p>
              )}
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-sm mt-6">
              <label className="flex items-center cursor-pointer" style={{ color: '#666666' }}>
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 cursor-pointer"
                  style={{ accentColor: '#3b82f6' }}
                />
                <span className="ml-2">Remember me</span>
              </label>
              <a href="#" className="font-medium transition-colors" style={{ color: '#3b82f6' }}>
                Forgot Password?
              </a>
            </div>

            {/* Server Error Message */}
            {error && (
              <div className="rounded px-4 py-3 text-sm mt-6" style={{ backgroundColor: '#fef2f2', borderLeft: '4px solid #ef4444', color: '#ef4444' }}>
                <p>{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 text-white font-semibold rounded-lg transition-all duration-200 mt-5"
              style={{
                backgroundColor: '#3b82f6',
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer',
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.target.style.backgroundColor = '#2563eb';
                }
              }}
              onMouseLeave={(e) => {
                if (!loading) {
                  e.target.style.backgroundColor = '#3b82f6';
                }
              }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Help Text */}
          <div className="mt-8 pt-6 text-center" style={{ borderTopColor: '#e5e5e5', borderTopWidth: '1px' }}>
            <p className="text-sm" style={{ color: '#999999' }}>
              Having trouble signing in?{' '}
              <a href="#" className="font-medium transition-colors" style={{ color: '#3b82f6' }}>
                Contact your administrator
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
