export async function POST(request: Request) {
  try {
    const projectData = await request.json();

    // Validate required fields
    if (!projectData.title || !projectData.description) {
      return Response.json(
        { message: 'Title and description are required' },
        { status: 400 }
      );
    }

    // In a real application, you would:
    // 1. Validate user permissions
    // 2. Save to database
    // 3. Send notifications to team members
    // 4. Create initial tasks

    const newProject = {
      id: Date.now().toString(),
      ...projectData,
      status: 'active',
      createdAt: new Date().toISOString(),
      tasksCompleted: 0,
      totalTasks: projectData.tasks?.length || 0,
    };

    return Response.json({
      message: 'Project created successfully',
      project: newProject,
    });
  } catch (error) {
    return Response.json(
      { message: 'Failed to create project' },
      { status: 500 }
    );
  }
}