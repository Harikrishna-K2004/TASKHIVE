'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import API from '@/lib/utils/axiosConfig';
import { toast } from 'sonner';

type TaskPayload = {
  taskName: string;
  description?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  deadline?: string; // yyyy-MM-dd or yyyy-MM-ddTHH:mm:ss
  stepNumber?: number;
};

type TaskFull = TaskPayload & { id?: string };

type AddTaskModalProps = {
  isOpen: boolean;
  onClose: () => void;
  projectId: string | number;
  initial?: Partial<TaskPayload>;
  onCreated?: (created: any) => void;
};

export function AddTaskModal({ isOpen, onClose, projectId, initial, onCreated }: AddTaskModalProps) {
  const [form, setForm] = useState<TaskPayload>({ taskName: '', description: '', status: 'PENDING', deadline: '', stepNumber: 1 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initial) setForm(f => ({ ...f, ...initial }));
  }, [initial]);

  useEffect(() => {
    if (!isOpen) setForm({ taskName: '', description: '', status: 'PENDING', deadline: '', stepNumber: 1 });
  }, [isOpen]);

  const normalizeDeadline = (d?: string | null) => {
    if (!d) return undefined;
    return d.includes('T') ? d : `${d}T23:59:59`;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!form.taskName) return toast.error('Task name is required');
    try {
      setLoading(true);
      const token = localStorage.getItem('jwt');
      const payload = { projectId, task: { ...form, ...(form.deadline ? { deadline: normalizeDeadline(form.deadline) } : {}) } };
      const res = await API.post('/project/add-task', payload, { headers: { Authorization: `Bearer ${token}` } });
      onCreated?.(res.data);
      toast.success('Task added');
      onClose();
    } catch (err) {
      console.error(err);
      toast.error('Failed to add task');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="absolute inset-0" onClick={onClose} />
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative z-10 w-full max-w-2xl p-6 bg-white rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold mb-3">Add Task</h3>
        <form onSubmit={handleSubmit} className="grid gap-3">
          <Input placeholder="Task name" value={form.taskName} onChange={e => setForm(f => ({ ...f, taskName: e.target.value }))} />
          <Input type="date" value={form.deadline || ''} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} />
          <Textarea placeholder="Description (optional)" value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" onClick={onClose} type="button">Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Create'}</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

type EditTaskModalProps = {
  isOpen: boolean;
  onClose: () => void;
  projectId: string | number;
  task?: TaskFull | null;
  onUpdated?: (updated: any) => void;
};

export function EditTaskModal({ isOpen, onClose, projectId, task, onUpdated }: EditTaskModalProps) {
  const [form, setForm] = useState<TaskPayload>({ taskName: '', description: '', status: 'PENDING', deadline: '', stepNumber: 1 });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (task) {
      const onlyDate = task.deadline ? task.deadline.split('T')[0] : '';
      setForm({ taskName: task.taskName || '', description: task.description || '', status: task.status || 'PENDING', deadline: onlyDate, stepNumber: task.stepNumber || 1 });
    }
  }, [task]);

  const normalizeDeadline = (d?: string | null) => {
    if (!d) return undefined;
    return d.includes('T') ? d : `${d}T23:59:59`;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!task?.id) return toast.error('No task selected');
    try {
      setLoading(true);
      const token = localStorage.getItem('jwt');
      const payload = { projectId, taskId: task.id, newTask: { ...form, ...(form.deadline ? { deadline: normalizeDeadline(form.deadline) } : {}) } };
      const res = await API.put('/project/edit-task', payload, { headers: { Authorization: `Bearer ${token}` } });
      onUpdated?.(res.data);
      toast.success('Task updated');
      onClose();
    } catch (err) {
      console.error(err);
      toast.error('Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="absolute inset-0" onClick={onClose} />
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative z-10 w-full max-w-2xl p-6 bg-white rounded-lg shadow-lg">
        <h3 className="text-lg font-semibold mb-3">Edit Task</h3>
        <form onSubmit={handleSubmit} className="grid gap-3">
          <Input placeholder="Task name" value={form.taskName} onChange={e => setForm(f => ({ ...f, taskName: e.target.value }))} />
          <Input type="date" value={form.deadline || ''} onChange={e => setForm(f => ({ ...f, deadline: e.target.value }))} />
          <Textarea placeholder="Description (optional)" value={form.description || ''} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          <div className="flex items-center justify-end gap-2">
            <Button variant="ghost" onClick={onClose} type="button">Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save'}</Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

type Member = {
  id?: string;
  email: string;
  username?: string;
  skills?: string[];
};

type AddMemberModalProps = {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  onAdded?: (updatedProjectOrMember: any) => void;
};

export function AddMemberModal({ isOpen, onClose, projectId, onAdded }: AddMemberModalProps) {
  const [availableMembers, setAvailableMembers] = useState<Member[]>([]);
  const [allMembersLoading, setAllMembersLoading] = useState(false);
  const [addingEmail, setAddingEmail] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem('userProfile');
    if (stored) setProfile(JSON.parse(stored));
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    const fetch = async () => {
      try {
        setAllMembersLoading(true);
        const token = localStorage.getItem('jwt');
        const [allRes, projectRes] = await Promise.all([
          API.post('/member/get-all-members', {}, { headers: { Authorization: `Bearer ${token}` } }),
          API.post('/project/get-all-members-of-project', { id: projectId }, { headers: { Authorization: `Bearer ${token}` } })
        ]);

        const allMembers: Member[] = Array.isArray(allRes.data) ? allRes.data : [];
        const projectEmails = new Set(
          (Array.isArray(projectRes.data) ? projectRes.data : []).map(email => (email || '').toLowerCase())
        );

        const available = allMembers
          .filter(m => m && m.email)
          .filter(m => !projectEmails.has(m.email.toLowerCase()))
          .map(m => ({ ...m, skills: Array.isArray(m.skills) ? m.skills : [] }));

        if (!cancelled) setAvailableMembers(available);
      } catch (err) {
        console.error('Failed to fetch members', err);
        toast.error('Could not load members');
      } finally {
        if (!cancelled) setAllMembersLoading(false);
      }
    };

    fetch();

    return () => {
      cancelled = true;
    };
  }, [isOpen, projectId]);

  const handleClose = () => {
    setSearch('');
    setSkillFilter('');
    setAddingEmail(null);
    onClose();
  };

  const handleAdd = async (memberEmail: string) => {
    if (!memberEmail) return;
    try {
      setAddingEmail(memberEmail);
      const token = localStorage.getItem('jwt');
      const managerEmail = profile?.email || '';
      const res = await API.post(
        '/project/add-member',
        { projectId, managerEmail, memberEmail },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      onAdded?.(res.data);
      setAvailableMembers(prev => prev.filter(m => m.email.toLowerCase() !== memberEmail.toLowerCase()));
      toast.success('Member added');
    } catch (err) {
      console.error('Add member failed', err);
      toast.error('Failed to add member');
    } finally {
      setAddingEmail(null);
    }
  };

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const skillQ = skillFilter.trim().toLowerCase();

    return availableMembers.filter(m => {
      const email = (m.email || '').toLowerCase();
      const name = (m.username || '').toLowerCase();
      const matchesEmailOrName = !q || email.includes(q) || name.includes(q);
      const skills = Array.isArray(m.skills) ? m.skills : [];
      const matchesSkill = !skillQ || skills.some(s => (s || '').toLowerCase().includes(skillQ));
      return matchesEmailOrName && matchesSkill;
    });
  }, [availableMembers, search, skillFilter]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={handleClose} />

      <motion.div
        initial={{ scale: 0.98, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.98, opacity: 0 }}
        className="relative z-10 w-full max-w-lg p-6 bg-white rounded-lg shadow-lg"
      >
        <h3 className="text-lg font-semibold mb-4">Add Member</h3>

        <div className="grid gap-3 mb-4">
          <Input
            placeholder="Search by email or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Input
            placeholder="Filter by skill..."
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
          />
        </div>

        <div className="max-h-64 overflow-y-auto space-y-2">
          {allMembersLoading ? (
            <div className="text-center py-6 text-gray-500">Loading members…</div>
          ) : filteredMembers.length > 0 ? (
            filteredMembers.map(m => {
              const isAdding = addingEmail === m.email;
              return (
                <div
                  key={m.id ?? m.email}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition"
                >
                  <div>
                    <p className="font-medium">{m.username || m.email}</p>
                    <p className="text-sm text-gray-500">{m.email}</p>
                    {Array.isArray(m.skills) && m.skills.length > 0 && (
                      <p className="text-xs text-gray-400">Skills: {m.skills.join(', ')}</p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    className="bg-black text-white"
                    onClick={() => handleAdd(m.email)}
                    disabled={isAdding}
                  >
                    {isAdding ? 'Adding...' : 'Add'}
                  </Button>
                </div>
              );
            })
          ) : (
            <p className="text-gray-500 italic text-center py-6">No available members found.</p>
          )}
        </div>

        <div className="flex justify-end mt-4">
          <Button variant="ghost" onClick={handleClose}>Close</Button>
        </div>
      </motion.div>
    </div>
  );
}

export default null;
