import { createContext, useContext, useState, useCallback } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const saved = localStorage.getItem('cleanroom_auth');
    return saved ? JSON.parse(saved).isAuthenticated : false;
  });
  const [role, setRole] = useState(() => {
    const saved = localStorage.getItem('cleanroom_auth');
    return saved ? JSON.parse(saved).role : "Viewer";
  });
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [loginError, setLoginError] = useState("");

  const login = async (username, password, addToast) => {
    setIsAuthenticating(true);
    setLoginError("");
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    if ((username === "admin" && password === "password123") || 
        (username === "viewer" && password === "user123")) {
      const userRole = username === "admin" ? "Admin" : "Viewer";
      setIsAuthenticated(true);
      setRole(userRole);
      localStorage.setItem('cleanroom_auth', JSON.stringify({ isAuthenticated: true, role: userRole }));
      if (addToast) addToast(`Authenticated as ${userRole}`, "success");
    } else {
      setLoginError("Invalid terminal credentials.");
      if (addToast) addToast("Authentication failed", "critical");
    }
    setIsAuthenticating(false);
  };

  const logout = (addToast) => {
    setIsAuthenticated(false);
    setRole("Viewer");
    if (addToast) {
      addToast("Session terminated. Connection closed.", "warning");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        role,
        isAuthenticating,
        loginError,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
