'use client';

import React, { useEffect, useState , useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { NotificationPanel } from '@/components/dashboard/NotificationPanel';
import { Badge } from '@/components/ui/badge';
import { Calendar, Users, Clock, CheckCircle, Circle, Trash2, Plus, UserMinus, UserPlus, ChevronLeft, Edit3,MessageSquare } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import MemberListModal from '@/components/dashboard/MemberListModal';
import API from '@/lib/utils/axiosConfig';
import LoadingSpinner from '@/components/ui/loading-spinner';
import { toast } from 'sonner';
import TaskMembersStatusModal from '@/components/dashboard/TaskMembersStatusModal';
import ChatPanel from '@/components/dashboard/ChatPanel';

export default function ProjectDetails() {
    const { id } = useParams();
    const router = useRouter();
    const [project, setProject] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);
    const [showNotifications, setShowNotifications] = useState(false);
    const [taskCompletedCount, setTaskCompletedCount] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [profile, setProfile] = useState<any>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const [chatOpen, setChatOpen] = useState(false);
    const [chatPeer, setChatPeer] = useState<string | null>(null);
    const currentUserEmail = localStorage.getItem("email");
    const [modalTask, setModalTask] = useState<any | null>(null);
    const [showMembersModal, setShowMembersModal] = useState(false);
    const [updatingTaskId, setUpdatingTaskId] = useState<number | null>(null);


    const getAuthToken = useCallback(() => {
        return typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      }, []);

    useEffect(() => {
        const stored = localStorage.getItem("userProfile");
        if (stored) {
            setProfile(JSON.parse(stored));
        }
    }, []);

    useEffect(() => {
        if (id && profile?.email) fetchProject();
    }, [id, refreshKey, profile]);

    useEffect(() => {
        if (id) fetchProject();
    }, [id, refreshKey]);

    const parseDate = (d?: string) => (d ? new Date(d) : null);
    const daysBetween = (a?: string | Date | null, b?: string | Date | null) => {
        if (!a || !b) return 0;
        const da = typeof a === 'string' ? new Date(a) : a;
        const db = typeof b === 'string' ? new Date(b) : b;
        return Math.round((db.getTime() - da.getTime()) / (1000 * 60 * 60 * 24));
    };

    const formatDateTime = (iso?: string | null) => {
        if (!iso) return '—';
        try {
            const d = new Date(iso);
            return d.toLocaleString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        } catch {
            return iso;
        }
    };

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

            let proj = res.data;

            if (profile?.email) {
                const statusRes = await API.post(
                    '/project/get-tasks-status',
                    { projectId: id, memberEmail: profile.email },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    }
                );
                const statusMap: Record<string, { status?: string; updatedAt?: string } | null> = statusRes.data || {};
                proj.tasks = (proj.tasks || []).map((task: any) => {
                    const key = String(task.id);
                    const serverEntry = statusMap[key] || null;
                    const fromTaskMemberProgress = task?.memberProgress?.[profile.email];
                    const userStatus = serverEntry?.status || fromTaskMemberProgress?.status || task?.status || 'PENDING';
                    const userUpdatedAt = serverEntry?.updatedAt || fromTaskMemberProgress?.updatedAt || null;

                    return {
                        ...task,
                        status: userStatus,       
                        userStatus,
                        userUpdatedAt,
                    };
                });

                const completedCount = Object.values(statusMap).filter(v => v && v.status === 'COMPLETED').length;
                setTaskCompletedCount(completedCount);
            }

            setProject(proj);
        } catch (err) {
            console.error('Failed to fetch project:', err);
            setProject(null);
        } finally {
            setLoading(false);
        }
    };

    const doRefresh = () => setRefreshKey(k => k + 1);

    const sortedTasks = useMemo(() => {
        if (!project?.tasks) return [];
        return [...project.tasks].sort((a: any, b: any) => {
            const da = parseDate(a.deadline) || parseDate(a.createdAt) || new Date(0);
            const db = parseDate(b.deadline) || parseDate(b.createdAt) || new Date(0);
            return da.getTime() - db.getTime();
        });
    }, [project?.tasks]);

    if (!project) {
        return <LoadingSpinner />;
    }

    if (loading) return <LoadingSpinner />;
    if (!project) return (
        <div className="p-6">
            <p className="text-red-600">Project not found.</p>
            <Button onClick={() => router.push('/dashboard/team-member')} className="mt-3">Back to Projects</Button>
        </div>
    );

    return (
        <DashboardLayout
            user={{ username: profile?.username, email: profile?.email, role: 'Member' }}
            onNotificationClick={() => setShowNotifications(true)}
        >
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="space-y-6">
                <div className="sticky top-0 z-50 bg-white border-b">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 sm:grid-cols-2 items-start sm:items-center gap-3 py-4">
                            {/* LEFT: Back + Title + Badge + Manager (manager under title) */}
                            <div className="flex items-start sm:items-center gap-4">
                                <Button
                                    variant="ghost"
                                    onClick={() => router.push('/dashboard/team-member')}
                                    className="p-0"
                                    aria-label="Back to projects"
                                >
                                    <ChevronLeft className="w-4 h-4 mr-1" />
                                </Button>

                                <div className="flex flex-col">
                                    <div className="flex items-center gap-3">
                                        <h1 className="text-2xl font-semibold leading-tight">
                                            {project.projectName}
                                        </h1>
                                        <Badge>{project.status}</Badge>
                                    </div>

                                    <div className="text-sm text-gray-500 mt-1">
                                        Managed by:{' '}
                                        <span className="font-medium text-gray-700">
                                            {project.managerUserName || project.manager || project.managerEmail || '—'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-end">
                                {currentUserEmail && project.manager && project.manager !== currentUserEmail && (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => {
                                            setChatPeer(project.manager);
                                            setChatOpen(true);
                                        }}
                                        aria-label={`Message manager ${project.manager}`}
                                    >
                                        <MessageSquare className="w-4 h-4 mr-2" />
                                        <span className="hidden sm:inline">Message Manager</span>
                                    </Button>
                                )}
                            </div>
                        </div>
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
                                <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {taskCompletedCount}/{project.tasks?.length || 0} tasks done</span>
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
                                            View Members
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
                            {sortedTasks.length === 0 && (
                                <p className="text-sm text-gray-500">No tasks have been assigned yet.</p>
                            )}

                            {sortedTasks.map((task: any, idx: number) => {
                                const prev = sortedTasks[idx - 1];
                                let gap = 25;
                                if (task.deadline && (prev?.deadline || project.startDate)) {
                                    const from = prev?.deadline || project.startDate || project.createdAt || new Date().toISOString();
                                    const days = daysBetween(from, task.deadline);
                                    gap = Math.max(20, Math.min(120, Math.abs(days) * 6));
                                }

                                // normalize memberProgress if present as object map
                                const memberProgressMap: Record<string, any> = task.memberProgress || {};

                                return (
                                    <div key={task.id || idx} className="mb-6 relative" style={{ marginBottom: `${gap}px` }}>
                                        {/* node */}
                                        <div className="absolute -left-[2.5%] -top-[-15px] flex items-center justify-center w-8 h-8 rounded-full bg-white border-2 border-gray-300 shadow">
                                            {task.status === 'COMPLETED' ? (
                                                <CheckCircle className="w-5 h-5 text-green-500" />
                                            ) : (
                                                <Circle className="w-4 h-4 text-gray-400" />
                                            )}
                                        </div>

                                        <div className="ml-2 md:ml-6 p-3 bg-white rounded-md shadow-sm flex flex-col md:flex-row md:justify-between gap-4 items-start">
                                            <div>
                                                <h3 className={`font-medium ${task.status === 'COMPLETED' ? 'line-through text-gray-400' : ''}`}>
                                                    {task.taskName}
                                                </h3>
                                                {task.description && <p className="mt-1 text-sm text-gray-600">{task.description}</p>}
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
                                            </div>

                                            <div className="flex flex-col md:items-end gap-2">
                                                <div className="flex items-center gap-3">
                                                    <select
                                                        value={task.status}
                                                        onChange={async (e) => {
                                                            const newStatus = e.target.value;
                                                            const token = localStorage.getItem('jwt');
                                                            const nowISO = new Date().toISOString();

                                                            // set spinner for this task
                                                            setUpdatingTaskId(task.id);

                                                            // Optimistic UI update
                                                            setProject((p: any) => ({
                                                                ...p,
                                                                tasks: p.tasks.map((t: any) => {
                                                                    if (t.id === task.id) {
                                                                        const mp = { ...(t.memberProgress || {}) };
                                                                        mp[profile?.email] = { status: newStatus, updatedAt: nowISO };

                                                                        return {
                                                                            ...t,
                                                                            status: newStatus,
                                                                            userStatus: newStatus,
                                                                            userUpdatedAt: nowISO,
                                                                            memberProgress: mp
                                                                        };
                                                                    }
                                                                    return t;
                                                                })
                                                            }));

                                                            try {
                                                                await API.post(
                                                                    '/project/update-task-status',
                                                                    {
                                                                        projectId: id,
                                                                        taskId: task.id,
                                                                        memberEmail: profile?.email,
                                                                        status: newStatus
                                                                    },
                                                                    {
                                                                        headers: { Authorization: `Bearer ${token}` }
                                                                    }
                                                                );

                                                                toast.success(`Task marked as ${newStatus}`);
                                                                doRefresh();
                                                            } catch (err) {
                                                                console.error('Failed to update status', err);
                                                                toast.error('Failed to update task status');
                                                                fetchProject(); // revert
                                                            } finally {
                                                                setUpdatingTaskId(null); // remove spinner
                                                            }
                                                        }}

                                                        className={`mt-2 md:mt-0 rounded-md border px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-black-500`}
                                                    >
                                                        <option value="PENDING">PENDING</option>
                                                        <option value="IN_PROGRESS">IN-PROGRESS</option>
                                                        <option value="COMPLETED">COMPLETED</option>
                                                    </select>

                                                    <Button
                                                        variant="ghost"
                                                        onClick={() => { setModalTask(task); setShowMembersModal(true); }}
                                                        className="text-xs"
                                                    >
                                                        View Team Status
                                                    </Button>
                                                </div>

                                                {/* last-updated display for the current member */}
                                                <div className="text-xs text-gray-500 mt-1">
                                                    Last updated: {formatDateTime(task.userUpdatedAt || memberProgressMap[profile?.email]?.updatedAt || null)}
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
                role="MEMBER"
                managerEmail={profile?.email}
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />

            {/* Task members modal */}
            <TaskMembersStatusModal
                isOpen={showMembersModal}
                onClose={() => setShowMembersModal(false)}
                task={modalTask}
                projectMembers={project?.members}
            />

            <ChatPanel
                isOpen={chatOpen}
                onClose={() => {
                    setChatOpen(false);
                    setChatPeer(null);
                }}
                currentUserEmail={currentUserEmail || ''}
                getAuthToken={getAuthToken}
                initialPeerEmail={chatPeer || undefined}
                wsUrl="http://localhost:8084/ws-chat"
            />
            {updatingTaskId && <LoadingSpinner message="Updating task..." />}
        </DashboardLayout>
    );
}
