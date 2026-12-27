"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GraduationCap, LogOut, PlusCircle, CheckCircle2, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { SITE_CONFIG } from "@/lib/config";

type Option = { id: string; name: string; slug: string };
type ChapterOption = {
  id: string;
  chapter_number: number;
  title: string;
  boards: { name: string };
  classes: { name: string };
  subjects: { name: string };
};

function extractYouTubeId(input: string): string {
  const trimmed = input.trim();
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : trimmed;
}

export default function AdminPage() {
  const supabase = createClient();

  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [boards, setBoards] = useState<Option[]>([]);
  const [classes, setClasses] = useState<Option[]>([]);
  const [subjects, setSubjects] = useState<Option[]>([]);
  const [chapters, setChapters] = useState<ChapterOption[]>([]);

  // New Chapter Form
  const [chBoardId, setChBoardId] = useState("");
  const [chClassId, setChClassId] = useState("");
  const [chSubjectId, setChSubjectId] = useState("");
  const [chNumber, setChNumber] = useState("1");
  const [chTitle, setChTitle] = useState("");

  // New Lesson Form
  const [lsChapterId, setLsChapterId] = useState("");
  const [lsNumber, setLsNumber] = useState("1");
  const [lsTitle, setLsTitle] = useState("");
  const [lsVideoInput, setLsVideoInput] = useState("");
  const [lsDuration, setLsDuration] = useState("");
  const [lsNotesUrl, setLsNotesUrl] = useState("");
  const [lsDescription, setLsDescription] = useState("");

  const [status, setStatus] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  async function loadData() {
    const [bRes, cRes, sRes, chRes] = await Promise.all([
      supabase.from("boards").select("id, name, slug").order("display_order"),
      supabase.from("classes").select("id, name, slug").order("grade_number"),
      supabase.from("subjects").select("id, name, slug").order("display_order"),
      supabase
        .from("chapters")
        .select("id, chapter_number, title, boards(name), classes(name), subjects(name)")
        .order("chapter_number"),
    ]);

    if (bRes.data) {
      setBoards(bRes.data);
      if (!chBoardId && bRes.data[0]) setChBoardId(bRes.data[0].id);
    }
    if (cRes.data) {
      setClasses(cRes.data);
      if (!chClassId && cRes.data[0]) setChClassId(cRes.data[0].id);
    }
    if (sRes.data) {
      setSubjects(sRes.data);
      if (!chSubjectId && sRes.data[0]) setChSubjectId(sRes.data[0].id);
    }
    if (chRes.data) {
      const formatted = chRes.data as unknown as ChapterOption[];
      setChapters(formatted);
      if (!lsChapterId && formatted[0]) setLsChapterId(formatted[0].id);
    }
  }

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setSessionEmail(data.user?.email ?? null);
      setLoadingAuth(false);
      if (data.user) loadData();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
      return;
    }
    setSessionEmail(data.user?.email ?? null);
    loadData();
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setSessionEmail(null);
  }

  async function handleAddChapter(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    const slug = chTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const { error } = await supabase.from("chapters").insert({
      board_id: chBoardId,
      class_id: chClassId,
      subject_id: chSubjectId,
      chapter_number: Number(chNumber),
      title: chTitle.trim(),
      slug,
    });

    if (error) {
      setStatus({ type: "err", msg: error.message });
    } else {
      setStatus({ type: "ok", msg: `Added Chapter ${chNumber}: ${chTitle}` });
      setChTitle("");
      setChNumber(String(Number(chNumber) + 1));
      loadData();
    }
  }

  async function handleAddLesson(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    const videoId = extractYouTubeId(lsVideoInput);

    const { error } = await supabase.from("lessons").insert({
      chapter_id: lsChapterId,
      lesson_number: Number(lsNumber),
      title: lsTitle.trim(),
      description: lsDescription.trim() || null,
      video_provider: "youtube",
      video_id: videoId,
      duration: lsDuration.trim() || null,
      notes_pdf_url: lsNotesUrl.trim() || null,
      is_published: true,
    });

    if (error) {
      setStatus({ type: "err", msg: error.message });
    } else {
      setStatus({ type: "ok", msg: `Added Lesson ${lsNumber}: ${lsTitle}` });
      setLsTitle("");
      setLsVideoInput("");
      setLsDuration("");
      setLsNotesUrl("");
      setLsDescription("");
      setLsNumber(String(Number(lsNumber) + 1));
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-indigo-600">
            <GraduationCap className="h-7 w-7" />
            <span>{SITE_CONFIG.name}</span>
          </Link>
          {sessionEmail && (
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:border-red-300 hover:text-red-600"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-10">
        {loadingAuth ? (
          <p className="text-center text-slate-500">Checking login...</p>
        ) : !sessionEmail ? (
          <form
            onSubmit={handleLogin}
            className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
          >
            <h1 className="text-2xl font-extrabold text-slate-900">Admin Login</h1>
            <p className="mt-1 text-sm text-slate-500">
              Sign in with the user you created in Supabase Authentication → Users.
            </p>

            {authError && (
              <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {authError}
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Sign In
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900">Admin Dashboard</h1>
              <p className="mt-1 text-sm text-slate-500">Signed in as {sessionEmail}</p>
            </div>

            {status && (
              <div
                className={`flex items-center gap-2 rounded-xl border p-4 text-sm font-medium ${
                  status.type === "ok"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-800"
                }`}
              >
                {status.type === "ok" ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <AlertCircle className="h-5 w-5" />
                )}
                <span>{status.msg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              {/* Add Chapter */}
              <form
                onSubmit={handleAddChapter}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  <PlusCircle className="h-5 w-5 text-indigo-600" /> 1. Add New Chapter
                </h2>

                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Board</label>
                      <select
                        value={chBoardId}
                        onChange={(e) => setChBoardId(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm"
                      >
                        {boards.map((b) => (
                          <option key={b.id} value={b.id}>{b.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Class</label>
                      <select
                        value={chClassId}
                        onChange={(e) => setChClassId(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm"
                      >
                        {classes.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Subject</label>
                      <select
                        value={chSubjectId}
                        onChange={(e) => setChSubjectId(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-sm"
                      >
                        {subjects.map((s) => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Ch #</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={chNumber}
                        onChange={(e) => setChNumber(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="col-span-3">
                      <label className="block text-xs font-medium text-slate-600">
                        Chapter Title
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Motion"
                        value={chTitle}
                        onChange={(e) => setChTitle(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    Save Chapter
                  </button>
                </div>
              </form>

              {/* Add Lesson */}
              <form
                onSubmit={handleAddLesson}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                  <PlusCircle className="h-5 w-5 text-emerald-600" /> 2. Add YouTube Lesson
                </h2>

                <div className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-600">Chapter</label>
                    <select
                      required
                      value={lsChapterId}
                      onChange={(e) => setLsChapterId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    >
                      {chapters.length === 0 ? (
                        <option value="">Add a chapter first...</option>
                      ) : (
                        chapters.map((ch) => (
                          <option key={ch.id} value={ch.id}>
                            {ch.boards?.name} • {ch.classes?.name} • {ch.subjects?.name} — Ch{" "}
                            {ch.chapter_number}: {ch.title}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div className="grid grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600">Lesson #</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={lsNumber}
                        onChange={(e) => setLsNumber(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="col-span-3">
                      <label className="block text-xs font-medium text-slate-600">
                        Lesson Title
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Speed vs Velocity"
                        value={lsTitle}
                        onChange={(e) => setLsTitle(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      YouTube URL or Video ID
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="https://www.youtube.com/watch?v=... or 11-char ID"
                      value={lsVideoInput}
                      onChange={(e) => setLsVideoInput(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600">
                        Duration (optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., 14:30"
                        value={lsDuration}
                        onChange={(e) => setLsDuration(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600">
                        Notes PDF URL (optional)
                      </label>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={lsNotesUrl}
                        onChange={(e) => setLsNotesUrl(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600">
                      Short Description (optional)
                    </label>
                    <textarea
                      rows={2}
                      value={lsDescription}
                      onChange={(e) => setLsDescription(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={chapters.length === 0}
                    className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    Save Lesson
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
