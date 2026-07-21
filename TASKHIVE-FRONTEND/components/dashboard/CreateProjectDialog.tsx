'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';

interface CreateProjectDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (projectData: any) => Promise<any> | void;
}

export function CreateProjectDialog({ isOpen, onClose, onSubmit }: CreateProjectDialogProps) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [managerInfo, setManagerInfo] = useState<{ email: string; userName: string } | null>(null);

  useEffect(() => {
    const storedManagerInfo = localStorage.getItem('managerInfo');
    if (storedManagerInfo) {
      setManagerInfo(JSON.parse(storedManagerInfo));
    }
  }, []);

  const resetForm = () => {
    setFormData({ title: '', description: '', dueDate: '' });
    setIsSubmitting(false);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const title = formData.title?.trim();
    const description = formData.description?.trim();

    if (!title || !description) {
      toast.error('Please fill in the project title and description.');
      return;
    }

    if (!managerInfo) {
      toast.error('Manager information not available. Please refresh the page.');
      return;
    }

    setIsSubmitting(true);

    try {
      const projectData = {
        projectName: title,
        description,
        endDate: formData.dueDate || null,
        startDate: new Date().toISOString(),
        status: 'PENDING',
        manager: managerInfo.email,
        managerUserName: managerInfo.userName,
        members: [],
        tasks: [],
      };

      await onSubmit(projectData);
      toast.success('Project created');
      resetForm();
      onClose();
    } catch (err) {
      console.error('Create project failed', err);
      toast.error('Failed to create project');
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
          resetForm();
        }
      }}
    >
      <DialogContent className="p-0 max-w-2xl w-full">
        {/* animate the content for a smooth entrance */}
        <AnimatePresence mode="wait">
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 6 }}
              transition={{ duration: 0.18 }}
              className="bg-white rounded-2xl shadow-xl border border-black/10 overflow-hidden"
              aria-modal="true"
              role="dialog"
            >
              <div className="px-6 py-4 border-b border-black/5 bg-gradient-to-r from-white to-white">
                <div className="flex items-center justify-between">
                  <DialogHeader className="p-0">
                    <DialogTitle className="text-lg font-semibold text-black">
                      <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-black">
                        Create New Project
                      </span>
                    </DialogTitle>
                  </DialogHeader>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="px-6 py-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="project-title" className="text-sm font-medium text-black/85">
                      Project Title <span className="text-red-600">*</span>
                    </Label>
                    <Input
                      id="project-title"
                      placeholder="e.g. Marketing site revamp"
                      value={formData.title}
                      onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                      className="mt-2 bg-white border-black/10 text-black placeholder-black/40"
                      autoFocus
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="dueDate" className="text-sm font-medium text-black/85">
                      Due Date
                    </Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                      className="mt-2 bg-white border-black/10 text-black"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description" className="text-sm font-medium text-black/85">
                    Description <span className="text-red-600">*</span>
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Describe the project objectives and scope"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    className="mt-2 bg-white border-black/10 text-black placeholder-black/40"
                    rows={4}
                    required
                  />
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="text-sm text-black/60">
                    <div>Manager: <span className="text-black/80">{managerInfo?.email || 'Loading...'}</span></div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        resetForm();
                        onClose();
                      }}
                      disabled={isSubmitting}
                      className="border-black/10 text-black/80 hover:bg-black/5"
                    >
                      Cancel
                    </Button>

                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-2 bg-black text-white px-4 py-2 rounded-md shadow-sm hover:bg-purple-700 disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <>
                          <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" strokeOpacity="0.25"/><path d="M22 12a10 10 0 00-10-10" stroke="white" strokeWidth="3" strokeLinecap="round"/></svg>
                          Saving...
                        </>
                      ) : (
                        'Create Project'
                      )}
                    </Button>
                  </div>
                </div>
              </form>

              <div className="px-6 py-3 border-t border-black/5 bg-white/50">
                <small className="text-xs text-black/60">
                  Projects can be edited later — add tasks and members once created.
                </small>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
