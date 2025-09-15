'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { X, Users, UserMinus } from 'lucide-react';
import API from '@/lib/utils/axiosConfig';
import { toast } from 'sonner';

interface MemberListModalProps {
  projectId: number;
  role: string;
  managerEmail: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function MemberListModal({ projectId, role , managerEmail, isOpen, onClose }: MemberListModalProps) {
  const [members, setMembers] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const fetchMembers = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem('jwt');
          const res = await API.post(
              '/project/get-all-members-of-project',
              { id: projectId },
              {
                  headers: { Authorization: `Bearer ${token}` },
              }
          );
        setMembers(res.data || []);
      } catch (err) {
        console.error('Failed to fetch members', err);
        toast.error('Could not load members');
      } finally {
        setIsLoading(false);
      }
    };
    fetchMembers();
  }, [isOpen, projectId]);

  const handleRemoveMember = async (memberEmail: string) => {
    try {
      const token = localStorage.getItem('jwt');
      await API.delete('/project/remove-member', {
        data: { managerEmail, memberEmail, projectId },
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Member removed successfully');
      setMembers(prev => prev.filter(m => m !== memberEmail));
    } catch (err) {
      console.error('Remove failed', err);
      toast.error('Failed to remove member');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center bg-black/40 z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md relative"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.9 }}
          >
            <button
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              onClick={onClose}
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-semibold">Project Members</h2>
            </div>

            {isLoading ? (
              <p className="text-gray-500 text-sm">Loading members...</p>
            ) : members.length > 0 ? (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {members.map((member) => (
                  <div
                    key={member}
                    className="flex items-center justify-between bg-gray-100 rounded-lg px-3 py-2 shadow-sm hover:bg-gray-150 transition"
                  >
                    <span className="text-sm font-medium text-gray-700">{member}</span>
                    {role === "MANAGER" && (
                      <button
                        onClick={() => handleRemoveMember(member)}
                        className="p-1 rounded-full bg-gray-200 text-black hover:bg-gray-300 transition"
                        title="Remove member"
                      >
                        <UserMinus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-gray-500 italic text-sm bg-gray-50 rounded-lg px-4 py-2 shadow-sm">
                No members added yet
              </div>
            )}

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
