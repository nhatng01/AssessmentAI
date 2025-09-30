import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendUnansweredQuestionEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const { message, assignmentId, qaPairs } = await req.json();

    // Build context from Q&A pairs
    const context = qaPairs
      .map((qa: { question: string; answer: string }) =>
        `Q: ${qa.question}\nA: ${qa.answer}`
      )
      .join("\n\n");

    const systemPrompt = `You are a helpful assistant answering questions about a job assignment. Use ONLY the following Q&A database to answer questions. If the answer is not in the database, respond with: "I don't have that information in my knowledge base. Let me check with the team and get back to you. Could you please provide your email address so we can follow up?"

Q&A Database:
${context}

Important rules:
- Only answer based on the Q&A database provided
- Be helpful and professional
- If you don't know, admit it and ask for their email
- Keep responses concise and clear`;

    const response = await fetch("https://api.together.xyz/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.TOGETHER_API_KEY}`,
      },
      body: JSON.stringify({
        model: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
        max_tokens: 512,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error("Together AI API error");
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    // Log the chat message
    await prisma.chatLog.create({
      data: {
        assignmentId,
        message,
        sender: "user",
      },
    });

    await prisma.chatLog.create({
      data: {
        assignmentId,
        message: aiResponse,
        sender: "ai",
      },
    });

    // Check if AI said it doesn't know - log as unanswered question
    const doesntKnow = aiResponse.toLowerCase().includes("don't have that information") ||
                       aiResponse.toLowerCase().includes("check with the team");

    if (doesntKnow) {
      await prisma.unansweredQuestion.create({
        data: {
          assignmentId,
          question: message,
          candidateEmail: "", // Will be updated when candidate provides email
          status: "pending",
        },
      });

      // Send email notification to admin (non-blocking)
      const assignment = await prisma.assignment.findUnique({
        where: { id: assignmentId },
        select: { assignmentName: true },
      });

      if (assignment) {
        // Don't await - send email in background
        sendUnansweredQuestionEmail(
          assignment.assignmentName,
          message,
          "Will be provided on submission",
          assignmentId
        ).catch(console.error);
      }
    }

    return NextResponse.json({ response: aiResponse });
  } catch (error) {
    console.error("Error in chat API:", error);
    return NextResponse.json(
      { error: "Failed to process message" },
      { status: 500 }
    );
  }
}