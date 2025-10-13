// app/(public)/auth/register/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import { Target, Eye, EyeOff} from 'lucide-react';
import Google from "@/public/assets/Google.png" ;
import Github from "@/public/assets/Github.jpg" ;
import Image from "next/image";
import LoadingSpinner from '@/components/ui/loading-spinner';
import API from '@/lib/utils/axiosConfig';
import PrimaryRegistration from '@/components/dashboard/PrimaryRegistration';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:8000';

export default function RegisterPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    userName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'MEMBER'
  });

  const [ssoFlow, setSsoFlow] = useState(false);
  const [ssoEmail, setSsoEmail] = useState<string | null>(null);
  const [ssoToken, setSsoToken] = useState<string | null>(null);
  const [showSsoModal, setShowSsoModal] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Check SSO callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const email = params.get('email');
    const token = params.get('sso_token');
    const sso = params.get('sso');

    if (email || token || sso === '1') {
      setSsoFlow(true);
      if (email) setSsoEmail(email);
      if (token) setSsoToken(token);

      if (email && token) setShowSsoModal(true);
    }
  }, []);

  const handleStartSso = (provider: 'google' | 'github') => {
    const url = `${API_BASE}/auth/oauth2/authorization/${provider}`;
    window.location.href = url;
  };

  const handleTraditionalRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (!formData.userName || formData.userName.trim().length < 3) {
      toast.error('Username must be at least 3 characters');
      return;
    }
    if (!formData.email) {
      toast.error('Email is required');
      return;
    }

    setIsLoading(true);
    try {
      const resp = await API.post('/auth/register', formData);
      if (resp.status === 200 || resp.status === 201) {
        const token = resp.data.token;
        if (token) localStorage.setItem('jwt', token);
        toast.success('Account created successfully!');
        router.push(resp.data.role === 'MANAGER' ? '/dashboard/manager' : '/dashboard/team-member');
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-purple-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 12 }} 
        animate={{ opacity: 1, y: 0 }} 
        transition={{ duration: 0.6 }} 
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-2">
            <Target className="w-10 h-10 text-blue-600" />
            <span className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">TaskHive</span>
          </Link>
        </div>

        <Card className="glass-effect border-white/20 shadow-lg">
          <CardHeader className="text-center space-y-1">
            <h1 className="text-2xl font-bold text-gray-900">Create Your Account</h1>
            <p className="text-gray-600">{ssoFlow ? 'Complete your registration' : 'Sign up for TaskHive'}</p>
          </CardHeader>

          <CardContent>
            {/* Form */}
            <form onSubmit={handleTraditionalRegister} className="space-y-4">
              <div className="space-y-2">
                <Label>Username</Label>
                <Input 
                  placeholder="Pick a username" 
                  value={formData.userName}
                  onChange={(e) => setFormData(prev => ({ ...prev, userName: e.target.value }))}
                  required 
                />
              </div>
              
              <div className="space-y-2">
                <Label>Email</Label>
                <Input 
                  type="email" 
                  placeholder="Enter your email" 
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  required 
                />
              </div>
              
              <div className="space-y-2 relative">
                <Label>Password</Label>
                <Input 
                  type={showPassword ? 'text' : 'password'} 
                  placeholder="Enter password" 
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  required 
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              
              <div className="space-y-2 relative">
                <Label>Confirm Password</Label>
                <Input 
                  type={showConfirm ? 'text' : 'password'} 
                  placeholder="Confirm password" 
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  required 
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              {/* Role selection */}
              <div className="space-y-3">
                <Label className="text-gray-800 font-semibold">Select Your Role</Label>
                <div className="space-y-3">
                  {[
                    { value: "MEMBER", label: "Team Member", description: "Collaborate as part of a project team" },
                    { value: "MANAGER", label: "Manager", description: "Oversee and manage project activities" },
                  ].map((role) => (
                    <label
                      key={role.value}
                      className={`flex items-start p-4 rounded-lg border cursor-pointer transition-all
          ${formData.role === role.value
                          ? "border-blue-600 bg-blue-50 shadow-sm"
                          : "border-gray-200 hover:border-gray-300"
                        }`}
                    >
                      <input
                        type="radio"
                        name="role"
                        value={role.value}
                        checked={formData.role === role.value}
                        onChange={() => setFormData(prev => ({ ...prev, role: role.value }))}
                        className="mt-1 mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <div>
                        <span className="block font-medium text-gray-900">{role.label}</span>
                        <span className="text-sm text-gray-500">{role.description}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-purple-600" disabled={isLoading}>
                {isLoading ? <LoadingSpinner message="Creating account..." /> : 'Create Account'}
              </Button>
            </form>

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

            <div className="text-center mt-4">
              <Link href="/auth/login" className="text-blue-600 hover:underline">
                Already have an account? Sign in
              </Link>
            </div>
          </CardContent>

          <CardFooter className="justify-center">
            <p className="text-gray-600">Secure registration • SSO integrates with your account</p>
          </CardFooter>
        </Card>
      </motion.div>

      {showSsoModal && ssoEmail && ssoToken && (
        <PrimaryRegistration email={ssoEmail} ssoToken={ssoToken} />
      )}
    </div>
  );
}
