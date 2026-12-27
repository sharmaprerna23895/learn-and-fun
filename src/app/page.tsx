export const instant = false;
import Link from "next/link";
import { BookOpen, ArrowRight, GraduationCap } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SITE_CONFIG } from "@/lib/config";


export default async function HomePage() {
  const supabase = await createClient();

  const [{ data: boards, error: boardsError }, { data: classes, error: classesError }] =
    await Promise.all([
      supabase
        .from("boards")
        .select("id, name, slug")
        .order("display_order", { ascending: true }),
      supabase
        .from("classes")
        .select("id, name, slug, grade_number")
        .order("grade_number", { ascending: true }),
    ]);

  const activeBoard = boards?.[0] ?? {
    name: "CBSE",
    slug: SITE_CONFIG.defaultBoardSlug,
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-indigo-600">
            <GraduationCap className="h-7 w-7" />
            <span>{SITE_CONFIG.name}</span>
          </Link>

          <Link
            href="/admin"
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600"
          >
            Admin
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-14 text-center">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
          {boards && boards.length > 1
            ? boards.map((b) => b.name).join(" • ")
            : `${activeBoard.name} Board`}
        </span>

        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Learn smarter with {SITE_CONFIG.name}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          {SITE_CONFIG.tagline}
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <div className="mb-6 flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-indigo-600" />
          <h2 className="text-xl font-bold text-slate-900">Choose Your Class</h2>
        </div>

        {boardsError || classesError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Supabase Error: {boardsError?.message || classesError?.message}
            make sure the SQL schema has been run.
          </div>
        ) : !classes || classes.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
            No active classes found. Toggle <code>is_active</code> to <code>true</code> in your
            Supabase <code>classes</code> table.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {classes.map((cls) => (
              <Link
                key={cls.id}
                href={`/${activeBoard.slug}/${cls.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md"
              >
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                    {activeBoard.name}
                  </span>
                  <h3 className="mt-1 text-2xl font-bold text-slate-900">{cls.name}</h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Physics, Chemistry, Maths, Biology, Sanskrit & more
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-1 text-sm font-semibold text-indigo-600">
                  <span>View Subjects</span>
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
