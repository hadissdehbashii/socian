export default function VerifyPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-4xl text-paper">Email verification</h1>
      <p className="mt-4 leading-7 text-muted">
        Check your email for a verification link. Production accounts cannot sign in until that
        step is complete. Local development with logged mail may skip this.
      </p>
    </div>
  );
}
