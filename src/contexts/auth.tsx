"use client";
import React, {
  useState,
  ReactNode,
  useContext,
  createContext,
} from "react";
import { AuthContextInterface } from "../interfaces/AuthContextInterface";

const AuthContext = createContext<AuthContextInterface>(
  {} as AuthContextInterface
);

function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
    <AuthContext.Provider
      value={{
        isLoading,
        isAuthenticated,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

const useAuth = () => useContext(AuthContext);

export { AuthProvider, useAuth };
