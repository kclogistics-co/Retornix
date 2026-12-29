import { ThemeToggle } from "./ThemeToggle";

export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ThemeToggle />
      {children}
    </>
  );
}
