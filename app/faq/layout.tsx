import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Questions — Yosh",
  description: "How to connect an agent, set spending limits and check what you paid for with Yosh.",
};

export default function FAQLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
