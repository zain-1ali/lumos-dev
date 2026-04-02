import { redirect } from "next/navigation";

import { auth } from "@/auth";

export default async function ProtectedPage() {
  const session = await auth();

  // Middleware should catch this, but just in case:
  if (!session) {
    redirect("/api/auth/signin");
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-8">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 max-w-lg w-full shadow-2xl">
        <h1 className="text-2xl font-bold mb-4">Protected Route 🔒</h1>
        <p className="text-zinc-400 mb-6">
          This page can only be viewed by authenticated users.
        </p>

        <div className="bg-black/50 p-4 rounded-xl border border-zinc-800 break-all mb-6">
          <pre className="text-sm text-green-400 whitespace-pre-wrap">
            {JSON.stringify(session, null, 2)}
          </pre>
        </div>

        <form
          action={async () => {
            "use server";
            const { signOut } = await import("@/auth");
            await signOut();
          }}
        >
          <button
            type="submit"
            className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors"
          >
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
