"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users, Target, Zap } from "lucide-react";
import Link from "next/link";
import { ParallaxBackground } from "@/components/landing/ParallaxBackground";
import { FeatureCard } from "@/components/landing/FeatureCard";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { NotificationPanel } from "@/components/dashboard/NotificationPanel";
import { useAuth } from "@/lib/context/AuthContext";

export default function LandingPage() {
  const { user, isLoggedIn } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <DashboardLayout
      onNotificationClick={() => setShowNotifications(true)} // ✅ open panel
    >
      <div className="min-h-screen bg-gradient-to-br from-white via-blue-50 to-purple-50 relative overflow-hidden">
        <ParallaxBackground />

        {/* Hero Section */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-32">
          <div className="text-center">
            <motion.h1
              className="text-6xl md:text-7xl font-bold text-gray-900 mb-6"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              Streamline Your
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent block mt-2">
                Team Collaboration
              </span>
            </motion.h1>

            <motion.p
              className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              TaskHive empowers teams with intelligent project management, 
              seamless collaboration, and real-time progress tracking.
            </motion.p>

            {!isLoggedIn && (
              <motion.div
                className="flex flex-col sm:flex-row gap-4 justify-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6 }}
              >
                <Button size="lg" className="group" asChild>
                  <Link href="/auth/register">
                    Start Free Trial
                    <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/auth/login">View Demo</Link>
                </Button>
              </motion.div>
            )}
          </div>

          {/* Feature Cards */}
          <motion.div
            className="grid md:grid-cols-3 gap-8 mt-20"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
          >
            <FeatureCard
              icon={<Users className="w-8 h-8" />}
              title="Team Collaboration"
              description="Connect team members, assign tasks, and track progress in real-time with powerful collaboration tools."
            />
            <FeatureCard
              icon={<Target className="w-8 h-8" />}
              title="Project Management"
              description="Organize projects with intuitive timelines, milestone tracking, and automated progress reporting."
            />
            <FeatureCard
              icon={<Zap className="w-8 h-8" />}
              title="Smart Automation"
              description="Automate routine tasks, send smart notifications, and optimize workflows for maximum efficiency."
            />
          </motion.div>

          {/* Stats Section */}
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-20 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1 }}
          >
            {[
              { number: "10k+", label: "Active Users" },
              { number: "50k+", label: "Projects Completed" },
              { number: "99.9%", label: "Uptime" },
              { number: "24/7", label: "Support" },
            ].map((stat, index) => (
              <motion.div
                key={index}
                className="glass-effect p-6 rounded-xl"
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
              >
                <div className="text-3xl font-bold text-blue-600 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      <NotificationPanel
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={user?.notifications ?? []}
      />
    </DashboardLayout>
  );
}
