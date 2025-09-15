export async function GET(request: Request) {
  try {
    // Mock notifications data
    const notifications = [
      {
        id: '1',
        type: 'task',
        title: 'Task Completed',
        message: 'John Doe marked "Design Homepage" as completed',
        time: '2 minutes ago',
        read: false,
        userId: '1',
      },
      {
        id: '2',
        type: 'deadline',
        title: 'Deadline Reminder',
        message: 'Project "TaskHive Mobile App" is due in 2 days',
        time: '1 hour ago',
        read: false,
        userId: '1',
      },
      {
        id: '3',
        type: 'message',
        title: 'New Comment',
        message: 'Jane Smith commented on your task',
        time: '3 hours ago',
        read: true,
        userId: '1',
      },
      {
        id: '4',
        type: 'project',
        title: 'Project Update',
        message: 'New member added to "E-commerce Platform"',
        time: '1 day ago',
        read: true,
        userId: '1',
      },
    ];

    return Response.json(notifications);
  } catch (error) {
    return Response.json(
      { message: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { type, title, message, userId } = await request.json();

    // Create new notification
    const notification = {
      id: Date.now().toString(),
      type,
      title,
      message,
      time: 'just now',
      read: false,
      userId,
      createdAt: new Date().toISOString(),
    };

    // In a real application, you would:
    // 1. Save to database
    // 2. Send real-time notification via WebSocket
    // 3. Send email/push notification if configured

    return Response.json({
      message: 'Notification created successfully',
      notification,
    });
  } catch (error) {
    return Response.json(
      { message: 'Failed to create notification' },
      { status: 500 }
    );
  }
}