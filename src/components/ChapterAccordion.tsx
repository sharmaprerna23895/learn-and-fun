"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, PlayCircle, FileText, Clock } from "lucide-react";

type Lesson = {
  id: string;
  lesson_number: number;
  title: string;
  duration: string | null;
  notes_pdf_url: string | null;
};

type Chapter = {
  id: string;
  chapter_number: number;
  title: string;
  lessons: Lesson[];
};

export function ChapterAccordion({ chapters }: { chapters: Chapter[] }) {
  const [openId, setOpenId] = useState<string | null>(chapters[0]?.id ?? null);

  if (chapters.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
        No chapters added yet for this subject. Add chapters and YouTube lessons from your{" "}
        <Link href="/admin" className="font-semibold text-indigo-600 underline">
          Admin panel
        </Link>
        .
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {chapters.map((chapter) => {
        const isOpen = openId === chapter.id;
        return (
          <div
            key={chapter.id}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
          >
            <button
              onClick={() => setOpenId(isOpen ? null : chapter.id)}
              className="flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-slate-50"
            >
              <div>
                <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                  Chapter {chapter.chapter_number}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{chapter.title}</h3>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-500">
                  {chapter.lessons.length}{" "}
                  {chapter.lessons.length === 1 ? "Lesson" : "Lessons"}
                </span>
                <ChevronDown
                  className={`h-5 w-5 text-slate-400 transition-transform ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </div>
            </button>

            {isOpen && (
              <div className="border-t border-slate-100 divide-y divide-slate-100">
                {chapter.lessons.length === 0 ? (
                  <p className="px-5 py-4 text-sm text-slate-500">
                    No video lessons in this chapter yet.
                  </p>
                ) : (
                  chapter.lessons.map((lesson) => (
                    <Link
                      key={lesson.id}
                      href={`/watch/${lesson.id}`}
                      className="flex items-center justify-between px-5 py-3.5 transition hover:bg-indigo-50/50"
                    >
                      <div className="flex items-center gap-3">
                        <PlayCircle className="h-5 w-5 shrink-0 text-indigo-600" />
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {lesson.lesson_number}. {lesson.title}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        {lesson.notes_pdf_url && (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                            <FileText className="h-3 w-3" /> PDF
                          </span>
                        )}
                        {lesson.duration && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {lesson.duration}
                          </span>
                        )}
                      </div>
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
