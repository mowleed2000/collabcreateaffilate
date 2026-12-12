import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { prisma } from "./db";

/** Console plus a file and a database row. There is no SMTP transport yet. */
export async function sendMail(to: string, subject: string, body: string): Promise<void> {
  const rendered = `To: ${to}\nSubject: ${subject}\n\n${body}\n`;
  console.log(`\n----- EMAIL -----\n${rendered}----- END EMAIL -----\n`);
  await prisma.mailLog.create({ data: { to, subject, body } });
  const dir = path.join(process.cwd(), "data");
  await mkdir(dir, { recursive: true });
  await appendFile(path.join(dir, "mail.log"), `\n----- ${new Date().toISOString()} -----\n${rendered}`);
}
