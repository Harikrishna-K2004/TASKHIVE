'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import API from '@/lib/utils/axiosConfig';

interface UpdateSkillProps {
  userEmail: string;
  onClose: () => void;
  onUpdate?: (skills: string[]) => void;
}

export default function UpdateSkill({ userEmail, onClose, onUpdate }: UpdateSkillProps) {
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        const token = localStorage.getItem('jwt');
        if (!token) {
          toast.error('No token found, please login again');
          return;
        }

        const res = await API.post(
          '/member/get-current-skills',
          { email: userEmail },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setSkills(res.data || []);
        console.log('User Skills:', res.data);
      } catch (err) {
        console.error('Failed to fetch skills', err);
        toast.error('Could not load skills');
      }
    };

    fetchSkills();
  }, [userEmail]);


  const addSkill = () => {
    if (!newSkill.trim()) return;
    if (skills.includes(newSkill.trim())) {
      toast.error('Skill already added!');
      return;
    }
    setSkills([...skills, newSkill.trim()]);
    setNewSkill('');
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter(s => s !== skill));
  };

  const handleSubmit = async () => {
    if (skills.length === 0) {
      toast.error('Add at least one skill!');
      return;
    }

    setIsLoading(true);
    try {
      const token = localStorage.getItem('jwt');
      if (!token) {
        toast.error('No token found, please login again');
        return;
      }

      const res = await API.post(
        '/member/update-skills',
        {
          memberEmail: userEmail,
          skills,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.status === 200) {
        toast.success('Skills updated successfully!');
        onUpdate?.(skills);
        onClose();
      }
    } catch (err: any) {
      console.error('Update failed:', err);
      toast.error(err.response?.data?.message || 'Failed to update skills');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <motion.div
      className="fixed inset-0 flex items-center justify-center bg-black/40 z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="bg-white rounded-lg shadow-lg p-6 w-full max-w-sm"
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.8 }}
      >
        <h2 className="text-lg font-semibold mb-4">Update your skills</h2>

        <div className="flex items-center space-x-2">
          <Input
            value={newSkill}
            onChange={e => setNewSkill(e.target.value)}
            placeholder="Enter a skill"
          />
          <Button type="button" onClick={addSkill}>
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {skills.map(skill => (
            <span
              key={skill}
              className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full flex items-center gap-1"
            >
              {skill}
              <X className="w-3 h-3 cursor-pointer" onClick={() => removeSkill(skill)} />
            </span>
          ))}
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? 'Saving...' : 'Update'}
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
