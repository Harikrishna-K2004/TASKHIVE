'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Target, Eye, EyeOff } from 'lucide-react';
import Google from "@/public/assets/Google.png" ;
import Github from "@/public/assets/Github.jpg" ;
import Image from "next/image";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from "@/lib/context/AuthContext";
import API from '@/lib/utils/axiosConfig';
import { toast } from 'sonner';
import LoadingSpinner from '@/components/ui/loading-spinner';
import ResetPasswordDialog from '@/components/ui/reset-password-dialog';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000';

export default function LoginPage() {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSsoLoading, setIsSsoLoading] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await API.post("/auth/login", formData);

      const { token, role } = response.data;
      localStorage.setItem("jwt", token);
      
      // Use your AuthContext's login method
      login(token);
      
      if (role === "MANAGER") {
        router.push("/dashboard/manager");
      } else {
        router.push("/dashboard/team-member");
      }
      toast.success("Login successful!");
    } catch (error: any) {
      console.error("Login failed:", error);
      toast.error(error?.response?.data?.message || "Login failed. Please check your credentials and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartSso = (provider: 'google' | 'github') => {
    setIsSsoLoading(true);
    
    // Store current form data in case user wants to return
    if (formData.email) {
      localStorage.setItem('login_email', formData.email);
    }
    
    const url = `${API_BASE}/auth/oauth2/authorization/${provider}`;
    console.log('Redirecting to SSO:', url);
    window.location.href = url;
  };

  // Pre-fill email from localStorage if available
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedEmail = localStorage.getItem('login_email');
      if (savedEmail) {
        setFormData(prev => ({ ...prev, email: savedEmail }));
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-purple-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Target className="w-6 h-6 text-white" />
            </div>
            <span className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              TaskHive
            </span>
          </Link>
        </div>

        <Card className="glass-effect border-white/20 shadow-xl">
          <CardHeader className="space-y-1 text-center">
            <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
            <p className="text-gray-600">Sign in to your TaskHive account</p>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  required
                  className="transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    required
                    className="pr-10 transition-all duration-200 focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
                disabled={isLoading}
              >
                {isLoading ? <LoadingSpinner message="Signing in..." /> : 'Sign In'}
              </Button>
            </form>

            {/* SSO Section */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                type="button"
                onClick={() => handleStartSso('google')}
                variant="outline"
                className="flex-1 flex items-center justify-center gap-2"
              >
                <Image
                  src={Google}
                  alt="Google"
                  width={20}
                  height={20}
                  className="rounded-sm"
                />
                Google
              </Button>

              <Button
                type="button"
                onClick={() => handleStartSso('github')}
                variant="outline"
                className="flex-1 flex items-center justify-center gap-2"
              >
                <Image
                  src={Github}
                  alt="GitHub"
                  width={20}
                  height={20}
                  className="rounded-sm"
                />
                GitHub
              </Button>
            </div>
          </CardContent>
          
          <CardFooter className="justify-center border-t pt-6">
            <p className="text-gray-600 text-center">
              Don't have an account?{' '}
              <Link 
                href="/auth/register" 
                className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
              >
                Sign up
              </Link>
            </p>
          </CardFooter>
          <p className="text-blue-600 hover:text-blue-700 font-small transition-colors text-center mt-[-20px] mb-4">
            <p
              className="text-blue-600 hover:text-blue-700 cursor-pointer text-center mt-[-20px] mb-4"
              onClick={() => setShowResetDialog(true)}
            >
              Forgot password?
            </p>
          </p>
        </Card>

        {/* Security Note */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            Secure authentication • Your data is protected
          </p>
        </div>
      </motion.div>
      <ResetPasswordDialog
        open={showResetDialog}
        onClose={() => setShowResetDialog(false)}
      />
    </div>
  );
}