"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type QAPair = {
  id: string;
  question: string;
  answer: string;
};

export default function NewAssignment() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [companyName, setCompanyName] = useState("");
  const [assignmentName, setAssignmentName] = useState("");
  const [compensation, setCompensation] = useState("");
  const [expectedTime, setExpectedTime] = useState("");
  const [details, setDetails] = useState("");
  const [qaPairs, setQaPairs] = useState<QAPair[]>([
    { id: crypto.randomUUID(), question: "", answer: "" },
  ]);

  const addQAPair = () => {
    setQaPairs([...qaPairs, { id: crypto.randomUUID(), question: "", answer: "" }]);
  };

  const removeQAPair = (id: string) => {
    setQaPairs(qaPairs.filter((qa) => qa.id !== id));
  };

  const updateQAPair = (id: string, field: "question" | "answer", value: string) => {
    setQaPairs(
      qaPairs.map((qa) => (qa.id === id ? { ...qa, [field]: value } : qa))
    );
  };

  const handleSubmit = async (e: React.FormEvent, publish: boolean) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          assignmentName,
          compensation,
          expectedTime,
          details,
          qaPairs: qaPairs.filter((qa) => qa.question && qa.answer),
          published: publish,
        }),
      });

      if (!response.ok) throw new Error("Failed to create assignment");

      const data = await response.json();
      router.push(`/admin/assignments/${data.id}`);
    } catch (error) {
      alert("Error creating assignment");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Create New Assignment</h1>

      <form className="space-y-6">
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Assignment Details
          </h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Company Name
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Assignment Name
            </label>
            <input
              type="text"
              value={assignmentName}
              onChange={(e) => setAssignmentName(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Compensation
              </label>
              <input
                type="text"
                value={compensation}
                onChange={(e) => setCompensation(e.target.value)}
                placeholder="e.g., $500 or Unpaid"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Expected Time
              </label>
              <input
                type="text"
                value={expectedTime}
                onChange={(e) => setExpectedTime(e.target.value)}
                placeholder="e.g., 2-3 hours"
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Assignment Details
            </label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={6}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Describe the assignment requirements, deliverables, etc."
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Q&A Database</h2>
            <button
              type="button"
              onClick={addQAPair}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              + Add Q&A
            </button>
          </div>

          <div className="space-y-4">
            {qaPairs.map((qa, index) => (
              <div key={qa.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm font-medium text-gray-700">
                    Q&A #{index + 1}
                  </span>
                  {qaPairs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQAPair(qa.id)}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Question
                    </label>
                    <input
                      type="text"
                      value={qa.question}
                      onChange={(e) => updateQAPair(qa.id, "question", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="What question might candidates ask?"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Answer
                    </label>
                    <textarea
                      value={qa.answer}
                      onChange={(e) => updateQAPair(qa.id, "answer", e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="AI will use this answer when candidates ask this question"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={(e) => handleSubmit(e, false)}
            disabled={loading}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Save as Draft
          </button>
          <button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Creating..." : "Publish Assignment"}
          </button>
        </div>
      </form>
    </div>
  );
}