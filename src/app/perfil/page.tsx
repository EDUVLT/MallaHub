import type { Metadata } from "next";
import { Profile } from "./profile";

export const metadata: Metadata = { title: "Mi perfil · MallaHub" };

export default function ProfilePage() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Mi perfil</h1>
      <Profile />
    </main>
  );
}
