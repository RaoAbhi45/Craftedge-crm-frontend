import { createContext, useState, useEffect } from "react";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // useEffect: Check if user exists in localStorage on app load
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setIsAuthenticated(true);
      } catch (error) {
        console.error("Error parsing stored user:", error);
        localStorage.removeItem("user");
      }
    }
    setLoading(false);
  }, []);

  // Demo credentials database
  const demoUsers = {
    bde: [
      { email: "bde@craftedge.com",  password: "bde123",      name: "Rahul Sharma",  id: 1 },
      { email: "bde1@craftedge.com", password: "bde@123",     name: "Priya Singh",   id: 3 },
      { email: "bde2@craftedge.com", password: "password123", name: "Amit Verma",    id: 4 },
    ],
    manager: [
      { email: "manager@craftedge.com",  password: "manager123",  name: "Mohit Gupta",   id: 2 },
      { email: "manager1@craftedge.com", password: "manager@123", name: "Neha Kapoor",   id: 5 },
      { email: "manager2@craftedge.com", password: "password123", name: "Arjun Mehta",   id: 6 },
    ],
  };

  // Login function
  const login = async (email, password) => {
    setLoading(true);
    setError("");

    try {
      // Validate inputs
      if (!email || !password) {
        throw new Error("Email and password required");
      }

      // Check BDE credentials
      const bdeUser = demoUsers.bde.find(
        (user) => user.email === email && user.password === password
      );

      if (bdeUser) {
        const userData = {
          id:    bdeUser.id,
          email: bdeUser.email,
          name:  bdeUser.name,
          role:  "bde",
        };

        setUser(userData);
        setIsAuthenticated(true);
        localStorage.setItem("user", JSON.stringify(userData));
        setLoading(false);

        return { success: true };
      }

      // Check Manager credentials
      const managerUser = demoUsers.manager.find(
        (user) => user.email === email && user.password === password
      );

      if (managerUser) {
        const userData = {
          id:    managerUser.id,
          email: managerUser.email,
          name:  managerUser.name,
          role:  "manager",
        };

        setUser(userData);
        setIsAuthenticated(true);
        localStorage.setItem("user", JSON.stringify(userData));
        setLoading(false);

        return { success: true };
      }

      // Invalid credentials
      throw new Error("Invalid email or password");
    } catch (err) {
      setError(err.message);
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  // Logout function
  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    setError("");
    localStorage.removeItem("user");
  };

  // Update user
  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem("user", JSON.stringify(newUser));
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    error,
    login,
    logout,
    updateUser,
    setUser,
    // Demo credentials (for reference only)
    demoUsers,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};