'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardHeader, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle, Clock, Play, Pause, AlertCircle, User, Calendar } from 'lucide-react';
import { toast } from 'sonner';

interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'review' | 'completed';
  assignee: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
}

interface Project {
  id: string;
  title: string;
  description: string;
  tasks: Task[];
  members: Array<{ id: string; name: string; skill: string; role: string }>;
}

interface TaskTimelineProps {
  project: Project;
  onStatusUpdate: (taskId: string, status: string) => void;
  userRole: 'team-member' | 'manager';
}

export function TaskTimeline({ project, onStatusUpdate, userRole }: TaskTimelineProps) {
  const [updatingTask, setUpdatingTask] = useState<string | null>(null);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'in-progress':
        return <Play className="w-5 h-5 text-blue-600" />;
      case 'review':
        return <Clock className="w-5 h-5 text-orange-600" />;
      default:
        return <Pause className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'in-progress':
        return 'bg-blue-500';
      case 'review':
        return 'bg-orange-500';
      default:
        return 'bg-gray-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-green-100 text-green-700';
    }
  };

  const handleStatusUpdate = async (taskId: string, newStatus: string) => {
    setUpdatingTask(taskId);
    
    try {
      await onStatusUpdate(taskId, newStatus);
      toast.success('Task status updated successfully!');
    } catch (error) {
      toast.error('Failed to update task status');
    } finally {
      setUpdatingTask(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Project Header */}
      <Card className="glass-effect mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{project.title}</h2>
              <p className="text-gray-600 mt-1">{project.description}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Team Members</p>
              <div className="flex items-center space-x-2 mt-2">
                {project.members?.slice(0, 3).map((member, index) => (
                  <Avatar key={member.id} className="w-8 h-8">
                    <AvatarFallback>{'D'}</AvatarFallback>
                  </Avatar>
                ))}
                {project.members?.length > 3 && (
                  <span className="text-sm text-gray-500">+{project.members.length - 3}</span>
                )}
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Task Timeline */}
      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
        
        <div className="space-y-6">
          {project.tasks?.map((task, index) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="relative flex items-start space-x-4"
            >
              {/* Timeline Node */}
              <div className={`relative z-10 w-12 h-12 rounded-full ${getStatusColor(task.status)} flex items-center justify-center`}>
                {getStatusIcon(task.status)}
              </div>

              {/* Task Card */}
              <motion.div 
                className="flex-1"
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="glass-effect">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-semibold text-lg text-gray-900">{task.title}</h3>
                          <Badge variant="secondary" className={getPriorityColor(task.priority)}>
                            {task.priority}
                          </Badge>
                        </div>
                        
                        <p className="text-gray-600">{task.description}</p>
                        
                        <div className="flex items-center space-x-6 text-sm text-gray-500">
                          <div className="flex items-center space-x-2">
                            <User className="w-4 h-4" />
                            <span>{task.assignee}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4" />
                            <span>Due: {task.dueDate}</span>
                          </div>
                        </div>
                      </div>

                      {/* Status Update */}
                      <div className="ml-4">
                        <Select
                          value={task.status}
                          onValueChange={(newStatus) => handleStatusUpdate(task.id, newStatus)}
                          disabled={updatingTask === task.id}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="todo">To Do</SelectItem>
                            <SelectItem value="in-progress">In Progress</SelectItem>
                            <SelectItem value="review">Review</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Status Update Animation */}
                    <AnimatePresence>
                      {updatingTask === task.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-3 p-3 bg-blue-50 rounded-lg flex items-center space-x-2"
                        >
                          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                          <span className="text-blue-600 text-sm">Updating status...</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}