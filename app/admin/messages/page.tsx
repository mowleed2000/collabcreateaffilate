import { prisma } from "@/lib/db";
import { formatWhenTime } from "@/lib/format";

export default async function MessagesPage() {
  const messages = await prisma.mailLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 });

  return (
    <div>
      <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>Message log</h1>
      <p className="lede">Password resets and application links are written here, to the server console, and to data/mail.log. There is no SMTP transport yet. Reset links in this log are live secrets. Keep admin access tight.</p>
      {messages.length === 0 ? <p>No messages yet.</p> : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>When</th><th>To</th><th>Message</th></tr>
            </thead>
            <tbody>
              {messages.map((message) => (
                <tr key={message.id}>
                  <td>{formatWhenTime(message.createdAt)}</td>
                  <td>{message.to}</td>
                  <td>
                    <strong>{message.subject}</strong>
                    <details>
                      <summary>Read</summary>
                      <pre style={{ whiteSpace: "pre-wrap" }}>{message.body}</pre>
                    </details>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
