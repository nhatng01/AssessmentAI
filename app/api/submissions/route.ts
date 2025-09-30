import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const {
      assignmentId,
      firstName,
      lastName,
      email,
      phone,
      assignmentLink,
      linkedinUrl,
      chatHistory,
    } = await req.json();

    const submission = await prisma.submission.create({
      data: {
        assignmentId,
        firstName,
        lastName,
        email,
        phone,
        assignmentLink,
        linkedinUrl,
        status: "pending",
      },
    });

    // Link chat logs to this submission
    if (chatHistory && chatHistory.length > 0) {
      // Get recent chat logs for this assignment that aren't linked to a submission yet
      const recentLogs = await prisma.chatLog.findMany({
        where: {
          assignmentId,
          submissionId: null,
        },
        orderBy: {
          timestamp: "desc",
        },
      });

      // Link them to this submission
      await prisma.chatLog.updateMany({
        where: {
          id: { in: recentLogs.map((log) => log.id) },
        },
        data: {
          submissionId: submission.id,
        },
      });
    }

    // Update any unanswered questions with candidate email
    await prisma.unansweredQuestion.updateMany({
      where: {
        assignmentId,
        candidateEmail: "",
      },
      data: {
        candidateEmail: email,
      },
    });

    return NextResponse.json(submission);
  } catch (error) {
    console.error("Error creating submission:", error);
    return NextResponse.json(
      { error: "Failed to submit assignment" },
      { status: 500 }
    );
  }
}