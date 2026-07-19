'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import API from '@/lib/utils/axiosConfig';
import { toast } from 'sonner';
import LoadingSpinner from '@/components/ui/loading-spinner';

interface ResetPasswordDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function ResetPasswordDialog({
  open,
  onClose,
}: ResetPasswordDialogProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const sendResetLink = async () => {
    setLoading(true);
    try {
      await API.post('/auth/password-reset/request', { email });
      toast.success('Password reset link sent to your email');
      onClose();
      setEmail('');
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || 'Failed to send reset link'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white border shadow-lg">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <DialogHeader>
            <DialogTitle className="text-center text-gray-900">
              Reset Password
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-gray-700">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <Button
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
              onClick={sendResetLink}
              disabled={loading || !email}
            >
              {loading ? (
                <LoadingSpinner message="Send link..." />
              ) : (
                'Reset'
              )}
            </Button>
          </div>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
}
