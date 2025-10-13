'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Plus,
  Target,
  Users,
  Calendar,
  Clock,
  CheckCircle,
  TrendingUp,
  MoreVertical,
  Edit3,
  Trash2,
  ChevronRight
} from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { CreateProjectDialog } from '@/components/dashboard/CreateProjectDialog';
import EditProjectModal from '@/components/dashboard/EditProjectModal';
import { NotificationPanel } from '@/components/dashboard/NotificationPanel';
import LoadingSpinner from '@/components/ui/loading-spinner';
import API from '@/lib/utils/axiosConfig';
import Link from 'next/link';
import { toast } from 'sonner';

function decodeJWT(token: string): any {
  try {
    const payload = token.split(".")[1];
    const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decoded);
  } catch (e) {
    console.error("Invalid JWT:", e);
    return null;
  }
}

export default function ProjectsListPage() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [activeTab, setActiveTab] = useState('current');
  const [email, setEmail] = useState('');
  const [stats, setStats] = useState({
    totalProjects: 0,
    teamMembers: 0,
    completedProjects: 0,
    successRate: 0,
  });

  // menu & edit modal state
  const [menuOpenFor, setMenuOpenFor] = useState<string | null>(null);
  const [projectToEdit, setProjectToEdit] = useState<any | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
  const token = localStorage.getItem("jwt");
  if (token) {
    const decoded = decodeJWT(token);
    const userEmail = decoded?.sub;
    if (userEmail) {
      setEmail(userEmail);
      console.log("Correct email from JWT:", userEmail);
    }
  }
}, []);

  useEffect(() => {
    if (projects.length > 0) computeStats();
  }, [projects]);

  useEffect(() => {
    if (email) {
      fetchUserDetails();
      fetchProjects();
    } else {
      setLoading(false);
    }
  }, [email]);

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("jwt");
      const response = await API.post("/manager/email", { email }, { headers: { Authorization: `Bearer ${token}` } });
      setProfile(response.data);
      localStorage.setItem("userProfile", JSON.stringify(response.data));
      localStorage.setItem("userName", JSON.stringify(response.data.username));
      setNotifications(response.data.notifications || []);
    } catch (err) {
      console.error("Failed to fetch profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("jwt");
      const response = await API.post("/project/all-manager-projects", { email }, { headers: { Authorization: `Bearer ${token}` } });
      setProjects(response.data || []);
    } catch (err) {
      console.error("Failed to fetch projects:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async (projectData: any) => {
    try {
      const token = localStorage.getItem("jwt");
      const response = await API.post("/project", {
        projectName: projectData.projectName,
        description: projectData.description,
        startDate: projectData.startDate,
        endDate: projectData.endDate,
        status: projectData.status,
        manager: projectData.manager,
        managerUserName: projectData.managerUserName,
        members: [],
        completedTaskCount: 0,
        tasks: [],
      }, { headers: { Authorization: `Bearer ${token}` } });

      if (response.status === 201 || response.status === 200) {
        await fetchProjects();
        setShowCreateProject(false);
        toast.success("Project created");
      } else {
        toast.error("Failed to create project");
      }
    } catch (err) {
      console.error("Failed to create project:", err);
      toast.error("Failed to create project");
    }
  };

  const computeStats = () => {
    const totalProjects = projects.length;
    const completedProjects = projects.filter(p => p.status === "COMPLETED").length;
    const allMembers = projects.flatMap(p => p.members || []);
    const uniqueMembers = new Set(allMembers).size;
    const successRate = totalProjects > 0 ? Math.round((completedProjects / totalProjects) * 100) : 0;
    setStats({ totalProjects, teamMembers: uniqueMembers, completedProjects, successRate });
  };

  const toggleMenu = (projectId: string) => {
    setMenuOpenFor(prev => (prev === projectId ? null : projectId));
  };

  // Delete project
  const handleDeleteProject = async (projectId: string) => {
    const ok = confirm("Delete this project? This action cannot be undone.");
    if (!ok) return;
    try {
      const token = localStorage.getItem("jwt");
      await API.delete("/project", {
        data: { id: projectId },
        headers: { Authorization: `Bearer ${token}` }
      });
      setProjects(prev => prev.filter(p => p.id !== projectId));
      setMenuOpenFor(null);
      toast.success("Project deleted");
    } catch (err) {
      console.error("Delete failed", err);
      toast.error("Failed to delete project");
    }
  };

  // open edit modal
  const handleOpenEdit = (project: any) => {
    setProjectToEdit(project);
    setShowEditModal(true);
    setMenuOpenFor(null);
  };

  // callback after successful edit (modal will call this)
  const handleUpdatedProject = (updated: any) => {
    setProjects(prev => prev.map(p => (p.id === updated.id ? updated : p)));
    setShowEditModal(false);
    toast.success("Project updated");
  };

  if (loading) return <LoadingSpinner />;

  const currentProjects = projects.filter(p => p.status !== 'COMPLETED');
  const completedProjects = projects.filter(p => p.status === 'COMPLETED');

  return (
    <DashboardLayout user={{ username: profile?.username, email, role: 'manager' }} onNotificationClick={() => setShowNotifications(true)}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <motion.div whileHover={{ scale: 1.02 }} className="glass-effect p-6 rounded-xl">
            <div className="flex items-center space-x-3">
              <Target className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.totalProjects}</p>
                <p className="text-gray-600">Total Projects</p>
              </div>
            </div>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} className="glass-effect p-6 rounded-xl">
            <div className="flex items-center space-x-3">
              <Users className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.teamMembers}</p>
                <p className="text-gray-600">Team Members</p>
              </div>
            </div>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} className="glass-effect p-6 rounded-xl">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.completedProjects}</p>
                <p className="text-gray-600">Completed Projects</p>
              </div>
            </div>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} className="glass-effect p-6 rounded-xl">
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.successRate}%</p>
                <p className="text-gray-600">Success Rate</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* header and create */}
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Projects</h2>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button onClick={() => setShowCreateProject(true)} className="bg-black text-white px-4 py-2 rounded-md shadow">
              <Plus className="w-4 h-4 mr-2" />
              Create New Project
            </Button>
          </motion.div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="current">Ongoing Projects ({currentProjects.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed Projects ({completedProjects.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="current" className="space-y-6">
            <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
              {currentProjects.map((project, index) => (
                <motion.div key={project.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: index * 0.06 }}>
                  <Card className="glass-effect hover:shadow-lg transition-all duration-300 cursor-pointer group relative">

                    <div className="absolute top-3 right-3 z-20">
                      <button
                        onClick={(e) => { e.stopPropagation(); e.preventDefault(); toggleMenu(project.id); }}
                        className="p-1 rounded mr-[-10px]"
                        aria-label="Project menu"
                      >
                        <MoreVertical className="w-5 h-5 text-gray-700" />
                      </button>

                      {/* dropdown */}
                      {menuOpenFor === project.id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 mt-2 w-30 bg-white border border-black/10 rounded-md shadow-lg z-30 overflow-hidden"
                        >
                          <button
                            onClick={() => handleOpenEdit(project)}
                            className="w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm"
                          >
                            <Edit3 className="w-4 h-4" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProject(project.id)}
                            className="w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm"
                          >
                            <Trash2 className="w-4 h-4" /> Delete
                          </button>
                        </div>
                      )}
                    </div>

                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <Link href={`/dashboard/manager/projects/${project.id}`}>
                          <h3 className="font-semibold text-lg group-hover:text-blue-600 transition-colors">
                            {project.projectName}
                          </h3>
                        </Link>
                        <Badge variant="secondary" className="bg-blue-100 text-blue-700">{project.status}</Badge>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4 md-20">
                      <p className="text-gray-600 text-sm">{String(project.description || '').split(" ").slice(0, 20).join(" ")}...</p>

                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <div className="flex items-center space-x-1"><Calendar className="w-4 h-4" /><span>{project.endDate || '—'}</span></div>
                        <div className="flex items-center space-x-1"><Users className="w-4 h-4" /><span>{(project.members || []).length} members</span></div>
                      </div>

                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <Clock className="w-4 h-4" />
                        <span>{project.completedTaskCount}/{(project.tasks || []).length} tasks completed</span>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </TabsContent>

          <TabsContent value="completed" className="space-y-6">
            <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
              {completedProjects.map((project, index) => (
                <motion.div key={project.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: index * 0.06 }}>
                  <Link href={`/dashboard/manager/projects/${project.id}`}>
                    <Card className="glass-effect hover:shadow-lg transition-all duration-300 opacity-75 cursor-pointer group relative">
                      <div className="absolute top-3 right-3 z-20">
                        <button
                          onClick={(e) => { e.stopPropagation(); e.preventDefault(); toggleMenu(project.id); }}
                          className="p-1 rounded hover:bg-black/5"
                          aria-label="Project menu"
                        >
                          <MoreVertical className="w-5 h-5 text-gray-700" />
                        </button>

                        {menuOpenFor === project.id && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="absolute right-0 mt-2 w-30 bg-white border border-black/10 rounded-md shadow-lg z-30 overflow-hidden"
                        >
                          <button
                            onClick={() => handleOpenEdit(project)}
                            className="w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm"
                          >
                            <Edit3 className="w-4 h-4" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProject(project.id)}
                            className="w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm"
                          >
                            <Trash2 className="w-4 h-4" /> Delete
                          </button>
                        </div>
                      )}
                      </div>

                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-lg group-hover:text-blue-600 transition-colors">{project.projectName}</h3>
                          <Badge variant="secondary" className="bg-green-100 text-green-700">Completed</Badge>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        <p className="text-gray-600 text-sm">{project.description}</p>

                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-start space-x-2">
                            <CheckCircle className="w-4 h-4 text-green-600 mt-1" />
                            <div className="flex flex-col text-sm text-gray-500">
                              <span className="font-medium">Completion Details:</span>
                              <span>Date : {project.completedDate ? new Date(project.completedDate).toLocaleDateString() : '—'}</span>
                              <span>Time : {project.completedDate ? new Date(project.completedDate).toLocaleTimeString() : '—'}</span>
                            </div>
                          </div>
                        </div>

                        <div className="w-full bg-green-200 rounded-full h-2">
                          <div className="bg-green-500 h-2 rounded-full w-full" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </TabsContent>
        </Tabs>
      </motion.div>

      <CreateProjectDialog isOpen={showCreateProject} onClose={() => setShowCreateProject(false)} onSubmit={handleCreateProject} />

      <EditProjectModal isOpen={showEditModal} project={projectToEdit} onClose={() => { setShowEditModal(false); setProjectToEdit(null); }} onUpdated={handleUpdatedProject} />

      <NotificationPanel isOpen={showNotifications} onClose={() => setShowNotifications(false)} notifications={notifications} />
    </DashboardLayout>
  );
}
