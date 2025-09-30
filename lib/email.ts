import { Resend } from "resend";

// Initialize Resend only if API key is provided
const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function sendUnansweredQuestionEmail(
  assignmentName: string,
  question: string,
  candidateEmail: string,
  assignmentId: string
) {
  try {
    if (!resend) {
      console.log("Resend not configured, skipping email");
      return;
    }

    const adminEmail = process.env.ADMIN_EMAIL!;

    await resend.emails.send({
      from: "Assessment AI <noreply@yourdomain.com>", // You'll need to configure this
      to: adminEmail,
      subject: `New Question on ${assignmentName}`,
      html: `
        <h2>Unanswered Question Alert</h2>
        <p>A candidate has asked a question that the AI couldn't answer:</p>

        <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
          <strong>Question:</strong><br/>
          ${question}
        </div>

        <p><strong>Candidate Email:</strong> ${candidateEmail}</p>
        <p><strong>Assignment:</strong> ${assignmentName}</p>

        <p>
          <a href="${process.env.NEXTAUTH_URL}/admin/assignments/${assignmentId}"
             style="background: #0066cc; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
            View Assignment Dashboard
          </a>
        </p>

        <p style="color: #666; font-size: 12px; margin-top: 30px;">
          You can update the Q&A database in the admin panel to ensure the AI can answer this question in the future.
        </p>
      `,
    });

    console.log("Email sent successfully");
  } catch (error) {
    console.error("Error sending email:", error);
    // Don't throw - we don't want email failures to break the app
  }
}