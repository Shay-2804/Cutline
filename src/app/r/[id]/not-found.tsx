import Link from "next/link";

export default function ReportNotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-6">
      <p className="text-sm tracking-wide text-muted uppercase">Cutline</p>
      <h1 className="mt-4 font-display text-4xl text-balance">
        We could not find that report
      </h1>
      <p className="mt-4 text-muted">
        The link may be mistyped, or the report may no longer exist. You can run
        a fresh check in a minute.
      </p>
      <Link
        href="/"
        className="mt-8 w-fit rounded-full bg-moss px-6 py-3 text-sm font-medium text-paper hover:bg-moss/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-moss"
      >
        Check your own stack
      </Link>
    </main>
  );
}