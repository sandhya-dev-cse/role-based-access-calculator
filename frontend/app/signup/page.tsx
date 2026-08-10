import Link from "next/link";
export default function Signup() {
  return (
    <main className="min-h-screen bg-zinc-950 flex items-center justify-center">
      <div className="w-full max-w-md bg-zinc-900 rounded-3xl shadow-2xl p-8 border border-zinc-800">

        <h1 className="text-4xl font-bold text-white text-center">
          Create Account
        </h1>

        <p className="text-gray-400 text-center mt-2">
          Register to continue
        </p>

        <div className="mt-8 space-y-4">

          <input
            type="text"
            placeholder="Full Name"
            className="w-full p-3 rounded-xl bg-zinc-800 text-white border border-zinc-700 outline-none"
          />

          <input
            type="email"
            placeholder="Email"
            className="w-full p-3 rounded-xl bg-zinc-800 text-white border border-zinc-700 outline-none"
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full p-3 rounded-xl bg-zinc-800 text-white border border-zinc-700 outline-none"
          />

          <select
            className="w-full p-3 rounded-xl bg-zinc-800 text-white border border-zinc-700 outline-none"
          >
            <option>Admin</option>
            <option>Manager</option>
            <option>Member</option>
          </select>

          <button
            className="w-full bg-violet-600 hover:bg-violet-700 text-white py-3 rounded-xl font-semibold transition"
          >
            Create Account
            <p className="text-center text-gray-400 mt-6">
  Already have an account?{" "}
  <Link
    href="/"
    className="text-violet-400 hover:text-violet-300"
  >
    Login
  </Link>
</p>
            
          </button>

        </div>

      </div>
    </main>
  );
}