import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);

  const assignments = await prisma.assignment.findMany({
    where: {
      authorId: session!.user.id,
    },
    include: {
      _count: {
        select: {
          submissions: true,
          unansweredQuestions: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Assignments</h1>
        <Link
          href="/admin/assignments/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Create Assignment
        </Link>
      </div>

      {assignments.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500 mb-4">No assignments yet</p>
          <Link
            href="/admin/assignments/new"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Create your first assignment →
          </Link>
        </div>
      ) : (
        <div className="grid gap-6">
          {assignments.map((assignment) => (
            <div
              key={assignment.id}
              className="bg-white rounded-lg shadow hover:shadow-md transition p-6"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-1">
                    {assignment.assignmentName}
                  </h2>
                  <p className="text-gray-600">{assignment.companyName}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    assignment.published
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {assignment.published ? "Published" : "Draft"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4 text-sm">
                <div>
                  <span className="text-gray-500">Compensation:</span>
                  <p className="font-medium">{assignment.compensation}</p>
                </div>
                <div>
                  <span className="text-gray-500">Expected Time:</span>
                  <p className="font-medium">{assignment.expectedTime}</p>
                </div>
                <div>
                  <span className="text-gray-500">Submissions:</span>
                  <p className="font-medium">{assignment._count.submissions}</p>
                </div>
              </div>

              {assignment._count.unansweredQuestions > 0 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                  <p className="text-yellow-800 text-sm">
                    ⚠️ {assignment._count.unansweredQuestions} unanswered question
                    {assignment._count.unansweredQuestions > 1 ? "s" : ""}
                  </p>
                </div>
              )}

              <div className="flex space-x-3">
                <Link
                  href={`/admin/assignments/${assignment.id}`}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  View Details
                </Link>
                <Link
                  href={`/admin/assignments/${assignment.id}/submissions`}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Submissions ({assignment._count.submissions})
                </Link>
                {assignment.published && (
                  <Link
                    href={`/assignment/${assignment.id}`}
                    target="_blank"
                    className="text-green-600 hover:text-green-700 text-sm font-medium"
                  >
                    View Public Page →
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}