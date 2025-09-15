'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import TaskMembersStatusModal from '@/components/dashboard/TaskMembersStatusModal';
import { NotificationPanel } from '@/components/dashboard/NotificationPanel';
import { AddTaskModal, EditTaskModal, AddMemberModal } from '@/components/dashboard/FormModals';
import { Badge } from '@/components/ui/badge';
import { Calendar, Users, Clock, CheckCircle, Circle, Trash2, Plus, UserMinus, UserPlus, ChevronLeft, Edit3 } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import MemberListModal from'@/components/dashboard/MemberListModal';
import API from '@/lib/utils/axiosConfig';
import { PageLoader } from '@/components/ui/loading-spinner';
import { toast } from 'sonner';

type Task = {
  taskName: string;
  description: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED";
  deadline: string;
  stepNumber: number;
};


type Member = {
  id?: string;
  email: string;
  username?: string;
};

export default function ProjectDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [project, setProject] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddTask, setShowAddTask] = useState(false);
  const [taskForm, setTaskForm] = useState<Task>({
    taskName: "",
    description: "",
    status: "PENDING",
    deadline: "",
    stepNumber: 1,
  });
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Task>({
    taskName: "",
    description: "",
    deadline: "",
    status: "PENDING",
    stepNumber: 1,
  });
  const [showAddMember, setShowAddMember] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<any | null>(null);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem("userProfile");
    if (stored) {
      setProfile(JSON.parse(stored));
    }
  }, []);

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (id) fetchProject();
  }, [id, refreshKey]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('jwt');
      const res = await API.post(
        '/project/id',
        { id },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      setProject(res.data);
    } catch (err) {
      console.error('Failed to fetch project:', err);
      setProject(null);
    } finally {
      setLoading(false);
    }
  };

  // Helper: optimistic refresh
  const doRefresh = () => setRefreshKey(k => k + 1);

  // ----------------------- Task CRUD -----------------------
  const handleAddTask = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!taskForm.taskName) return alert("Task name is required");

    try {
      const token = localStorage.getItem("jwt");
      const finalDeadline = `${taskForm.deadline}T23:59:59`;
      const payload = {
        projectId: id,
        task: {
          ...taskForm,
          deadline: finalDeadline
        }
      };
      console.log(token);
      const res = await API.post("/project/add-task", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data?.id && !res.data.projectName) {
        setProject((p: any) => ({
          ...p,
          tasks: [...(p?.tasks || []), res.data],
        }));
      } else {
        setProject(res.data);
      }

      setTaskForm({
        taskName: "",
        description: "",
        deadline: "",
        status: "PENDING",
        stepNumber: 1,
      });
      setShowAddTask(false);
      toast.success("Task added successfully!");
    } catch (err) {
      console.error("Add task failed:", err);
      alert("Failed to add task");
    }
  };


  const handleStartEditTask = (task: Task & { id?: string }) => {
    setEditingTaskId(task.id || null);
    const onlyDate = task.deadline ? task.deadline.split("T")[0] : "";
    setEditForm({
      taskName: task.taskName,
      description: task.description || "",
      deadline: onlyDate || "",
      status: task.status || "PENDING",
      stepNumber: task.stepNumber || 1,
    });
  };

  const handleCancelEdit = () => {
    setEditingTaskId(null);
    setEditForm({
      taskName: "",
      description: "",
      deadline: "",
      status: "PENDING",
      stepNumber: 1,
    });
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!confirm('Delete this task?')) return;
    try {
      const token = localStorage.getItem('jwt');
      await API.delete('/project/remove-task', { data: { projectId: id, taskId }, headers: { Authorization: `Bearer ${token}` } });
      setProject((p: any) => ({ ...p, tasks: p.tasks.filter((t: any) => t.id !== taskId) }));
      toast.success('Task deleted successfully!');
    } catch (err) {
      console.error('Delete task failed:', err);
      alert('Failed to delete task');
    }
  };


  // --------------- helpers for timeline spacing ---------------
  const parseDate = (d?: string) => (d ? new Date(d) : null);
  const daysBetween = (a?: string | Date | null, b?: string | Date | null) => {
    if (!a || !b) return 0;
    const da = typeof a === 'string' ? new Date(a) : a;
    const db = typeof b === 'string' ? new Date(b) : b;
    return Math.round((db.getTime() - da.getTime()) / (1000 * 60 * 60 * 24));
  };

  // sort tasks by deadline (fallback to createdAt)
  const sortedTasks = useMemo(() => {
    if (!project?.tasks) return [];
    return [...project.tasks].sort((a: any, b: any) => {
      const da = parseDate(a.deadline) || parseDate(a.createdAt) || new Date(0);
      const db = parseDate(b.deadline) || parseDate(b.createdAt) || new Date(0);
      return da.getTime() - db.getTime();
    });
  }, [project]);

  if (loading) return <PageLoader />;
  if (!project) return (
    <div className="p-6">
      <p className="text-red-600">Project not found.</p>
      <Button onClick={() => router.push('/dashboard/manager')} className="mt-3">Back to Projects</Button>
    </div>
  );

  return (
    <DashboardLayout
      user={{ username: profile?.username, email: profile?.email, role: 'manager' }}
      onNotificationClick={() => setShowNotifications(true)}
    >
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="space-y-6">
        <div className="flex items-center justify-between gap-4 sticky top-0 z-50 bg-white border-b p-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => router.push('/dashboard/manager')}>
              <ChevronLeft className="w-4 h-4 mr-1" /> Back
            </Button>
            <h1 className="text-2xl font-bold">{project.projectName}</h1>
            <Badge className="ml-2">{project.status}</Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button onClick={() => setShowAddMember(s => !s)} variant="outline" title="Add member">
              <UserPlus className="w-4 h-4 mr-2" /> Add Member
            </Button>
            <Button onClick={() => setShowAddTask(s => !s)} className="bg-gradient-to-r from-blue-600 to-purple-600">
              <Plus className="w-4 h-4 mr-2" /> Add Task
            </Button>
          </div>
        </div>

        {/* Project Info Card */}
        <Card className="glass-effect p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <p className="text-gray-700 mb-3">{project.description}</p>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {project.startDate} → {project.endDate}</span>
                <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {project.members?.length || 0} members</span>
                <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {project.completedTaskCount}/{project.tasks?.length || 0} tasks done</span>
              </div>
            </div>

            <div className="flex flex-col items-end gap-3">
              <div className="w-full">
                <div className="w-full flex justify-end">
                  <Button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-black text-white rounded-md px-5 py-2.5 
               shadow-md transition-all duration-300 ease-out
               hover:bg-gray-900 hover:scale-105 hover:shadow-lg"
                  >
                    <span className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Manage Members
                    </span>
                  </Button>
                </div>

              </div>
            </div>
          </div>
        </Card>

        {/* Timeline */}
        <Card className="p-6 glass-effect">
          <h2 className="text-xl font-semibold mb-6">Task Timeline</h2>

          <div className="relative pl-6">
            {/* vertical line */}
            <div className="absolute left-2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-blue-300 to-purple-300 rounded" />

            <div className="relative z-10">
              {sortedTasks.length === 0 && <p className="text-sm text-gray-500">No tasks yet — add one above.</p>}

              {sortedTasks.map((task: any, idx: number) => {
                // compute spacing from previous task (visual, not exact timeline)
                const prev = sortedTasks[idx - 1];
                let gap = 25; // default px gap
                if (task.deadline && (prev?.deadline || project.startDate)) {
                  const from = prev?.deadline || project.startDate || project.createdAt || new Date().toISOString();
                  const days = daysBetween(from, task.deadline);
                  gap = Math.max(20, Math.min(120, Math.abs(days) * 6));
                }

                return (
                  <div key={task.id || idx} className="mb-6 relative" style={{ marginBottom: `${gap}px` }}>
                    {/* node */}
                    <div className="absolute -left-[2.5%] -top-[-15px] flex items-center justify-center w-8 h-8 rounded-full bg-white border-2 border-gray-300 shadow">
                      {task.status === 'COMPLETED' ? <CheckCircle className="w-5 h-5 text-green-500" /> : <Circle className="w-4 h-4 text-gray-400" />}
                    </div>

                    <div className="ml-2 md:ml-6 p-3 bg-white rounded-md shadow-sm">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className={`font-medium ${task.status === 'COMPLETED' ? 'line-through text-gray-400' : ''}`}>{task.taskName}</h3>
                            <Badge className="text-xs">{task.status}</Badge>
                          </div>
                          <div className="text-xs text-gray-500">
                            Deadline:{' '}
                            {task.deadline ? (
                              <>
                                <span className="font-medium">
                                  {new Date(task.deadline).toLocaleDateString()} {/* Date only */}
                                </span>{' '}
                                at{' '}
                                <span className="font-medium">
                                  {new Date(task.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} {/* Time only */}
                                </span>
                              </>
                            ) : (
                              '—'
                            )}
                          </div>
                          {task.description && <div className="mt-2 text-sm text-gray-600">{task.description}</div>}
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => setSelectedTask(task)}>
                              <Users className="w-4 h-4 mr-1" /> View Members Status
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => handleStartEditTask(task)}>
                              <Edit3 className="w-4 h-4" />
                            </Button>
                            <Button size="sm"  onClick={() => handleDeleteTask(task.id)}>
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </motion.div>
      <NotificationPanel
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={profile?.notifications}
      />
      <MemberListModal
        projectId={id}
        role='MANAGER'
        managerEmail={profile?.email}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
      {/* Add Member Inline Form */}
      <AddMemberModal
        isOpen={showAddMember}
        onClose={() => setShowAddMember(false)}
        projectId={id}
        onAdded={(newMember) =>
          setProject((p: any) => ({
            ...p,
            members: [...(p?.members || []), newMember],
          }))
        }
      />

      {/* Add Task Inline Form */}
      <AddTaskModal
          isOpen={showAddTask}
          onClose={() => setShowAddTask(false)}
          projectId={id}
          onCreated={(updatedProject) => setProject(updatedProject)}
        />

      {/* Inline edit form */}
      <EditTaskModal
        isOpen={!!editingTaskId}
        task={project?.tasks.find((t: any) => t.id === editingTaskId)}
        projectId={id}
        onClose={() => setEditingTaskId(null)}
        onUpdated={(updatedProject) => setProject(updatedProject)}
      />

      <TaskMembersStatusModal
        isOpen={!!selectedTask}
        onClose={() => setSelectedTask(null)}
        task={selectedTask}
        projectMembers={project?.members || []}
      />

    </DashboardLayout>
  );
}
