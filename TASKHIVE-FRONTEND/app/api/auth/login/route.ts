export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    // Validate input
    if (!email || !password) {
      return Response.json(
        { message: 'Missing email or password' },
        { status: 400 }
      );
    }

    // Mock authentication - in real app, verify against database
    const mockUsers = [
      { id: '1', email: 'john@example.com', password: 'password', name: 'John Doe', role: 'team-member' },
      { id: '2', email: 'jane@example.com', password: 'password', name: 'Jane Smith', role: 'manager' },
    ];

    const user = mockUsers.find(u => u.email === email && u.password === password);

    if (!user) {
      return Response.json(
        { message: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // In a real application, you would:
    // 1. Generate JWT token
    // 2. Set secure HTTP-only cookie
    // 3. Return user data without password

    return Response.json({
      message: 'Login successful',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token: 'mock-jwt-token', // In real app, generate actual JWT
    });
  } catch (error) {
    return Response.json(
      { message: 'Internal server error' },
      { status: 500 }
    );
  }
}