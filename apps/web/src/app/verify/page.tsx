export default function VerifyPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-4xl text-paper">Email verification</h1>
      <p className="mt-4 leading-7 text-muted">
        In this environment email delivery is logged rather than sent, so new accounts are treated
        as verified. If you arrived from a token link, you can continue to your profile.
      </p>
    </div>
  );
}
