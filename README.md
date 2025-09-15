TaskHive
TaskHive is a project management platform designed to simplify collaboration between managers and team members.
It enables task tracking, role-based dashboards, secure access with JWT, and automated notifications, built with a Next.js frontend and a Spring Boot microservices backend.



Features
Secure authentication and role-based authorization
Manager and member dashboards with protected routes
Real-time and email notifications (SMTP)
Automatic scheduling for alerts and session cleanup
Service discovery and load balancing with Eureka

Tech Stack
Frontend: Next.js, React, AuthContext
Backend: Spring Boot Microservices, Spring Security, JWT, SMTP, Scheduler, Eureka Server

Architecture
Frontend: Handles UI, authentication context, and route protection
Backend: Microservices for authentication, users, projects, notifications
Eureka Server: Service discovery and inter-service communication

Session Management
JWT-based session handling
Expiry tracking with auto logout
Scheduler for clearing inactive sessions
