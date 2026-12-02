import { Skeleton } from "@/components/ui/Skeleton";

const sectionClass = "space-y-5 rounded-xl border border-border bg-bg-surface p-5 shadow-sm sm:p-7";

function FieldSkeleton({ className = "" }: { className?: string }) {
  return <div className={className}><Skeleton className="mb-2 h-4 w-28" /><Skeleton className="h-11 w-full rounded-lg" /></div>;
}

function SectionHeading({ titleWidth = "w-52" }: { titleWidth?: string }) {
  return <div className="space-y-2"><Skeleton className={`h-6 ${titleWidth}`} /><Skeleton className="h-4 w-3/4 max-w-lg" /></div>;
}

export function PropertyFormSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-16" role="status" aria-busy="true">
      <span className="sr-only">Loading property form</span>
      <header className="space-y-3">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-3 w-64" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-full max-w-2xl" />
      </header>

      <div className="space-y-6">
        <section className={sectionClass}>
          <SectionHeading />
          <FieldSkeleton />
          <div><Skeleton className="mb-2 h-4 w-28" /><Skeleton className="h-32 w-full rounded-lg" /></div>
          <div className="grid gap-4 sm:grid-cols-2"><FieldSkeleton /><FieldSkeleton /></div>
        </section>

        <section className={sectionClass}>
          <SectionHeading titleWidth="w-64" />
          <div className="grid gap-4 sm:grid-cols-2"><FieldSkeleton /><FieldSkeleton /><FieldSkeleton /><FieldSkeleton /><FieldSkeleton /><FieldSkeleton /><FieldSkeleton /></div>
        </section>

        <section className={sectionClass}>
          <SectionHeading titleWidth="w-32" />
          <div className="grid gap-4 sm:grid-cols-3"><FieldSkeleton /><FieldSkeleton /><FieldSkeleton /></div>
          <div><Skeleton className="mb-2 h-4 w-32" /><Skeleton className="h-20 w-full rounded-lg" /></div>
        </section>

        <section className={sectionClass}>
          <SectionHeading titleWidth="w-56" />
          <div className="grid gap-4 sm:grid-cols-2"><FieldSkeleton /><div className="space-y-2"><Skeleton className="h-4 w-28" /><Skeleton className="h-11 w-full rounded-lg" /></div></div>
          <div><Skeleton className="mb-2 h-4 w-24" /><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <Skeleton key={index} className="h-10 rounded-lg" />)}</div></div>
        </section>

        <section className={sectionClass}>
          <SectionHeading titleWidth="w-48" />
          {Array.from({ length: 3 }, (_, index) => <div key={index} className="grid gap-4 rounded-lg border border-border p-4 sm:grid-cols-[180px_1fr]"><Skeleton className="h-36 w-full rounded-lg" /><div className="space-y-4"><Skeleton className="h-4 w-32" /><Skeleton className="h-10 w-full rounded-lg" /></div></div>)}
        </section>

        <div className="flex justify-end gap-3 border-t border-border pt-5"><Skeleton className="h-11 w-28 rounded-lg" /><Skeleton className="h-11 w-40 rounded-lg" /></div>
      </div>
    </div>
  );
}
