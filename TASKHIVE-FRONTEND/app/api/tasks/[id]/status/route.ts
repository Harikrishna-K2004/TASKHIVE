export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { status } = await request.json();
    const taskId = params.id;

    // Validate status
    const validStatuses = ['todo', 'in-progress', 'review', 'completed'];
    if (!validStatuses.includes(status)) {
      return Response.json(
        { message: 'Invalid status' },
        { status: 400 }
      );
    }

    // In a real application, you would:
    // 1. Validate user permissions
    // 2. Update task in database
    // 3. Send notifications to relevant users
    // 4. Update project progress

    return Response.json({
      message: 'Task status updated successfully',
      taskId,
      status,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    return Response.json(
      { message: 'Failed to update task status' },
      { status: 500 }
    );
  }
}