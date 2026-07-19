// app/(public)/auth/sso-callback/PrimaryRegistration.tsx
'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import API from '@/lib/utils/axiosConfig';
import LoadingSpinner from '@/components/ui/loading-spinner';
import { useRouter } from 'next/navigation';

interface PrimaryProps {
  email: string;
  ssoToken: string;
}

export default function PrimaryRegistration({ email, ssoToken }: { email: string, ssoToken: string }) {
  const [userName, setUserName] = useState('');
  const [role, setRole] = useState<'MEMBER' | 'MANAGER'>('MEMBER');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName || userName.trim().length < 3) return toast.error('Username must be at least 3 characters');

    setIsLoading(true);
    try {
      const resp = await API.post('/auth/sso/register', { userName, role, email, ssoToken });
      if (resp.data.token) {
        localStorage.setItem('jwt', resp.data.token);
        toast.success('Registration complete!');
        router.push(resp.data.role === 'MANAGER' ? '/dashboard/manager' : '/dashboard/team-member');
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'SSO registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative z-10 p-6 bg-white rounded-2xl shadow-xl w-full max-w-md">
        <h3 className="text-lg font-semibold mb-2">Complete Your Registration</h3>
        <p className="text-sm text-gray-600 mb-4">Pick a username & role to continue...</p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label>Username</Label>
            <Input placeholder="Enter username" value={userName} onChange={e => setUserName(e.target.value)} required />
          </div>

          <div>
            <Label>Role</Label>
            <div className="flex gap-2 mt-1">
              <Button type="button" variant={role==='MEMBER'?'default':'outline'} onClick={() => setRole('MEMBER')}>Team Member</Button>
              <Button type="button" variant={role==='MANAGER'?'default':'outline'} onClick={() => setRole('MANAGER')}>Manager</Button>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-3">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? <LoadingSpinner message="Finishing..." /> : 'Finish Registration'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
