import { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Globe,
  BookOpen,
  PlayCircle,
  FileText,
  Lock,
  Layers,
  Clock,
  Sparkles,
  BadgeInfo,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { api } from "../services/api";

export default function ProgramPreview() {
  const { id } = useParams();

  // ✅ jumbled state names (kept same)
  const [packet, setPacket] = useState(null); // program
  const [spin, setSpin] = useState(true); // loading
  const [pane, setPane] = useState("overview"); // UI-only tabs

  useEffect(() => {
    const pull = async () => {
      try {
        const data = await api.get(`/api/cms/programs/${id}`);
        setPacket(data);
      } catch (err) {
        console.error(err);
      } finally {
        setSpin(false);
      }
    };
    pull();
  }, [id]);

  // ✅ Always compute hook values safely
  const posterUrl = useMemo(() => {
    if (!packet) return null;

    return (
      packet.assets?.posters?.[packet.language_primary]?.landscape ||
      packet.assets?.posters?.en?.landscape ||
      packet.assets?.posters?.[Object.keys(packet.assets?.posters || {})[0]]
        ?.landscape ||
      null
    );
  }, [packet]);

  const totalLessons = useMemo(() => {
    if (!packet) return 0;

    const terms = packet.terms || [];
    let count = 0;
    for (const t of terms) count += t.lessons?.length || 0;
    return count;
  }, [packet]);

  const durationHint = useMemo(() => {
    const mins = totalLessons * 10;
    const hrs = Math.max(1, Math.round(mins / 60));
    return `${hrs}h approx`;
  }, [totalLessons]);

  const cover = posterUrl || null;

  // ✅ loading UI
  if (spin) {
    return (
      <div className="min-h-screen bg-slate-50 grid place-items-center px-6">
        <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white shadow-sm p-8 text-center">
          <div className="h-12 w-12 rounded-2xl border-4 border-slate-200 border-t-slate-900 animate-spin mx-auto" />
          <p className="mt-5 text-sm font-black tracking-widest uppercase text-slate-500">
            Loading Preview
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Preparing course experience…
          </p>
        </div>
      </div>
    );
  }

  // ✅ not found UI
  if (!packet) {
    return (
      <div className="min-h-screen bg-slate-50 grid place-items-center p-6">
        <div className="w-full max-w-lg rounded-[32px] border border-slate-200 bg-white shadow-sm p-10 text-center">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-900 text-white grid place-items-center">
            <BadgeInfo size={20} />
          </div>
          <h2 className="mt-5 text-2xl font-black text-slate-900">
            Program not found
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            This program doesn’t exist or is unavailable.
          </p>

          <Link
            to="/programs"
            className="mt-6 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 text-white font-black hover:bg-black transition"
          >
            <ArrowLeft size={18} /> Back to Programs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950">
      {/* ===== Top bar ===== */}
      <header className="sticky top-0 z-40 bg-slate-950/70 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <Link
            to={`/programs/${id}`}
            className="inline-flex items-center gap-2 text-sm font-black text-white/90 hover:text-white transition"
          >
            <span className="h-10 w-10 rounded-2xl border border-white/15 bg-white/5 grid place-items-center hover:bg-white/10 transition">
              <ArrowLeft size={18} />
            </span>
            Back to Editor
          </Link>

          <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-400/30">
            <ShieldCheck size={16} className="text-amber-300" />
            <span className="text-[11px] font-black tracking-widest uppercase text-amber-200">
              Preview mode (locked)
            </span>
          </div>
        </div>
      </header>

      {/* ===== Hero section ===== */}
      <div className="relative">
        <div className="absolute inset-0">
          {cover ? (
            <img
              src={cover}
              alt={packet.title}
              className="w-full h-[420px] object-cover opacity-60"
            />
          ) : (
            <div className="w-full h-[420px] bg-gradient-to-br from-indigo-900 via-slate-950 to-black" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-slate-950/10" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-10">
          {/* breadcrumbs */}
          <div className="inline-flex items-center gap-2 text-xs font-black tracking-widest uppercase text-white/50">
            <span>Programs</span>
            <ChevronRight size={14} />
            <span className="text-white/80">Preview</span>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-end">
            {/* left */}
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <PillDark icon={<Globe size={14} />} text={packet.language_primary.toUpperCase()} />
                <PillDark icon={<Layers size={14} />} text={`${packet.terms?.length || 0} Modules`} />
                <PillDark icon={<BookOpen size={14} />} text={`${totalLessons} Lessons`} />
                <PillDark icon={<Clock size={14} />} text={durationHint} />
              </div>

              <h1 className="mt-5 text-3xl md:text-4xl font-black tracking-tight text-white leading-tight">
                {packet.title}
              </h1>

              <p className="mt-4 text-sm md:text-base text-white/70 leading-relaxed max-w-2xl">
                {packet.description || "An exciting learning journey awaits..."}
              </p>

              <div className="mt-7 flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white text-slate-950 font-black shadow-sm hover:opacity-90 transition"
                  onClick={() => setPane("curriculum")}
                >
                  <Sparkles size={18} />
                  View Curriculum
                </button>

                <div className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl border border-white/15 bg-white/5 text-white/80 font-black text-sm">
                  <Lock size={18} />
                  Lessons locked in Preview
                </div>
              </div>
            </div>

            {/* right - summary card */}
            <div className="rounded-[28px] border border-white/10 bg-white/5 backdrop-blur p-6 shadow-xl">
              <p className="text-[11px] font-black tracking-widest uppercase text-white/50">
                Preview Summary
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <HeroStat label="Modules" value={packet.terms?.length || 0} />
                <HeroStat label="Lessons" value={totalLessons} />
                <HeroStat label="Access" value="Locked" warn />
                <HeroStat label="Est. Time" value={durationHint} />
              </div>

              <div className="mt-5 rounded-2xl border border-amber-400/25 bg-amber-500/10 px-4 py-3">
                <p className="text-xs text-amber-200 font-bold">
                  This page is visual-only. Use editor to manage curriculum & publish assets.
                </p>
              </div>
            </div>
          </div>

          {/* tabs */}
          <div className="mt-10 inline-flex rounded-2xl border border-white/10 bg-white/5 p-1">
            {["overview", "curriculum", "info"].map((k) => (
              <button
                key={k}
                onClick={() => setPane(k)}
                className={`px-4 py-2 rounded-xl text-sm font-black transition ${
                  pane === k
                    ? "bg-white text-slate-950"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
              >
                {k === "overview"
                  ? "Overview"
                  : k === "curriculum"
                  ? "Curriculum"
                  : "More Info"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ===== Body ===== */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* OVERVIEW */}
        {pane === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="rounded-[28px] border border-white/10 bg-white/5 p-7">
              <h2 className="text-lg font-black text-white">Overview</h2>
              <p className="mt-2 text-sm text-white/70 leading-relaxed">
                Preview shows the learner-facing structure. Lessons stay locked to match production rules.
              </p>

              <div className="mt-6 space-y-3">
                <RowDark label="Primary Language" value={packet.language_primary.toUpperCase()} />
                <RowDark label="Languages Available" value={`${packet.languages_available?.length || 1}`} />
                <RowDark label="Modules (Terms)" value={`${packet.terms?.length || 0}`} />
                <RowDark label="Total Lessons" value={`${totalLessons}`} />
              </div>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-white/5 p-7">
              <h3 className="text-[11px] font-black tracking-widest uppercase text-white/50">
                Preview Rules
              </h3>

              <ul className="mt-5 space-y-3 text-sm text-white/70">
                <li className="flex gap-3">
                  <span className="mt-2 h-2 w-2 rounded-full bg-white/70" />
                  Curriculum visible, lesson content locked.
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 h-2 w-2 rounded-full bg-white/70" />
                  Posters optional; fallback applied automatically.
                </li>
                <li className="flex gap-3">
                  <span className="mt-2 h-2 w-2 rounded-full bg-white/70" />
                  Content type is shown via icons.
                </li>
              </ul>

              <Link
                to={`/programs/${id}`}
                className="mt-7 inline-flex items-center justify-center gap-2 w-full px-6 py-3 rounded-2xl bg-white text-slate-950 font-black hover:opacity-90 transition"
              >
                <ArrowLeft size={18} />
                Go to Editor
              </Link>
            </div>
          </div>
        )}

        {/* CURRICULUM */}
        {pane === "curriculum" && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="rounded-[30px] border border-white/10 bg-white/5 overflow-hidden">
              <div className="px-7 py-6 border-b border-white/10 flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <h2 className="text-lg font-black text-white">Curriculum</h2>
                  <p className="text-sm text-white/60 mt-1">
                    Modules are shown in preview order. Lessons are locked.
                  </p>
                </div>

                <span className="text-[11px] font-black tracking-widest uppercase px-4 py-2 rounded-full border border-white/10 bg-white/5 text-white/70">
                  {packet.terms?.length || 0} Modules
                </span>
              </div>

              <div className="p-7">
                {!packet.terms || packet.terms.length === 0 ? (
                  <div className="rounded-[28px] border border-white/10 bg-black/20 p-12 text-center">
                    <Layers className="mx-auto h-12 w-12 text-white/30" />
                    <p className="mt-4 text-sm font-bold text-white/70">
                      Course is empty
                    </p>
                    <p className="mt-1 text-xs text-white/50">
                      Add terms and lessons in editor to see them here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {packet.terms.map((term) => (
                      <div key={term.id} className="rounded-[28px] border border-white/10 bg-black/20 overflow-hidden">
                        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="h-10 w-10 rounded-2xl bg-white text-slate-950 grid place-items-center font-black shrink-0">
                              {term.term_number}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-black text-white truncate">
                                {term.title}
                              </p>
                              <p className="text-xs text-white/50 mt-1">
                                {term.lessons?.length || 0} lessons
                              </p>
                            </div>
                          </div>

                          <span className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl border border-white/10 bg-white/5 text-xs font-black text-white/80">
                            <Lock size={14} />
                            Locked
                          </span>
                        </div>

                        <div className="p-5 space-y-2">
                          {(term.lessons || []).map((lesson) => (
                            <div
                              key={lesson.id}
                              className="rounded-[22px] border border-white/10 bg-white/5 px-4 py-3 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="h-10 w-10 rounded-2xl bg-black/30 border border-white/10 grid place-items-center">
                                  {lesson.content_type === "video" ? (
                                    <PlayCircle size={18} className="text-blue-300" />
                                  ) : (
                                    <FileText size={18} className="text-indigo-300" />
                                  )}
                                </div>

                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-white truncate">
                                    {lesson.title}
                                  </p>
                                  <p className="text-xs text-white/50 mt-0.5 capitalize">
                                    {lesson.lesson_number}. {lesson.content_type}
                                  </p>
                                </div>
                              </div>

                              <span className="text-[11px] font-black tracking-widest uppercase text-white/40">
                                PREVIEW
                              </span>
                            </div>
                          ))}

                          {(!term.lessons || term.lessons.length === 0) && (
                            <div className="rounded-[22px] border border-dashed border-white/15 bg-black/20 p-8 text-center text-white/50">
                              No lessons in this module.
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* INFO */}
        {pane === "info" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="rounded-[28px] border border-white/10 bg-white/5 p-7">
              <h3 className="text-lg font-black text-white">Display rules</h3>
              <p className="mt-2 text-sm text-white/70 leading-relaxed">
                These are learner-side UI conventions during preview mode.
              </p>

              <div className="mt-6 space-y-3">
                <RowDark label="Poster rule" value="Optional in preview" />
                <RowDark label="Lessons access" value="Locked" warn />
                <RowDark label="Icons" value="Based on content type" />
              </div>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-white/5 p-7">
              <h3 className="text-lg font-black text-white">Navigation</h3>
              <p className="mt-2 text-sm text-white/70">
                Want to change posters, curriculum or publish status?
              </p>

              <Link
                to={`/programs/${id}`}
                className="mt-6 inline-flex items-center justify-center gap-2 w-full px-6 py-3 rounded-2xl bg-white text-slate-950 font-black hover:opacity-90 transition"
              >
                <ArrowLeft size={18} />
                Go back to Editor
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- UI helpers ---------------- */

function PillDark({ icon, text }) {
  return (
    <span className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-white/10 bg-white/5 text-white/80 text-xs font-black">
      {icon}
      {text}
    </span>
  );
}

function HeroStat({ label, value, warn = false }) {
  return (
    <div className={`rounded-2xl border p-4 ${warn ? "border-amber-400/30 bg-amber-500/10" : "border-white/10 bg-white/5"}`}>
      <p className="text-[11px] font-black tracking-widest uppercase text-white/50">
        {label}
      </p>
      <p className={`mt-2 text-lg font-black ${warn ? "text-amber-200" : "text-white"}`}>
        {value}
      </p>
    </div>
  );
}

function RowDark({ label, value, warn = false }) {
  return (
    <div className={`flex items-center justify-between gap-3 px-5 py-4 rounded-2xl border ${
      warn ? "border-amber-400/25 bg-amber-500/10" : "border-white/10 bg-white/5"
    }`}>
      <p className="text-[11px] font-black tracking-widest uppercase text-white/50">
        {label}
      </p>
      <p className={`text-sm font-black ${warn ? "text-amber-200" : "text-white/90"}`}>
        {value}
      </p>
    </div>
  );
}
