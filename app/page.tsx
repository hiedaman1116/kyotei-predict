import { redirect } from "next/navigation";

function todayJst(): string {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

export default function Home() {
  redirect(`/races/${todayJst()}`);
}
