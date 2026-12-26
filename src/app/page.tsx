import { WorkloadBuilder } from "@/components/workload-builder";

export default function Home() {
  return (
    <main>
      <header className="mx-auto max-w-3xl px-6 pt-16 pb-10">
        <p className="text-sm tracking-wide text-muted uppercase">Cutline</p>
        <h1 className="mt-4 font-display text-5xl leading-tight text-balance sm:text-6xl">
          Know what your LLM bill should be.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-pretty text-muted">
          Describe your workload and see, line by line, where you are overpaying
          and by how much. No sign-up until you want to keep the report.
        </p>
      </header>
      <WorkloadBuilder />
    </main>
  );
}