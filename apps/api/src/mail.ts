function appOrigin() {
  const raw = process.env.WEB_ORIGIN || "http://127.0.0.1:4317";
  return raw.split(",")[0].trim().replace(/\/$/, "");
}

export function authLink(path: string, token: string) {
  const url = new URL(path, `${appOrigin()}/`);
  url.searchParams.set("token", token);
  return url.toString();
}

export async function sendAuthMail(input: {
  to: string;
  subject: string;
  text: string;
}): Promise<boolean> {
  const smtp = process.env.SMTP_URL?.trim();
  if (!smtp) {
    if (process.env.NODE_ENV !== "production") {
      // eslint-disable-next-line no-console
      console.log(`[socion mail] ${input.subject} to=${input.to}`);
    }
    return false;
  }
  const nodemailer = await import("nodemailer");
  const transport = nodemailer.createTransport(smtp);
  await transport.sendMail({
    from: process.env.SMTP_FROM || "Socion <no-reply@localhost>",
    to: input.to,
    subject: input.subject,
    text: input.text,
  });
  return true;
}
