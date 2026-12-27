export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, GraduationCap } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SITE_CONFIG } from "@/lib/config";

export default async function ClassSubjectsPage({
  params,
}: {
  params: Promise<{ board: string; classSlug: string }>;
}) {
  const { board: boardSlug, classSlug } = await params;
  const supabase = await createClient();

  const [{ data: board }, { data: cls }, { data: subjects }] = await Promise.all([
    supabase.from("boards").select("id, name, slug").eq("slug", boardSlug).single(),
    supabase.from("classes").select("id, name, slug").eq("slug", classSlug).single(),
    supabase.from("subjects").select("id, name, slug").order("display_order", { ascending: true }),
  ]);

  if (!board || !cls) notFound();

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
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
          >
            Admin
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Classes
        </Link>

        <div className="mt-4">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
            {board.name}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900">{cls.name} Subjects</h1>
          <p className="mt-1 text-slate-600">Select a subject to explore chapter-wise video lectures.</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(subjects ?? []).map((subject) => (
            <Link
              key={subject.id}
              href={`/${board.slug}/${cls.slug}/${subject.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">{subject.name}</h2>
              </div>

              <div className="mt-6 flex items-center gap-1 text-sm font-semibold text-indigo-600">
                <span>View Chapters</span>
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
