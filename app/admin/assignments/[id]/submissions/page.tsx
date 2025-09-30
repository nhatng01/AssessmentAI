import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function SubmissionsPage({
  params,
}: {
  params: { id: string };
}) {
  const assignment = await prisma.assignment.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      assignmentName: true,
      companyName: true,
    },
  });

  if (!assignment) {
    notFound();
  }

  const submissions = await prisma.submission.findMany({
    where: { assignmentId: params.id },
    include: {
      chatLogs: {
        orderBy: { timestamp: "asc" },
      },
    },
    orderBy: { submittedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/admin/assignments/${assignment.id}`}
          className="text-blue-600 hover:text-blue-700 text-sm mb-2 inline-block"
        >
          ← Back to Assignment
        </Link>
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Submissions</h1>
        <p className="text-gray-600">
          {assignment.assignmentName} • {assignment.companyName}
        </p>
      </div>

      {submissions.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500">No submissions yet</p>
        </div>
      ) : (
        <div className="space-y-6">
          {submissions.map((submission) => (
            <div key={submission.id} className="bg-white rounded-lg shadow">
              <div className="p-6 border-b border-gray-200">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {submission.firstName} {submission.lastName}
                    </h2>
                    <p className="text-gray-600">{submission.email}</p>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(submission.submittedAt).toLocaleString()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Phone</p>
                    <p className="font-medium">{submission.phone}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Assignment Link</p>
                    <a
                      href={submission.assignmentLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      View Submission →
                    </a>
                  </div>
                  {submission.linkedinUrl && (
                    <div>
                      <p className="text-sm text-gray-500">LinkedIn</p>
                      <a
                        href={submission.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 font-medium"
                      >
                        View Profile →
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {submission.chatLogs.length > 0 && (
                <div className="p-6">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Chat History ({submission.chatLogs.length} messages)
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto space-y-3">
                    {submission.chatLogs.map((log) => (
                      <div
                        key={log.id}
                        className={`flex ${
                          log.sender === "user" ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[80%] rounded-lg px-4 py-2 ${
                            log.sender === "user"
                              ? "bg-blue-600 text-white"
                              : "bg-white text-gray-900 border border-gray-200"
                          }`}
                        >
                          <p className="text-sm">{log.message}</p>
                          <p
                            className={`text-xs mt-1 ${
                              log.sender === "user"
                                ? "text-blue-100"
                                : "text-gray-500"
                            }`}
                          >
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}