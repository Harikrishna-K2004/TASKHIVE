export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const skill = url.searchParams.get('skill');
    const role = url.searchParams.get('role');

    // Mock members data
    let members = [
      { id: '1', name: 'John Doe', skill: 'Frontend', role: 'Developer', email: 'john@example.com' },
      { id: '2', name: 'Jane Smith', skill: 'Backend', role: 'Developer', email: 'jane@example.com' },
      { id: '3', name: 'Bob Johnson', skill: 'Design', role: 'Designer', email: 'bob@example.com' },
      { id: '4', name: 'Alice Wilson', skill: 'QA', role: 'Tester', email: 'alice@example.com' },
      { id: '5', name: 'Charlie Brown', skill: 'DevOps', role: 'Engineer', email: 'charlie@example.com' },
      { id: '6', name: 'Diana Ross', skill: 'Frontend', role: 'Developer', email: 'diana@example.com' },
      { id: '7', name: 'Edward Norton', skill: 'Backend', role: 'Developer', email: 'edward@example.com' },
      { id: '8', name: 'Fiona Apple', skill: 'Design', role: 'Designer', email: 'fiona@example.com' },
    ];

    // Filter by skill if provided
    if (skill && skill !== 'all') {
      members = members.filter(member => 
        member.skill.toLowerCase() === skill.toLowerCase()
      );
    }

    // Filter by role if provided
    if (role && role !== 'all') {
      members = members.filter(member => 
        member.role.toLowerCase() === role.toLowerCase()
      );
    }

    return Response.json(members);
  } catch (error) {
    return Response.json(
      { message: 'Failed to fetch members' },
      { status: 500 }
    );
  }
}