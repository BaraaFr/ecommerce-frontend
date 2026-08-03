"use client";

import { useLogin } from "@/hooks/core/https/useAuthQuery";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

function Login() {
  const { mutate: login, isPending } = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [isReloading, setIsReloading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleLogin = () => {
    setAuthError(null);

    // Trim inputs
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    // Validate email
    if (!trimmedEmail) {
      setAuthError("Email is required");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setAuthError("Please enter a valid email address");
      return;
    }

    // Validate password
    if (!trimmedPassword) {
      setAuthError("Password is required");
      return;
    }
    if (trimmedPassword.length < 6) {
      setAuthError("Password must be at least 6 characters");
      return;
    }

    // Call login mutation if all validations pass
    login(
      { email: trimmedEmail, password: trimmedPassword },
      {
        onSuccess: (res) => {
          if (res.data.success) {
            setIsReloading(true);
            setTimeout(() => {
              router.push("/products");
            }, 100);
          }
        },
        onError: (err) => {
          setAuthError(err.response?.data?.message);
          setTimeout(() => setAuthError(null), 3000);
        },
      }
    );
  };

  if (isReloading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="mt-4 text-lg">We are setting everything up for you...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 bg-white rounded shadow-md">
        <h1 className="text-2xl font-bold text-center mb-6">Login</h1>
        {authError && (
          <Alert variant="destructive" className="mb-4">
            {authError}
          </Alert>
        )}
        <div className="mb-4">
          <label htmlFor="email" className="block text-sm font-medium mb-2">
            Email
          </label>
          <Input
            id="email"
            type="email"
            className={`${authError ? "border-destructive" : ""}`}
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="mb-4">
          <label htmlFor="password" className="block text-sm font-medium mb-2">
            Password
          </label>
          <Input
            id="password"
            className={`${authError ? "border-destructive" : ""}`}
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleLogin();
              }
            }}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="mt-2">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={() => setShowPassword(!showPassword)}
              />
              <span>Show Password</span>
            </label>
          </div>
        </div>
        <Button
          className="w-full"
          onClick={handleLogin}
          disabled={isPending || isReloading}
        >
          {isPending || isReloading ? "Logging in..." : "Login"}
        </Button>
      </div>
    </div>
  );
}

export default Login;
