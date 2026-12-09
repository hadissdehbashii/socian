import { ViewTransition } from "react";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition default="none" enter="fade-in" exit="fade-out">
      {children}
    </ViewTransition>
  );
}
