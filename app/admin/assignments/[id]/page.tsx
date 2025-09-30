import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function AssignmentDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const assignment = await prisma.assignment.findUnique({
    where: { id: params.id },
    include: {
      qaPairs: true,
      unansweredQuestions: {
        where: { status: "pending" },
        orderBy: { createdAt: "desc" },
      },
      _count: {
        select: {
          submissions: true,
        },
      },
    },
  });

  if (!assignment) {
    notFound();
  }

  const publicUrl = `${process.env.NEXTAUTH_URL}/assignment/${assignment.id}`;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {assignment.assignmentName}
          </h1>
          <p className="text-gray-600">{assignment.companyName}</p>
        </div>
        <span
          className={`px-4 py-2 rounded-full text-sm font-medium ${
            assignment.published
              ? "bg-green-100 text-green-800"
              : "bg-gray-100 text-gray-800"
          }`}
        >
          {assignment.published ? "Published" : "Draft"}
        </span>
      </div>

      {assignment.published && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800 mb-2 font-medium">Public Link:</p>
          <div className="flex space-x-2">
            <input
              type="text"
              value={publicUrl}
              readOnly
              className="flex-1 px-3 py-2 bg-white border border-blue-200 rounded text-sm"
            />
            <button
              onClick={() => navigator.clipboard.writeText(publicUrl)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
            >
              Copy
            </button>
            <Link
              href={`/assignment/${assignment.id}`}
              target="_blank"
              className="px-4 py-2 bg-white border border-blue-600 text-blue-600 rounded hover:bg-blue-50 text-sm"
            >
              Open
            </Link>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500 mb-1">Compensation</p>
          <p className="text-xl font-semibold">{assignment.compensation}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500 mb-1">Expected Time</p>
          <p className="text-xl font-semibold">{assignment.expectedTime}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm text-gray-500 mb-1">Total Submissions</p>
          <p className="text-xl font-semibold">{assignment._count.submissions}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-3">Assignment Details</h2>
        <p className="text-gray-700 whitespace-pre-wrap">{assignment.details}</p>
      </div>

      {assignment.unansweredQuestions.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-yellow-900 mb-4">
            ⚠️ Unanswered Questions ({assignment.unansweredQuestions.length})
          </h2>
          <div className="space-y-3">
            {assignment.unansweredQuestions.map((uq) => (
              <div key={uq.id} className="bg-white rounded p-4">
                <p className="text-gray-900 mb-2">{uq.question}</p>
                <p className="text-sm text-gray-500">
                  {uq.candidateEmail || "Email not provided yet"} •{" "}
                  {new Date(uq.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
          <p className="text-sm text-yellow-800 mt-4">
            Consider adding these questions to your Q&A database below.
          </p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Q&A Database</h2>
        {assignment.qaPairs.length === 0 ? (
          <p className="text-gray-500">No Q&A pairs yet</p>
        ) : (
          <div className="space-y-4">
            {assignment.qaPairs.map((qa, index) => (
              <div key={qa.id} className="border border-gray-200 rounded-lg p-4">
                <div className="mb-2">
                  <span className="text-xs font-semibold text-gray-500">
                    Q&A #{index + 1}
                  </span>
                </div>
                <div className="mb-3">
                  <p className="text-sm font-medium text-gray-700 mb-1">Question:</p>
                  <p className="text-gray-900">{qa.question}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">Answer:</p>
                  <p className="text-gray-900">{qa.answer}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex space-x-4">
        <Link
          href={`/admin/assignments/${assignment.id}/submissions`}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          View Submissions ({assignment._count.submissions})
        </Link>
      </div>
    </div>
  );
}