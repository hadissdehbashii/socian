export function skipEmailVerification() {
  return process.env.NODE_ENV !== "production" && process.env.EMAIL_DELIVERY === "log";
}
