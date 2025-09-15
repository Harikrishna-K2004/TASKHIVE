export async function GET(request: Request) {
  try {
    // Mock data for manager projects
    const projects = [
      {
        id: '1',
        title: 'E-commerce Platform',
        description: 'Build a modern e-commerce platform with React and Node.js',
        status: 'active',
        dueDate: '2025-02-15',
        teamSize: 5,
        tasksCompleted: 8,
        totalTasks: 12,
        members: [
          { id: '1', name: 'John Doe', skill: 'Frontend', role: 'Developer' },
          { id: '2', name: 'Jane Smith', skill: 'Backend', role: 'Developer' },
          { id: '3', name: 'Bob Johnson', skill: 'Design', role: 'Designer' },
        ],
        tasks: [
          {
            id: '1',
            title: 'Design Homepage',
            description: 'Create wireframes and mockups for the homepage',
            status: 'completed',
            assignee: 'John Doe',
            dueDate: '2025-01-15',
            priority: 'high',
          },
          {
            id: '2',
            title: 'Implement Authentication',
            description: 'Set up user authentication with JWT',
            status: 'in-progress',
            assignee: 'John Doe',
            dueDate: '2025-01-20',
            priority: 'high',
          },
          {
            id: '3',
            title: 'Product Catalog',
            description: 'Build product listing and search functionality',
            status: 'todo',
            assignee: 'Jane Smith',
            dueDate: '2025-01-25',
            priority: 'medium',
          },
          {
            id: '4',
            title: 'Payment Integration',
            description: 'Integrate Stripe payment processing',
            status: 'todo',
            assignee: 'Jane Smith',
            dueDate: '2025-02-01',
            priority: 'high',
          },
        ],
      },
      {
        id: '2',
        title: 'TaskHive Mobile App',
        description: 'Mobile application for TaskHive project management',
        status: 'active',
        dueDate: '2025-03-01',
        teamSize: 3,
        tasksCompleted: 3,
        totalTasks: 8,
        members: [
          { id: '1', name: 'John Doe', skill: 'Frontend', role: 'Developer' },
          { id: '3', name: 'Bob Johnson', skill: 'Design', role: 'Designer' },
          { id: '4', name: 'Alice Wilson', skill: 'QA', role: 'Tester' },
        ],
        tasks: [
          {
            id: '5',
            title: 'UI Design System',
            description: 'Create consistent design system for mobile app',
            status: 'completed',
            assignee: 'Bob Johnson',
            dueDate: '2025-01-10',
            priority: 'high',
          },
          {
            id: '6',
            title: 'Navigation Setup',
            description: 'Implement React Navigation',
            status: 'in-progress',
            assignee: 'John Doe',
            dueDate: '2025-01-18',
            priority: 'medium',
          },
        ],
      },
      {
        id: '3',
        title: 'Company Website Redesign',
        description: 'Complete redesign of company website',
        status: 'completed',
        dueDate: '2024-12-31',
        completedDate: '2024-12-28',
        teamSize: 4,
        tasksCompleted: 10,
        totalTasks: 10,
        members: [],
        tasks: [],
      },
    ];

    return Response.json(projects);
  } catch (error) {
    return Response.json(
      { message: 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}