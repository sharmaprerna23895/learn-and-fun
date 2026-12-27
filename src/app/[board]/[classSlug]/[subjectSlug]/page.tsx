export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, GraduationCap } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SITE_CONFIG } from "@/lib/config";
import { ChapterAccordion } from "@/components/ChapterAccordion";

export default async function SubjectChaptersPage({
  params,
}: {
  params: Promise<{ board: string; classSlug: string; subjectSlug: string }>;
}) {
  const { board: boardSlug, classSlug, subjectSlug } = await params;
  const supabase = await createClient();

  const [{ data: board }, { data: cls }, { data: subject }] = await Promise.all([
    supabase.from("boards").select("id, name, slug").eq("slug", boardSlug).single(),
    supabase.from("classes").select("id, name, slug").eq("slug", classSlug).single(),
    supabase.from("subjects").select("id, name, slug").eq("slug", subjectSlug).single(),
  ]);

  if (!board || !cls || !subject) notFound();

  const { data: chapters } = await supabase
    .from("chapters")
    .select(
      `
      id,
      chapter_number,
      title,
      lessons (
        id,
        lesson_number,
        title,
        duration,
        notes_pdf_url
      )
    `
    )
    .eq("board_id", board.id)
    .eq("class_id", cls.id)
    .eq("subject_id", subject.id)
    .order("chapter_number", { ascending: true });

  const sortedChapters = (chapters ?? []).map((ch) => ({
    ...ch,
    lessons: (ch.lessons ?? []).sort((a, b) => a.lesson_number - b.lesson_number),
  }));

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

      <section className="mx-auto max-w-4xl px-4 py-10">
        <Link
          href={`/${board.slug}/${cls.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to {cls.name} Subjects
        </Link>

        <div className="mt-4 mb-8">
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
            {board.name} • {cls.name}
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900">{subject.name}</h1>
          <p className="mt-1 text-slate-600">
            Click a chapter below to view its YouTube video lessons and PDF notes.
          </p>
        </div>

        <ChapterAccordion chapters={sortedChapters} />
      </section>
    </main>
  );
}
