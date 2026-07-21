'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Bell, Target, Calendar, Clock, CheckCircle, AlertCircle, Play, Pause, Users } from 'lucide-react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { NotificationPanel } from '@/components/dashboard/NotificationPanel';
import LoadingSpinner from '@/components/ui/loading-spinner';
import UpdateSkill from '@/components/dashboard/UpdateSkill';
import Link from 'next/link';
import API from '@/lib/utils/axiosConfig';

type ProjectTask = {
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
};

type Project = {
  id: number | string;
  projectName: string;
  description: string;
  status: string;
  endDate?: string;
  completedDate: string;
  managerUserName?: string;
  members: string[];
  completedTaskCount: number;
  tasks: ProjectTask[];
};

type AppNotification = {
  id: number;
  subject: string;
  message: string;
  time: string;
};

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

export default function TeamMemberDashboard() {
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [profile , setProfile] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activeTab, setActiveTab] = useState('current');
  const [email, setEmail] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [taskStats, setTaskStats] = useState({
    inProgress: 0,
    completed: 0,
    dueSoon: 0,
  });

  useEffect(() => {
    if (projects.length > 0) {
      computeTaskStats();
    }
  }, [projects]);

  const computeTaskStats = () => {
    let inProgress = 0;
    let completed = 0;
    let dueSoon = 0;

    const now = new Date();

    projects.forEach((project) => {
      project.tasks?.forEach((task) => {
        if (task.status === "IN_PROGRESS") inProgress++;
        if (task.status === "COMPLETED") completed++;
      });
      if (project.endDate) {
        const endDate = new Date(project.endDate);
        const diffInDays = (endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
        if (diffInDays >= 0 && diffInDays <= 7) {
          dueSoon++;
        }
      }
    });

    setTaskStats({ inProgress, completed, dueSoon });
  };


  useEffect(() => {
  const token = localStorage.getItem("jwt");
  if (token) {
    const decoded = decodeJWT(token);
    const userEmail = decoded?.sub; // This will be harikrishnakharikrishnak42@gmail.com
    
    if (userEmail) {
      setEmail(userEmail);
      console.log("Correct email from JWT:", userEmail);
    }
  }
}, []);


  useEffect(() => {
    if (email) {
      fetchUserDetails();
      fetchProjects();
    }
  }, [email]);

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("jwt");
      console.log(token);

      console.log("Manager email" , email);
      const response = await API.post(
        "/member/email",
        { email },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      const data = response.data;
      setProfile(data);
      localStorage.setItem("email" , email) ;
      setNotifications(data.notifications);
      localStorage.setItem("userProfile", JSON.stringify(data));
      localStorage.setItem("userName" , data.username); ;
      console.log("Member profile data:", data);

    } catch (error) {
      console.error("Failed to fetch profile:", error);
    } finally {
      setLoading(false);
    }
  };


  const fetchProjects = async () => {
    try {
      const token = localStorage.getItem("jwt");

      const response = await API.post(
        "/project/all-member-projects",
        { email },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      const data = response.data;
      setProjects(data);
      console.log(projects);
    } catch (error) {
      console.error('Failed to fetch projects:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const currentProjects = projects.filter(p => p.status !== 'COMPLETED');
  const completedProjects = projects.filter(p => p.status === 'COMPLETED');

  return (
    <DashboardLayout onNotificationClick={() => setShowNotifications(true)}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="space-y-6"
      >
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* In Progress */}
          <motion.div whileHover={{ scale: 1.02 }} className="glass-effect p-6 rounded-xl">
            <div className="flex items-center space-x-3">
              <Play className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{taskStats.inProgress}</p>
                <p className="text-gray-600">Tasks In Progress</p>
              </div>
            </div>
          </motion.div>

          {/* Completed */}
          <motion.div whileHover={{ scale: 1.02 }} className="glass-effect p-6 rounded-xl">
            <div className="flex items-center space-x-3">
              <CheckCircle className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{taskStats.completed}</p>
                <p className="text-gray-600">Tasks Completed</p>
              </div>
            </div>
          </motion.div>

          {/* Due Soon */}
          <motion.div whileHover={{ scale: 1.02 }} className="glass-effect p-6 rounded-xl">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-8 h-8 text-orange-600" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{taskStats.dueSoon}</p>
                <p className="text-gray-600">Due -7 Days</p>
              </div>
            </div>
          </motion.div>

          <div className="flex items-center space-x-3 pl-10">
            <Button onClick={() => setShowSkillModal(true)}>Update Skills  <p className="text-[20px] font-bold p-2">+</p></Button>
          </div>

          {showSkillModal && (
            <UpdateSkill
              userEmail={email}
              onClose={() => setShowSkillModal(false)}
              onUpdate={(updatedSkills) => setSkills(updatedSkills)}
            />
          )}
        </div>

        {/* Projects Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="current">Ongoing Projects ({currentProjects.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed Projects ({completedProjects.length})</TabsTrigger>
          </TabsList>

          {/* Current Projects */}
          <TabsContent value="current" className="space-y-6">
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              {currentProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Link href={`/dashboard/team-member/projects/${project.id}`}>
                    <Card className="glass-effect hover:shadow-lg transition-all duration-300 cursor-pointer group">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-lg group-hover:text-blue-600 transition-colors">
                            {project.projectName}
                          </h3>
                          <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                            {project.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4 md-20">
                        <p className="text-gray-600 text-sm">
                          {project.description.split(" ").slice(0, 20).join(" ")}...
                        </p>
                        <div className="text-sm text-gray-500 mt-1">
                          Managed by:{' '}
                          <span className="font-medium text-gray-700">
                            {project.managerUserName || '—'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>{project.endDate}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Users className="w-4 h-4" />
                            <span>{project.members.length} members</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-500">
                          <Clock className="w-4 h-4" />
                          <span>{project.completedTaskCount}/{project.tasks.length} tasks completed</span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </TabsContent>

          {/* Completed Projects */}
          <TabsContent value="completed" className="space-y-6">
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              {completedProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <Link href={`/dashboard/team-member/projects/${project.id}`}>
                    <Card className="glass-effect hover:shadow-lg transition-all duration-300 opacity-75 cursor-pointer group">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-lg group-hover:text-blue-600 transition-colors">
                            {project.projectName}
                          </h3>
                          <Badge variant="secondary" className="bg-green-100 text-green-700">
                            Completed
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <p className="text-gray-600 text-sm">{project.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-start space-x-2">
                            <CheckCircle className="w-4 h-4 text-green-600 mt-1" />
                            <div className="flex flex-col text-sm text-gray-500">
                              <span className="font-medium">Completion Details:</span>
                              <span>Date : {new Date(project.completedDate).toLocaleDateString()}</span>
                              <span>Time : {new Date(project.completedDate).toLocaleTimeString()}</span>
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

      <NotificationPanel
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={notifications}
      />
    </DashboardLayout>
  );
}
