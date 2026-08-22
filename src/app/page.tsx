import Link from "next/link";

const features = [
  {
    icon: "⚡",
    title: "Real-time, always",
    body: "Messages land the instant they're sent — no refresh, no waiting. Powered by a persistent WebSocket connection under the hood.",
  },
  {
    icon: "👥",
    title: "Groups that make sense",
    body: "Spin up a group in seconds, manage admins, and add or remove people without losing the thread of the conversation.",
  },
  {
    icon: "🧭",
    title: "Never lose your place",
    body: "Scrolled up to read something earlier? PingBoard won't yank you back down — it quietly waits and shows a 'new messages' pill instead.",
  },
];

export default function LandingPage() {
  return (
    <main className="flex-1 bg-gradient-to-b from-neutral-50 to-white">
      {/* Hero */}
      <section className="mx-auto flex max-w-4xl flex-col items-center px-6 pt-24 pb-20 text-center">
        <span className="mb-4 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-500">
          Now with live groups
        </span>
        <h1 className="text-4xl font-semibold tracking-tight text-neutral-900 sm:text-6xl">
          Conversations that
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-neutral-900 to-neutral-500">
            keep up with you
          </span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-neutral-500">
          PingBoard is a real-time chat built for speed — one-to-one or
          group, delivered instantly, with none of the jank.
        </p>
        <div className="mt-8 flex gap-3">
          <Link
            href="/login"
            className="rounded-full bg-neutral-900 px-6 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-neutral-700"
          >
            Try the demo
          </Link>
          <a
            href="#features"
            className="rounded-full border border-neutral-200 px-6 py-3 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100"
          >
            See what&apos;s inside
          </a>
        </div>
      </section>

      {/* Product preview mock */}
      <section className="mx-auto max-w-3xl px-6 pb-24">
        <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl">
          <div className="flex items-center gap-1.5 border-b border-neutral-100 px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-300" />
          </div>
          <div className="space-y-2 bg-neutral-50 p-6">
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-sm border border-neutral-200 bg-white px-3.5 py-2 text-sm shadow-sm">
                Landing page ready for review?
              </div>
            </div>
            <div className="flex justify-end">
              <div className="rounded-2xl rounded-br-sm bg-neutral-900 px-3.5 py-2 text-sm text-white shadow-sm">
                Just shipped it 🚀
              </div>
            </div>
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-sm border border-neutral-200 bg-white px-3.5 py-2 text-sm shadow-sm">
                Nice — reviewing now.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-5xl px-6 pb-28">
        <div className="grid gap-6 sm:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"
            >
              <span className="text-2xl">{f.icon}</span>
              <h3 className="mt-3 font-semibold text-neutral-900">
                {f.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">
                {f.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-neutral-200 px-6 py-8 text-center text-xs text-neutral-400">
        Built as a take-home assignment. Not a real product &mdash; yet.
      </footer>
    </main>
  );
}
