let feedbacks = [];

export async function GET() {
  return Response.json(feedbacks);
}

export async function POST(request) {
  const body = await request.json();

  if (!body.name || !body.email || !body.feedback) {
    return Response.json({ error: "All fields are required!" }, { status: 400 });
  }

  const newFeedback = {
    id: Date.now(),
    name: body.name,
    email: body.email,
    feedback: body.feedback,
  };

  feedbacks.push(newFeedback);

  return Response.json({ message: "Feedback submitted!", feedback: newFeedback });
}
