import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/UseAuth";

const Login = () => {
  const navigate = useNavigate();
  const { login, loading, error } = useAuth();

  const [formData, setFormData] = useState({ email: "", password: "", rememberMe: false });
  const [validationErrors, setValidationErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showDemoCredentials, setShowDemoCredentials] = useState(false);

  const demoCredentials = {
    bde: [
      { email: "bde@craftedge.com", password: "bde123" },
      { email: "bde1@craftedge.com", password: "bde@123" },
      { email: "bde2@craftedge.com", password: "password123" },
    ],
    manager: [
      { email: "manager@craftedge.com", password: "manager123" },
      { email: "manager1@craftedge.com", password: "manager@123" },
      { email: "manager2@craftedge.com", password: "password123" },
    ],
  };

  const validate = () => {
    const e = {};
    if (!formData.email.trim()) e.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) e.email = "Enter a valid email address";
    if (!formData.password) e.password = "Password is required";
    else if (formData.password.length < 4) e.password = "Password must be at least 4 characters";
    setValidationErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    if (validationErrors[name]) setValidationErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      // Get user from localStorage to check role
      const storedUser = JSON.parse(localStorage.getItem("user"));
      
      if (storedUser.role === "manager") {
        navigate("/manager");
      } else if (storedUser.role === "bde") {
        navigate("/bde");
      } else {
        navigate("/dashboard");
      }
    }
  };

  const fillDemoCredentials = (email, password) => {
    setFormData({ email, password, rememberMe: false });
    setValidationErrors({});
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Left Hero */}
      <div
        className="hidden lg:flex w-[55%] flex-col justify-between p-16 text-white"
        style={{ backgroundColor: "#6B4F3A" }}
      >
        <div />
        <div className="flex flex-col items-center text-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 bg-white bg-opacity-20 rounded-xl flex items-center justify-center text-3xl">
              📦
            </div>
            <h1 className="text-3xl font-bold tracking-tight">CraftEdge World</h1>
          </div>
          <span className="px-4 py-1 rounded-full text-xs font-semibold tracking-widest bg-white bg-opacity-20">
            CRM
          </span>
          <p className="text-lg font-light opacity-90 max-w-xs leading-relaxed">
            Centralized Lead Management Across All Verticals
          </p>
        </div>
        <div className="text-center border-t border-white border-opacity-20 pt-6">
          <p className="text-xs tracking-widest text-white text-opacity-60">CEA · CEC · CES · CEPP</p>
        </div>
      </div>

      {/* Right Form */}
      <div className="w-full lg:w-[45%] flex items-center justify-center p-8 bg-white overflow-y-auto">
        <div className="w-full max-w-md">
          <h2 className="text-3xl font-bold text-gray-900 mb-1">Welcome Back</h2>
          <p className="text-gray-400 mb-8 text-sm">Sign in to CraftEdge World CRM</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-2">Email Address</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none">✉️</span>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@craftedge.com"
                  className={`w-full pl-10 pr-4 py-3 rounded-lg border text-sm outline-none transition focus:ring-2 ${
                    validationErrors.email
                      ? "border-red-400 bg-red-50 focus:ring-red-200"
                      : "border-gray-200 bg-gray-50 focus:ring-blue-100 focus:border-blue-400"
                  }`}
                />
              </div>
              {validationErrors.email && (
                <p className="text-xs text-red-500 mt-1">⚠️ {validationErrors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-2">Password</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm pointer-events-none">🔒</span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className={`w-full pl-10 pr-10 py-3 rounded-lg border text-sm outline-none transition focus:ring-2 ${
                    validationErrors.password
                      ? "border-red-400 bg-red-50 focus:ring-red-200"
                      : "border-gray-200 bg-gray-50 focus:ring-blue-100 focus:border-blue-400"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                >
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
              {validationErrors.password && (
                <p className="text-xs text-red-500 mt-1">⚠️ {validationErrors.password}</p>
              )}
            </div>

            {/* Remember Me & Forgot */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-gray-500 cursor-pointer">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleChange}
                  className="w-4 h-4 accent-blue-500"
                />
                Remember me
              </label>
              <a href="#" className="text-blue-500 font-medium hover:text-blue-700 transition">
                Forgot Password?
              </a>
            </div>

            {/* Server Error from useAuth */}
            {error && (
              <div className="bg-red-50 border-l-4 border-red-400 px-4 py-3 rounded text-sm text-red-500">
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-lg text-white font-semibold text-sm transition-all duration-200 ${
                loading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-500 hover:bg-blue-600"
              }`}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          {/* Demo Credentials Toggle */}
          <button
            type="button"
            onClick={() => setShowDemoCredentials(!showDemoCredentials)}
            className="w-full mt-4 px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
          >
            {showDemoCredentials ? "Hide Demo Credentials" : "Show Demo Credentials"}
          </button>

          {/* Demo Credentials Section */}
          {showDemoCredentials && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="space-y-4">
                {/* BDE Credentials */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-800 mb-2">🟦 BDE Credentials</h3>
                  <div className="space-y-2">
                    {demoCredentials.bde.map((cred, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => fillDemoCredentials(cred.email, cred.password)}
                        className="w-full text-left p-2 bg-white rounded border border-blue-200 hover:border-blue-400 hover:bg-blue-50 transition text-xs"
                      >
                        <div className="font-medium text-gray-800">{cred.email}</div>
                        <div className="text-gray-600">Pass: {cred.password}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Manager Credentials */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-800 mb-2">🟩 Manager Credentials</h3>
                  <div className="space-y-2">
                    {demoCredentials.manager.map((cred, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => fillDemoCredentials(cred.email, cred.password)}
                        className="w-full text-left p-2 bg-white rounded border border-green-200 hover:border-green-400 hover:bg-green-50 transition text-xs"
                      >
                        <div className="font-medium text-gray-800">{cred.email}</div>
                        <div className="text-gray-600">Pass: {cred.password}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-100 text-center text-sm text-gray-400">
            Having trouble signing in?{" "}
            <a href="#" className="text-blue-500 font-medium hover:text-blue-700 transition">
              Contact your administrator
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;