export const instant = false;

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, GraduationCap, PlayCircle, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { SITE_CONFIG } from "@/lib/config";
import { YouTubePlayer } from "@/components/YouTubePlayer";

export default async function WatchLessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const supabase = await createClient();

  const { data: lesson } = await supabase
    .from("lessons")
    .select(
      `
      id,
      lesson_number,
      title,
      description,
      video_id,
      duration,
      notes_pdf_url,
      chapter_id,
      chapters (
        id,
        chapter_number,
        title,
        boards ( name, slug ),
        classes ( name, slug ),
        subjects ( name, slug )
      )
    `
    )
    .eq("id", lessonId)
    .single();

  if (!lesson || !lesson.chapters) notFound();

  const chapter = lesson.chapters as unknown as {
    id: string;
    chapter_number: number;
    title: string;
    boards: { name: string; slug: string };
    classes: { name: string; slug: string };
    subjects: { name: string; slug: string };
  };

  const { data: playlist } = await supabase
    .from("lessons")
    .select("id, lesson_number, title, duration")
    .eq("chapter_id", chapter.id)
    .order("lesson_number", { ascending: true });

  const backUrl = `/${chapter.boards.slug}/${chapter.classes.slug}/${chapter.subjects.slug}`;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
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

      <div className="mx-auto max-w-7xl px-4 py-8">
        <Link
          href={backUrl}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" /> Back to {chapter.subjects.name} Chapters
        </Link>

        <div className="mt-5 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left: Video Player & Details */}
          <div className="lg:col-span-2">
            <YouTubePlayer videoId={lesson.video_id} title={lesson.title} />

            <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  {chapter.boards.name} • {chapter.classes.name} • {chapter.subjects.name}
                </span>
                <span className="text-xs font-medium text-slate-500">
                  Chapter {chapter.chapter_number}: {chapter.title}
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
                {lesson.lesson_number}. {lesson.title}
              </h1>

              {lesson.description && (
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {lesson.description}
                </p>
              )}

              {lesson.notes_pdf_url && (
                <div className="mt-5">
                  <a
                    href={lesson.notes_pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <FileText className="h-4 w-4" />
                    Download Chapter Notes (PDF)
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Right: Chapter Playlist Sidebar */}
          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:h-fit">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">
              Chapter {chapter.chapter_number} Playlist
            </h2>
            <p className="mt-1 text-base font-bold text-slate-900">{chapter.title}</p>

            <div className="mt-4 divide-y divide-slate-100">
              {(playlist ?? []).map((item) => {
                const isCurrent = item.id === lesson.id;
                return (
                  <Link
                    key={item.id}
                    href={`/watch/${item.id}`}
                    className={`flex items-start justify-between gap-2 py-3 text-sm transition ${
                      isCurrent
                        ? "font-bold text-indigo-600"
                        : "text-slate-700 hover:text-indigo-600"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <PlayCircle
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          isCurrent ? "text-indigo-600" : "text-slate-400"
                        }`}
                      />
                      <span>
                        {item.lesson_number}. {item.title}
                      </span>
                    </div>
                    {item.duration && (
                      <span className="inline-flex shrink-0 items-center gap-1 text-xs text-slate-400">
                        <Clock className="h-3 w-3" /> {item.duration}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
