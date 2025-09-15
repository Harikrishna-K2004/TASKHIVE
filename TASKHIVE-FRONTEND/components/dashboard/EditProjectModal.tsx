'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import API from '@/lib/utils/axiosConfig';
import { toast } from 'sonner';

type Props = {
  isOpen: boolean;
  onClose: () => void;
  project: any | null;
  onUpdated: (p: any) => void;
};

export default function EditProjectModal({ isOpen, onClose, project, onUpdated }: Props) {
  const [form, setForm] = useState({ projectName: '', description: '', endDate: '', status: 'PENDING' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (project) {
      setForm({
        projectName: project.projectName || '',
        description: project.description || '',
        endDate: project.endDate ? (String(project.endDate).split('T')[0] || project.endDate) : '',
        status: project.status || 'PENDING',
      });
    } else {
      setForm({ projectName: '', description: '', endDate: '', status: 'PENDING' });
    }
  }, [project, isOpen]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!project) return;
    if (!form.projectName.trim() || !form.description.trim()) {
      toast.error('Please fill required fields');
      return;
    }
    try {
      setSubmitting(true);
      const token = localStorage.getItem('jwt');
      const payload = {
        id: project.id,
        projectName: form.projectName.trim(),
        description: form.description.trim(),
        endDate: form.endDate || null,
        status: form.status,
      };
      const res = await API.put('/project/edit-project', payload, { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 200 || res.status === 201) {
        const updated = res.data;
        onUpdated(updated);
        onClose();
      } else {
        toast.error('Update failed');
      }
    } catch (err) {
      console.error('Project update failed', err);
      toast.error('Failed to update project');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="p-0 max-w-2xl w-full">
        <AnimatePresence mode="wait">
          {isOpen && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.15 }} className="bg-white rounded-2xl shadow-xl border border-black/10 overflow-hidden">
              <div className="px-6 py-4 border-b border-black/5">
                <DialogHeader className="p-0">
                  <DialogTitle className="text-lg font-semibold text-black">Edit Project</DialogTitle>
                </DialogHeader>
              </div>

              <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
                <div>
                  <Label htmlFor="name" className="text-sm font-medium">Project Name</Label>
                  <Input id="name" className="mt-2" value={form.projectName} onChange={(e) => setForm(prev => ({ ...prev, projectName: e.target.value }))} required />
                </div>

                <div>
                  <Label htmlFor="desc" className="text-sm font-medium">Description</Label>
                  <Textarea id="desc" className="mt-2" rows={4} value={form.description} onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))} required />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="endDate" className="text-sm font-medium">End Date</Label>
                    <Input id="endDate" type="date" className="mt-2" value={form.endDate} onChange={(e) => setForm(prev => ({ ...prev, endDate: e.target.value }))} />
                  </div>

                  <div>
                    <Label htmlFor="status" className="text-sm font-medium">Status</Label>
                    <select id="status" value={form.status} onChange={(e) => setForm(prev => ({ ...prev, status: e.target.value }))} className="mt-2 w-full rounded border px-2 py-1">
                      <option value="PENDING">PENDING</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="COMPLETED">COMPLETED</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => { onClose(); }} disabled={submitting}>Cancel</Button>
                  <Button type="submit" disabled={submitting} className="bg-black text-white px-4 py-2">
                    {submitting ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
