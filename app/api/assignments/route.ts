import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      companyName,
      assignmentName,
      compensation,
      expectedTime,
      details,
      qaPairs,
      published,
    } = body;

    const assignment = await prisma.assignment.create({
      data: {
        companyName,
        assignmentName,
        compensation,
        expectedTime,
        details,
        published,
        authorId: session.user.id,
        qaPairs: {
          create: qaPairs.map((qa: { question: string; answer: string }) => ({
            question: qa.question,
            answer: qa.answer,
          })),
        },
      },
    });

    return NextResponse.json(assignment);
  } catch (error) {
    console.error("Error creating assignment:", error);
    return NextResponse.json(
      { error: "Failed to create assignment" },
      { status: 500 }
    );
  }
}