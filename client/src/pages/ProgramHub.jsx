import { api } from "../services/api";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  Clock,
  Layers,
  X,
  Filter,
  ArrowUpDown,
  ChevronRight,
  BookOpen,
  Globe,
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import toast from "react-hot-toast";

import { useAuthStore } from "../store/authStore";

export default function ProgramList() {
  const { role } = useAuthStore();

  // ✅ jumbled state names (kept same)
  const [vault, setVault] = useState([]); // programs
  const [busy, setBusy] = useState(true); // loading
  const [spawn, setSpawn] = useState(false); // showCreateModal

  const [q, setQ] = useState(""); // searchQuery
  const [sGate, setSGate] = useState("all"); // statusFilter
  const [tGate, setTGate] = useState("all"); // topicFilter
  const [lGate, setLGate] = useState("all"); // languageFilter

  const [topicBank, setTopicBank] = useState([]); // topics

  // UI-only sorting/layout
  const [sortKey, setSortKey] = useState("recent"); // recent | alpha
  const [peekFilters, setPeekFilters] = useState(false); // collapse panel (mobile)

  useEffect(() => {
    hydrate();
  }, []);

  const hydrate = async () => {
    try {
      const [data, topicsData] = await Promise.all([
        api.get("/api/cms/programs"),
        api.get("/api/cms/topics"),
      ]);
      setVault(data);
      setTopicBank(topicsData);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load programs");
    } finally {
      setBusy(false);
    }
  };

  // ✅ EXACT same filter logic
  const visibleVault = useMemo(() => {
    const filtered = vault.filter((p) => {
      const matchesSearch = p.title.toLowerCase().includes(q.toLowerCase());
      const matchesStatus = sGate === "all" || p.status === sGate;
      const matchesTopic = tGate === "all" || p.topics?.includes(tGate);
      const matchesLanguage = lGate === "all" || p.language_primary === lGate;
      return matchesSearch && matchesStatus && matchesTopic && matchesLanguage;
    });

    // UI-only sort
    if (sortKey === "alpha") {
      return [...filtered].sort((a, b) =>
        (a.title || "").localeCompare(b.title || "")
      );
    }

    return [...filtered].sort((a, b) => {
      const da = new Date(a.updated_at || 0).getTime();
      const db = new Date(b.updated_at || 0).getTime();
      return db - da;
    });
  }, [vault, q, sGate, tGate, lGate, sortKey]);

  const hasFiltersOn = q || sGate !== "all" || tGate !== "all" || lGate !== "all";

  const wipe = () => {
    setQ("");
    setSGate("all");
    setTGate("all");
    setLGate("all");
  };

  const pillFor = (status) => {
    const styles = {
      draft: "bg-amber-50 text-amber-800 border-amber-200",
      published: "bg-emerald-50 text-emerald-800 border-emerald-200",
      archived: "bg-rose-50 text-rose-800 border-rose-200",
    };

    return (
      <span
        className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase border ${
          styles[status] || "bg-slate-50 text-slate-700 border-slate-200"
        }`}
      >
        {status}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ===== HEADER ===== */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-white border border-slate-200 shadow-sm grid place-items-center">
                <BookOpen size={22} className="text-slate-800" />
              </div>
              <div className="min-w-0">
                <h1 className="text-2xl md:text-3xl font-black tracking-tight text-slate-900 truncate">
                  Programs
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  Browse & manage curriculum programs
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setPeekFilters((v) => !v)}
              className="px-4 py-2 rounded-2xl border border-slate-200 bg-white hover:bg-slate-100 transition font-extrabold text-sm flex items-center gap-2"
            >
              <Filter size={18} />
              Filters
            </button>

            {hasFiltersOn && (
              <button
                onClick={wipe}
                className="px-4 py-2 rounded-2xl border border-slate-200 bg-white hover:bg-slate-100 transition font-extrabold text-sm flex items-center gap-2"
              >
                <X size={18} />
                Reset
              </button>
            )}

            {role !== "viewer" && (
              <button
                onClick={() => setSpawn(true)}
                className="px-4 py-2 rounded-2xl font-extrabold text-sm text-white bg-slate-900 hover:bg-black transition flex items-center gap-2"
              >
                <Plus size={18} />
                New Program
              </button>
            )}
          </div>
        </div>

        {/* ===== FILTER BAR (compact modern UI) ===== */}
        <div className="mt-7 rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {/* top line */}
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <Layers size={18} />
              {busy ? "Loading..." : `${visibleVault.length} results`}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <MiniTag text={`Status: ${sGate}`} />
              <MiniTag text={`Topic: ${tGate}`} />
              <MiniTag text={`Lang: ${lGate}`} />
            </div>
          </div>

          {/* filters grid */}
          {(peekFilters || hasFiltersOn) && (
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* search */}
              <div className="lg:col-span-2">
                <label className="block text-[11px] font-black tracking-widest uppercase text-slate-500 mb-2">
                  Search
                </label>
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search by title..."
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 bg-slate-50
                    focus:bg-white focus:ring-4 focus:ring-slate-100 focus:border-slate-400 outline-none transition"
                  />
                </div>
              </div>

              {/* sort */}
              <div>
                <label className="block text-[11px] font-black tracking-widest uppercase text-slate-500 mb-2">
                  Sort
                </label>
                <div className="relative">
                  <ArrowUpDown
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <select
                    value={sortKey}
                    onChange={(e) => setSortKey(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 bg-white outline-none"
                  >
                    <option value="recent">Recently Updated</option>
                    <option value="alpha">Alphabetical</option>
                  </select>
                </div>
              </div>

              {/* status */}
              <div>
                <label className="block text-[11px] font-black tracking-widest uppercase text-slate-500 mb-2">
                  Status
                </label>
                <select
                  value={sGate}
                  onChange={(e) => setSGate(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white outline-none"
                >
                  <option value="all">All</option>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              {/* topic */}
              <div>
                <label className="block text-[11px] font-black tracking-widest uppercase text-slate-500 mb-2">
                  Topic
                </label>
                <select
                  value={tGate}
                  onChange={(e) => setTGate(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white outline-none"
                >
                  <option value="all">All Topics</option>
                  {topicBank.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* language */}
              <div>
                <label className="block text-[11px] font-black tracking-widest uppercase text-slate-500 mb-2">
                  Primary Language
                </label>
                <select
                  value={lGate}
                  onChange={(e) => setLGate(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white outline-none"
                >
                  <option value="all">All</option>
                  <option value="en">English</option>
                  <option value="hi">Hindi</option>
                  <option value="es">Spanish</option>
                </select>
              </div>

              <div className="flex items-end gap-2">
                <button
                  onClick={wipe}
                  disabled={!hasFiltersOn}
                  className="w-full py-3 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 transition font-extrabold text-sm disabled:opacity-50"
                >
                  Reset
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ===== LIST ===== */}
        <div className="mt-6">
          {busy ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="h-24 rounded-3xl border border-slate-200 bg-white animate-pulse"
                />
              ))}
            </div>
          ) : visibleVault.length === 0 ? (
            <div className="rounded-[32px] border border-dashed border-slate-300 bg-white p-14 text-center">
              <Layers className="mx-auto h-14 w-14 text-slate-300" />
              <h3 className="mt-6 text-xl font-black text-slate-900">
                No results found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                {hasFiltersOn
                  ? "Try loosening filters or clearing search."
                  : "Create your first program."}
              </p>

              {role !== "viewer" && (
                <button
                  onClick={() => setSpawn(true)}
                  className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-2xl font-extrabold bg-slate-900 hover:bg-black transition text-white"
                >
                  <Plus size={18} />
                  Create Program
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visibleVault.map((p) => (
                <Link
                  key={p.id}
                  to={`/programs/${p.id}`}
                  className="group rounded-3xl border border-slate-200 bg-white shadow-sm hover:shadow-lg transition overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          {pillFor(p.status)}
                          <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase border bg-slate-50 text-slate-700 border-slate-200">
                            <Globe size={14} />
                            {p.language_primary}
                          </span>
                        </div>

                        <h3 className="mt-4 text-lg font-black text-slate-900 group-hover:text-slate-700 transition line-clamp-2">
                          {p.title}
                        </h3>

                        <p className="mt-2 text-sm text-slate-500 line-clamp-2">
                          {p.description || "No description available..."}
                        </p>
                      </div>

                      <div className="h-12 w-12 rounded-2xl border border-slate-200 bg-slate-50 grid place-items-center font-black text-slate-700 shrink-0">
                        {(p.title?.[0] || "P").toUpperCase()}
                      </div>
                    </div>

                    <div className="mt-5 flex items-center justify-between">
                      <div className="text-xs text-slate-500 flex items-center gap-2">
                        <Clock size={14} />
                        Updated{" "}
                        {new Date(p.updated_at || Date.now()).toLocaleDateString()}
                      </div>

                      <div className="inline-flex items-center gap-1 text-sm font-extrabold text-slate-600 group-hover:text-slate-900 transition">
                        Open <ChevronRight size={18} />
                      </div>
                    </div>
                  </div>

                  <div className="h-1 bg-slate-900 opacity-10 group-hover:opacity-25 transition" />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Modal */}
        {spawn && (
          <NovaProgramModal
            onClose={() => setSpawn(false)}
            onSuccess={(newProg) => {
              setVault([newProg, ...vault]);
              setSpawn(false);
            }}
          />
        )}
      </div>
    </div>
  );
}

/* ---------------- UI blocks ---------------- */

function MiniTag({ text }) {
  return (
    <span className="text-[10px] px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50 text-slate-600 font-black tracking-widest uppercase">
      {text}
    </span>
  );
}

/* ──────────────────────────────────────────────────────────────
   Create Modal - SAME LOGIC (Different UI)
   ────────────────────────────────────────────────────────────── */

function NovaProgramModal({ onClose, onSuccess }) {
  const [t0, setT0] = useState("");
  const [d0, setD0] = useState("");
  const [pLang, setPLang] = useState("en");
  const [poolLang, setPoolLang] = useState(["en"]);
  const [making, setMaking] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMaking(true);
    try {
      const data = await api.post("/api/cms/programs", {
        title: t0,
        description: d0,
        language_primary: pLang,
        languages_available: poolLang.length > 0 ? poolLang : [pLang],
      });
      toast.success("Program created successfully!");
      onSuccess(data);
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to create program");
    } finally {
      setMaking(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-xl bg-white rounded-[32px] shadow-2xl overflow-hidden border border-slate-200">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-slate-900 text-white grid place-items-center">
              <BookOpen size={18} />
            </div>
            <div>
              <p className="text-xs font-black tracking-widest uppercase text-slate-500">
                Create Program
              </p>
              <p className="text-lg font-black text-slate-900 mt-0.5">
                New Workspace
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="h-10 w-10 rounded-2xl border border-slate-200 hover:bg-slate-50 transition grid place-items-center text-slate-600"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="p-6 space-y-5">
          <div>
            <label className="block text-[11px] font-black tracking-widest uppercase text-slate-500 mb-2">
              Program Title *
            </label>
            <input
              autoFocus
              required
              value={t0}
              onChange={(e) => setT0(e.target.value)}
              placeholder="e.g. DSA Interview Bootcamp"
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 outline-none
              focus:ring-4 focus:ring-slate-100 focus:border-slate-400 transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-black tracking-widest uppercase text-slate-500 mb-2">
              Description
            </label>
            <textarea
              value={d0}
              onChange={(e) => setD0(e.target.value)}
              rows={4}
              placeholder="What will learners gain?"
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 outline-none resize-none
              focus:ring-4 focus:ring-slate-100 focus:border-slate-400 transition"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-black tracking-widest uppercase text-slate-500 mb-2">
                Primary Language
              </label>
              <select
                value={pLang}
                onChange={(e) => setPLang(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl border border-slate-200 bg-white outline-none"
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="es">Spanish</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-black tracking-widest uppercase text-slate-500 mb-2">
                Available Languages
              </label>
              <div className="flex flex-wrap gap-2">
                {["en", "hi", "es"].map((code) => (
                  <label
                    key={code}
                    className={`px-4 py-2 rounded-2xl border text-xs font-black tracking-widest uppercase cursor-pointer transition
                      ${
                        poolLang.includes(code)
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={poolLang.includes(code)}
                      onChange={(e) => {
                        if (e.target.checked) setPoolLang([...poolLang, code]);
                        else setPoolLang(poolLang.filter((l) => l !== code));
                      }}
                    />
                    {code}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-2xl border border-slate-200 hover:bg-slate-50 transition font-extrabold"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={making}
              className="px-5 py-3 rounded-2xl font-extrabold text-white bg-slate-900 hover:bg-black transition
              disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {making ? "Creating..." : "Create Program"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
