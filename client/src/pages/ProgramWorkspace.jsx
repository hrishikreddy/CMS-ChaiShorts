import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Image as ImageIcon,
  Eye,
  MoreVertical,
  FileText,
  Video,
  Trash2,
  CheckCircle,
} from "lucide-react";
import { api } from "../services/api";
import toast from "react-hot-toast";

import { useAuthStore } from "../store/authStore";

export default function ProgramDetail() {
  const { role } = useAuthStore();
  const { id } = useParams();

  const [program, setProgram] = useState(null);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState("content");

  const [showTermModal, setShowTermModal] = useState(false);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [selectedTermId, setSelectedTermId] = useState(null);

  const [showAssetModal, setShowAssetModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null); // { lang, variant, currentUrl }

  const [allTopics, setAllTopics] = useState([]);

  const fetchProgram = useCallback(async () => {
    try {
      const [progData, topicsData] = await Promise.all([
        api.get(`/api/cms/programs/${id}`),
        api.get("/api/cms/topics"),
      ]);
      setProgram(progData);
      setAllTopics(topicsData);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load program");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProgram();
  }, [fetchProgram]);

  const handleUpdate = async (updates) => {
    try {
      const updated = await api.patch(`/api/cms/programs/${id}`, updates);
      setProgram((prev) => ({ ...prev, ...updated }));
      toast.success("Saved changes");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save changes");
    }
  };

  const handleAssetUpdate = async (url) => {
    const { lang, variant } = selectedAsset;

    // Clone assets safely
    const newAssets = JSON.parse(JSON.stringify(program.assets || {}));
    if (!newAssets.posters) newAssets.posters = {};
    if (!newAssets.posters[lang]) newAssets.posters[lang] = {};

    newAssets.posters[lang][variant] = url;

    await handleUpdate({ assets: newAssets });
    setShowAssetModal(false);
  };

  if (loading)
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-500">
        Loading program...
      </div>
    );

  if (!program)
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-500">
        Program not found
      </div>
    );

  const statusPill =
    program.status === "published"
      ? "bg-green-50 text-green-700 border-green-200"
      : program.status === "archived"
      ? "bg-gray-100 text-gray-600 border-gray-200"
      : "bg-yellow-50 text-yellow-700 border-yellow-200";

  return (
    <div className="max-w-6xl mx-auto px-3 md:px-6 py-6 space-y-6">
      {/* Top Bar */}
      <div className="sticky top-16 z-20 bg-gray-50/95 backdrop-blur border border-gray-200 rounded-2xl shadow-sm px-4 md:px-6 py-4">
        <div className="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <Link
              to="/programs"
              className="p-2 rounded-xl border border-gray-200 hover:bg-white transition"
              title="Back"
            >
              <ArrowLeft size={18} />
            </Link>

            <div className="min-w-0">
              <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 truncate">
                {program.title}
              </h2>

              <div className="flex flex-wrap items-center gap-2 mt-2 text-sm">
                <span className="uppercase text-[11px] font-bold px-2 py-1 rounded-lg border bg-white text-gray-700 border-gray-200">
                  {program.language_primary}
                </span>
                <span
                  className={`text-[11px] font-bold px-2 py-1 rounded-lg border ${statusPill}`}
                >
                  {program.status}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to={`/preview/${id}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 font-semibold transition"
            >
              <Eye size={18} /> Preview
            </Link>

            {role !== "viewer" && (
              <>
                <button
                  onClick={() => {
                    const hasPoster =
                      program.assets?.posters?.[program.language_primary]
                        ?.portrait;
                    if (!hasPoster) {
                      toast.error(
                        "Cannot publish: Missing portrait poster for primary language."
                      );
                      return;
                    }
                    handleUpdate({ status: "published" });
                  }}
                  disabled={program.status === "published"}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition shadow-sm
                    ${
                      program.status === "published"
                        ? "bg-green-100 text-green-700 cursor-default shadow-none"
                        : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:opacity-95"
                    }`}
                >
                  <CheckCircle size={18} />
                  {program.status === "published" ? "Published" : "Publish"}
                </button>

                <button
                  onClick={() => handleUpdate({ status: "archived" })}
                  disabled={program.status === "archived"}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold border transition
                    ${
                      program.status === "archived"
                        ? "bg-gray-100 text-gray-400 border-gray-200 cursor-default"
                        : "bg-white text-red-600 border-red-200 hover:bg-red-50"
                    }`}
                >
                  <Trash2 size={18} />
                  {program.status === "archived" ? "Archived" : "Archive"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="flex gap-2 p-2 bg-gray-50 border-b border-gray-200">
          {["content", "assets", "details"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition
                ${
                  activeTab === tab
                    ? "bg-white border border-gray-200 shadow-sm text-blue-600"
                    : "text-gray-600 hover:bg-white/70"
                }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-4 md:p-6 min-h-[520px]">
          {/* DETAILS */}
          {activeTab === "details" && (
            <div className="max-w-3xl space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <label className="block text-sm font-bold text-gray-800 mb-2">
                    Program Title
                  </label>
                  <input
                    type="text"
                    defaultValue={program.title}
                    readOnly={role === "viewer"}
                    onBlur={(e) =>
                      role !== "viewer" && handleUpdate({ title: e.target.value })
                    }
                    className={`w-full px-4 py-2.5 border rounded-xl outline-none
                      ${
                        role === "viewer"
                          ? "bg-gray-100 text-gray-500 border-gray-200"
                          : "bg-white border-gray-200 focus:ring-2 focus:ring-blue-500"
                      }`}
                  />
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <label className="block text-sm font-bold text-gray-800 mb-2">
                    Primary Language
                  </label>
                  <select
                    defaultValue={program.language_primary}
                    disabled={role === "viewer"}
                    onChange={(e) =>
                      handleUpdate({ language_primary: e.target.value })
                    }
                    className={`w-full px-4 py-2.5 border rounded-xl outline-none
                      ${
                        role === "viewer"
                          ? "bg-gray-100 text-gray-500 border-gray-200"
                          : "bg-white border-gray-200 focus:ring-2 focus:ring-blue-500"
                      }`}
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="es">Spanish</option>
                  </select>
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <label className="block text-sm font-bold text-gray-800 mb-2">
                  Description
                </label>
                <textarea
                  defaultValue={program.description}
                  readOnly={role === "viewer"}
                  onBlur={(e) =>
                    role !== "viewer" &&
                    handleUpdate({ description: e.target.value })
                  }
                  rows={5}
                  className={`w-full px-4 py-3 border rounded-xl outline-none resize-none
                    ${
                      role === "viewer"
                        ? "bg-gray-100 text-gray-500 border-gray-200"
                        : "bg-white border-gray-200 focus:ring-2 focus:ring-blue-500"
                    }`}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <label className="block text-sm font-bold text-gray-800 mb-3">
                    Topics
                  </label>

                  <div className="flex flex-wrap gap-2 mb-3">
                    {(program.topics || []).map((topic) => (
                      <span
                        key={topic}
                        className="px-2.5 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-100 text-sm font-semibold flex items-center gap-2"
                      >
                        {topic}
                        {role !== "viewer" && (
                          <button
                            onClick={() => {
                              const next = program.topics.filter(
                                (t) => t !== topic
                              );
                              handleUpdate({ topics: next });
                            }}
                            className="text-blue-700 hover:text-blue-900 font-black"
                          >
                            ×
                          </button>
                        )}
                      </span>
                    ))}
                  </div>

                  {role !== "viewer" && (
                    <div>
                      <input
                        type="text"
                        placeholder="Type topic and press Enter..."
                        list="topics-list"
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            const val = e.target.value.trim();
                            if (val && !program.topics?.includes(val)) {
                              handleUpdate({
                                topics: [...(program.topics || []), val],
                              });
                              e.target.value = "";
                            }
                          }
                        }}
                      />
                      <datalist id="topics-list">
                        {allTopics.map((t) => (
                          <option key={t.id} value={t.name} />
                        ))}
                      </datalist>

                      <p className="text-xs text-gray-400 mt-2">
                        Press Enter to add. New topics will be created.
                      </p>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                  <label className="block text-sm font-bold text-gray-800 mb-3">
                    Available Languages
                  </label>

                  <div className="flex flex-wrap gap-2">
                    {["en", "hi", "es"].map((lang) => {
                      const checked =
                        program.languages_available?.includes(lang) || false;

                      return (
                        <label
                          key={lang}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-bold cursor-pointer select-none transition
                            ${
                              checked
                                ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                            }
                            ${
                              role === "viewer"
                                ? "pointer-events-none opacity-80"
                                : ""
                            }`}
                        >
                          <input
                            type="checkbox"
                            className="hidden"
                            checked={checked}
                            onChange={(e) => {
                              const current = program.languages_available || [];
                              const next = e.target.checked
                                ? [...current, lang]
                                : current.filter((l) => l !== lang);
                              handleUpdate({ languages_available: next });
                            }}
                          />

                          {lang === "en"
                            ? "English"
                            : lang === "hi"
                            ? "Hindi"
                            : "Spanish"}

                          {checked && <CheckCircle size={16} />}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ASSETS */}
          {activeTab === "assets" && (
            <div className="space-y-6">
              {(program.languages_available || [program.language_primary]).map(
                (lang) => {
                  const variants = program.assets?.posters?.[lang] || {};
                  return (
                    <div
                      key={lang}
                      className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden"
                    >
                      <div className="px-5 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="uppercase text-[11px] font-black px-2 py-1 rounded-lg border bg-white border-gray-200">
                            {lang}
                          </span>
                          <h4 className="font-extrabold text-gray-900">
                            Marketing Posters
                          </h4>
                        </div>
                        <span className="text-xs text-gray-500 font-semibold">
                          Click “Edit” to update URL
                        </span>
                      </div>

                      <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {["portrait", "landscape", "square"].map((variant) => (
                          <PosterCard
                            key={variant}
                            variant={variant}
                            url={variants[variant]}
                            canEdit={role !== "viewer"}
                            onEdit={() => {
                              setSelectedAsset({
                                lang,
                                variant,
                                currentUrl: variants[variant],
                              });
                              setShowAssetModal(true);
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          )}

          {/* CONTENT */}
          {activeTab === "content" && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold text-gray-900">
                    Curriculum
                  </h3>
                  <p className="text-sm text-gray-500">
                    Manage terms and lessons (same logic).
                  </p>
                </div>

                {role !== "viewer" && (
                  <button
                    onClick={() => setShowTermModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold bg-blue-600 text-white hover:bg-blue-700 transition shadow-sm"
                  >
                    <Plus size={16} /> Add Term
                  </button>
                )}
              </div>

              <div className="space-y-4">
                {program.terms?.map((term) => (
                  <div
                    key={term.id}
                    className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden"
                  >
                    <div className="px-5 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl border border-gray-200 bg-white flex items-center justify-center font-black text-gray-700">
                          {term.term_number}
                        </div>
                        <div>
                          <div className="font-extrabold text-gray-900">
                            {term.title}
                          </div>
                          <div className="text-xs text-gray-500 font-semibold">
                            Term ID: {term.id}
                          </div>
                        </div>
                      </div>

                      <button className="p-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition">
                        <MoreVertical size={18} className="text-gray-500" />
                      </button>
                    </div>

                    <div className="divide-y divide-gray-100">
                      {term.lessons?.map((lesson) => (
                        <div
                          key={lesson.id}
                          className="px-5 py-4 flex items-center justify-between hover:bg-blue-50/40 transition group"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-gray-200 bg-white">
                              {lesson.content_type === "video" ? (
                                <Video size={18} className="text-blue-600" />
                              ) : (
                                <FileText size={18} className="text-orange-500" />
                              )}
                            </div>

                            <div>
                              <div className="font-bold text-gray-900">
                                {lesson.title}
                              </div>
                              <div className="text-xs text-gray-500 font-semibold mt-1 flex items-center gap-2">
                                #{lesson.lesson_number} •{" "}
                                <span className="capitalize">
                                  {lesson.content_type}
                                </span>
                                {lesson.status !== "published" && (
                                  <span className="px-2 py-0.5 rounded-lg bg-gray-100 border border-gray-200 text-[10px] uppercase font-black text-gray-600">
                                    {lesson.status}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {role !== "viewer" && (
                            <Link
                              to={`/lessons/${lesson.id}`}
                              className="opacity-0 group-hover:opacity-100 px-4 py-2 rounded-xl font-bold text-sm border border-blue-200 text-blue-700 bg-white hover:bg-blue-600 hover:text-white transition"
                            >
                              Edit
                            </Link>
                          )}
                        </div>
                      ))}

                      {role !== "viewer" && (
                        <div className="p-3">
                          <button
                            onClick={() => {
                              setSelectedTermId(term.id);
                              setShowLessonModal(true);
                            }}
                            className="w-full py-3 rounded-2xl border-2 border-dashed border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50/40 transition font-bold flex items-center justify-center gap-2"
                          >
                            <Plus size={16} />
                            Add Lesson to {term.title}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {(!program.terms || program.terms.length === 0) && (
                  <div className="text-center py-16 text-gray-500 border-2 border-dashed border-gray-300 rounded-3xl bg-white">
                    <p className="font-bold">No content yet.</p>
                    {role !== "viewer" && (
                      <button
                        onClick={() => setShowTermModal(true)}
                        className="mt-3 text-blue-600 font-extrabold hover:underline"
                      >
                        Create your first Term
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showTermModal && (
        <SimpleModal
          title="Add New Term"
          onClose={() => setShowTermModal(false)}
          onSubmit={async (val) => {
            await api.post(`/api/cms/programs/${id}/terms`, { title: val });
            fetchProgram();
          }}
          placeholder="e.g. Week 1: Introduction"
          label="Term Title"
        />
      )}

      {showLessonModal && (
        <SimpleModal
          title="Add New Lesson"
          onClose={() => setShowLessonModal(false)}
          onSubmit={async (val) => {
            await api.post(`/api/cms/terms/${selectedTermId}/lessons`, {
              title: val,
              content_type: "video",
            });
            fetchProgram();
          }}
          placeholder="e.g. Installing Node.js"
          label="Lesson Title"
        />
      )}

      {showAssetModal && role !== "viewer" && (
        <SimpleModal
          title={`Edit ${selectedAsset?.lang} - ${selectedAsset?.variant}`}
          onClose={() => setShowAssetModal(false)}
          onSubmit={handleAssetUpdate}
          placeholder="https://..."
          label="Image URL"
          initialValue={selectedAsset?.currentUrl}
        />
      )}
    </div>
  );
}

/* ---------- Small UI Components (logic unchanged) ---------- */

function PosterCard({ variant, url, onEdit, canEdit }) {
  const aspect =
    variant === "portrait"
      ? "aspect-[3/4]"
      : variant === "landscape"
      ? "aspect-video"
      : "aspect-square";

  return (
    <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-sm group">
      <div className="p-3 flex items-center justify-between">
        <div className="text-xs font-black uppercase text-gray-600">
          {variant}
        </div>
        {canEdit && (
          <button
            onClick={onEdit}
            className="text-xs font-extrabold text-blue-600 hover:underline opacity-0 group-hover:opacity-100 transition"
          >
            Edit
          </button>
        )}
      </div>

      <div
        className={`${aspect} bg-gray-50 border-t border-gray-200 flex items-center justify-center relative overflow-hidden`}
      >
        {url ? (
          <img
            src={url}
            alt={variant}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="text-center px-4">
            <ImageIcon className="mx-auto h-8 w-8 text-gray-300" />
            <p className="mt-2 text-xs font-bold text-gray-500">
              No image uploaded
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function SimpleModal({
  title,
  onClose,
  onSubmit,
  placeholder,
  label,
  initialValue = "",
}) {
  const [val, setVal] = useState(initialValue);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit(val);
      toast.success("Added successfully");
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Failed to add");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <h3 className="font-extrabold text-gray-900">{title}</h3>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-xl border border-gray-200 bg-white hover:bg-gray-100 transition font-black text-gray-700"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-extrabold text-gray-800 mb-2">
              {label}
            </label>
            <input
              autoFocus
              type="text"
              required
              value={val}
              onChange={(e) => setVal(e.target.value)}
              placeholder={placeholder}
              className="w-full px-4 py-3 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-extrabold hover:opacity-95 transition"
          >
            {submitting ? "Saving..." : "Add"}
          </button>
        </form>
      </div>
    </div>
  );
}
