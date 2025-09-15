export async function GET(request: Request) {
  try {
    // Mock data for team member projects
    const projects = [
      {
        id: '1',
        title: 'E-commerce Platform',
        description: 'Build a modern e-commerce platform with React and Node.js',
        status: 'active',
        dueDate: '2025-02-15',
        tasksCompleted: 8,
        totalTasks: 12,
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
        ],
      },
      {
        id: '2',
        title: 'TaskHive Mobile App',
        description: 'Mobile application for TaskHive project management',
        status: 'active',
        dueDate: '2025-03-01',
        tasksCompleted: 3,
        totalTasks: 8,
        tasks: [
          {
            id: '4',
            title: 'UI Design System',
            description: 'Create consistent design system for mobile app',
            status: 'completed',
            assignee: 'Bob Johnson',
            dueDate: '2025-01-10',
            priority: 'high',
          },
          {
            id: '5',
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
        tasksCompleted: 10,
        totalTasks: 10,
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