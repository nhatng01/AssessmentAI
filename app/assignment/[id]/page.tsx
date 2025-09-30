import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import AssignmentClient from "./AssignmentClient";

export default async function AssignmentPage({
  params,
}: {
  params: { id: string };
}) {
  const assignment = await prisma.assignment.findUnique({
    where: { id: params.id, published: true },
    include: {
      qaPairs: true,
    },
  });

  if (!assignment) {
    notFound();
  }

  return <AssignmentClient assignment={assignment} />;
}