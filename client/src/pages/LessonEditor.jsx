import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    ArrowLeft,
    FileText,
    VideoIcon,
    Calendar,
    Image as ImageIcon,
    Save,
    Rocket,
    Clock,
    CheckCircle2,
    AlertCircle,
    Film,
    FileCode,
    Globe,
    Sparkles,
    ImagePlus,
    X
} from 'lucide-react';
import { api } from '../services/api';
import toast from 'react-hot-toast';

import { useAuthStore } from '../store/authStore';

export default function LessonEditor() {
    const { role } = useAuthStore();
    const { id } = useParams();
    const [lesson, setLesson] = useState(null);
    const [loading, setLoading] = useState(true);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const [publishing, setPublishing] = useState(false);
    const [saving, setSaving] = useState(false);

    const fetchLesson = useCallback(async () => {
        try {
            const data = await api.get(`/api/cms/lessons/${id}`);
            setLesson(data);
            setHasUnsavedChanges(false);
        } catch (err) {
            console.error(err);
            toast.error('Failed to load lesson');
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchLesson();
    }, [fetchLesson]);

    const [showAssetModal, setShowAssetModal] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState(null); // { lang, variant, currentUrl }

    // Mark as unsaved
    const handleLocalUpdate = (updates) => {
        setLesson(prev => ({ ...prev, ...updates }));
        setHasUnsavedChanges(true);
    };

    const handleAssetUpdate = (url) => {
        const { lang, variant } = selectedAsset;
        const newAssets = JSON.parse(JSON.stringify(lesson.assets || {}));
        if (!newAssets.thumbnails) newAssets.thumbnails = {};
        if (!newAssets.thumbnails[lang]) newAssets.thumbnails[lang] = {};

        newAssets.thumbnails[lang][variant] = url;
        handleLocalUpdate({ assets: newAssets });
        setShowAssetModal(false);
    };

    const handleSave = async () => {
        if (!lesson.title) return toast.error("Title is required");

        setSaving(true);
        try {
            // Send full lesson object for now
            const updated = await api.patch(`/api/cms/lessons/${id}`, {
                title: lesson.title,
                content_type: lesson.content_type,
                assets: lesson.assets,
                content_urls_by_language: lesson.content_urls_by_language,
                subtitle_urls_by_language: lesson.subtitle_urls_by_language,
                publish_at: lesson.publish_at,
                status: lesson.status // Status typically updated via publish button, but sync it
            });
            setLesson(prev => ({ ...prev, ...updated }));
            setHasUnsavedChanges(false);
            toast.success('Saved successfully');
        } catch (err) {
            console.error(err);
            toast.error(err.message || 'Failed to save changes');
        } finally {
            setSaving(false);
        }
    };

    const handlePublish = async (newStatus) => {
        if (hasUnsavedChanges) {
            toast.error('Please save your changes before publishing.');
            return;
        }

        if (newStatus === 'published') {
            const hasThumbnail = lesson.assets?.thumbnails?.en?.portrait; // Ensure English portrait is set
            if (!hasThumbnail) {
                toast.error('Cannot publish: Missing portrait thumbnail.');
                return;
            }
        }
        setPublishing(true);
        try {
            await api.patch(`/api/cms/lessons/${id}/status`, {
                status: newStatus,
                publish_at: newStatus === 'scheduled' ? new Date().toISOString() : null
            });
            setLesson(prev => ({ ...prev, status: newStatus }));
            toast.success(`Lesson ${newStatus}!`);
        } catch (err) {
            console.error(err);
            toast.error('Failed to update status');
        } finally {
            setPublishing(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-violet-950 to-slate-950 grid place-items-center">
            <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500 to-purple-500 animate-pulse">
                    <Sparkles className="w-8 h-8 text-white" />
                </div>
                <p className="text-lg font-bold text-white/80">Loading workspace...</p>
            </div>
        </div>
    );

    if (!lesson) return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-violet-950 to-slate-950 grid place-items-center">
            <div className="text-center space-y-4">
                <AlertCircle className="w-16 h-16 text-red-400 mx-auto" />
                <p className="text-lg font-bold text-white/80">Lesson not found</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-violet-950 to-slate-950 text-white">
            {/* Floating Header */}
            <div className="sticky top-0 z-50 backdrop-blur-xl bg-slate-950/80 border-b border-white/10">
                <div className="max-w-[1800px] mx-auto px-6 lg:px-12 py-4">
                    <div className="flex items-center justify-between gap-6">
                        {/* Left Section */}
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                            <Link
                                to="/programs"
                                className="flex items-center justify-center w-11 h-11 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition group"
                            >
                                <ArrowLeft className="w-5 h-5 text-white/70 group-hover:text-white transition" />
                            </Link>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-xl lg:text-2xl font-black truncate">
                                        {lesson.title || 'Untitled Lesson'}
                                    </h1>

                                    <div className="flex items-center gap-2">
                                        {/* Status Badge */}
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-lg
                                            ${lesson.status === 'published'
                                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                                                : lesson.status === 'scheduled'
                                                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/30'
                                                    : 'bg-slate-500/20 text-slate-300 border-slate-400/30'
                                            }`}
                                        >
                                            {lesson.status === 'published' && <CheckCircle2 className="w-3 h-3" />}
                                            {lesson.status === 'scheduled' && <Clock className="w-3 h-3" />}
                                            {lesson.status}
                                        </span>

                                        {/* Save Status Badge */}
                                        {hasUnsavedChanges ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-400/30 animate-pulse">
                                                <AlertCircle className="w-3 h-3" />
                                                Unsaved
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                                                <CheckCircle2 className="w-3 h-3" />
                                                Saved
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <p className="text-sm text-white/50 mt-1">
                                    Lesson #{lesson.id} • Manage content, assets & publication
                                </p>
                            </div>
                        </div>

                        {/* Right Action Buttons */}
                        {role !== 'viewer' && (
                            <div className="flex items-center gap-3 shrink-0">
                                <button
                                    onClick={handleSave}
                                    disabled={saving || !hasUnsavedChanges}
                                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-sm
                                    bg-white/10 hover:bg-white/15 border border-white/20 transition shadow-lg
                                    disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <Save className="w-4 h-4" />
                                    {saving ? 'Saving...' : 'Save'}
                                </button>

                                <button
                                    onClick={() => handlePublish('published')}
                                    disabled={publishing || lesson.status === 'published' || hasUnsavedChanges}
                                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl font-bold text-sm
                                    bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600
                                    shadow-lg shadow-purple-500/30 transition
                                    disabled:opacity-40 disabled:cursor-not-allowed disabled:shadow-none"
                                    title={hasUnsavedChanges ? "Save changes first" : ""}
                                >
                                    <Rocket className="w-4 h-4" />
                                    {publishing
                                        ? 'Publishing...'
                                        : (lesson.status === 'published'
                                            ? 'Published'
                                            : (lesson.status === 'scheduled' ? 'Publish Now' : 'Publish'))
                                    }
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-[1800px] mx-auto px-6 lg:px-12 py-8 lg:py-12">
                <div className="grid grid-cols-1 xl:grid-cols-[600px_1fr] gap-8">
                    {/* RIGHT SIDEBAR - Thumbnails & Scheduling */}
                    <div className="xl:order-2 space-y-6">
                        {/* Thumbnails Section */}
                        <div className="group relative">
                            <div className="absolute -inset-1 bg-gradient-to-r from-pink-500/20 to-purple-500/20 rounded-[32px] blur opacity-50 group-hover:opacity-75 transition" />
                            
                            <div className="relative rounded-[28px] border border-white/10 bg-white/5 backdrop-blur-xl overflow-hidden">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 to-purple-500" />
                                
                                <div className="p-6 border-b border-white/10">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-500 grid place-items-center">
                                            <ImagePlus className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-black">Thumbnails</h3>
                                            <p className="text-xs text-white/60">Portrait & Landscape Assets</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6 space-y-4">
                                    {['portrait', 'landscape'].map(variant => {
                                        const lang = 'en';
                                        const url = lesson.assets?.thumbnails?.[lang]?.[variant];

                                        return (
                                            <button
                                                key={variant}
                                                type="button"
                                                onClick={() => {
                                                    if (role !== 'viewer') {
                                                        setSelectedAsset({ lang, variant, currentUrl: url });
                                                        setShowAssetModal(true);
                                                    }
                                                }}
                                                className={`w-full group/thumb rounded-3xl border border-white/10 bg-white/5 overflow-hidden
                                                hover:border-purple-400/50 hover:shadow-2xl hover:shadow-purple-500/20 transition-all
                                                ${role === 'viewer' ? 'cursor-not-allowed opacity-60' : ''}`}
                                            >
                                                <div className="px-4 py-3 bg-white/5 border-b border-white/10 flex items-center justify-between">
                                                    <span className="text-sm font-bold uppercase tracking-wider text-white/80">
                                                        {variant}
                                                    </span>
                                                    <span className="text-xs font-bold text-purple-400 opacity-0 group-hover/thumb:opacity-100 transition">
                                                        Edit
                                                    </span>
                                                </div>

                                                <div className="aspect-video bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
                                                    {url ? (
                                                        <img src={url} alt={variant} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="flex flex-col items-center gap-3 text-white/30 py-8">
                                                            <ImageIcon className="w-12 h-12" />
                                                            <span className="text-sm font-bold">No {variant} set</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Scheduling Section */}
                        <div className="group relative">
                            <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-[32px] blur opacity-50 group-hover:opacity-75 transition" />
                            
                            <div className="relative rounded-[28px] border border-white/10 bg-white/5 backdrop-blur-xl overflow-hidden">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-orange-500" />
                                
                                <div className="p-6 border-b border-white/10">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 grid place-items-center">
                                            <Calendar className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-black">Publication Schedule</h3>
                                            <p className="text-xs text-white/60">Manage publish timing</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6">
                                    {lesson.status === 'published' ? (
                                        <div className="space-y-3 text-center py-6">
                                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400/40">
                                                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-lg text-emerald-300">Live & Published</p>
                                                <p className="text-sm text-white/60 mt-1">
                                                    Since {new Date(lesson.published_at || Date.now()).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-3">
                                                    Schedule Publish Date/Time
                                                </label>
                                                <input
                                                    type="datetime-local"
                                                    readOnly={role === 'viewer'}
                                                    value={lesson.publish_at ? (() => {
                                                        const d = new Date(lesson.publish_at);
                                                        const offset = d.getTimezoneOffset() * 60000;
                                                        return new Date(d.getTime() - offset).toISOString().slice(0, 16);
                                                    })() : ''}
                                                    onChange={(e) => role !== 'viewer' && handleLocalUpdate({
                                                        publish_at: new Date(e.target.value).toISOString(),
                                                        status: 'scheduled'
                                                    })}
                                                    className={`w-full px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-white
                                                    focus:border-amber-400 focus:ring-4 focus:ring-amber-400/20 transition
                                                    ${role === 'viewer' ? 'pointer-events-none opacity-50' : ''}`}
                                                />
                                            </div>

                                            {lesson.status === 'scheduled' && lesson.publish_at && (
                                                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/30">
                                                    <p className="text-sm font-bold text-amber-300 flex items-center gap-2">
                                                        <Clock className="w-4 h-4" />
                                                        Auto-publish scheduled
                                                    </p>
                                                    <p className="text-xs text-white/60 mt-2">
                                                        {new Date(lesson.publish_at).toLocaleString()}
                                                    </p>
                                                </div>
                                            )}

                                            {!lesson.publish_at && (
                                                <p className="text-xs text-white/50 italic">
                                                    Set a date/time to enable automatic publication
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* LEFT MAIN SECTION */}
                    <div className="xl:order-1 space-y-6">
                        {/* Basic Information */}
                        <div className="group relative">
                            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 to-blue-500/20 rounded-[32px] blur opacity-50 group-hover:opacity-75 transition" />
                            
                            <div className="relative rounded-[28px] border border-white/10 bg-white/5 backdrop-blur-xl overflow-hidden">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 to-blue-500" />
                                
                                <div className="p-6 border-b border-white/10">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-500 grid place-items-center">
                                            <FileText className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-black">Basic Information</h3>
                                            <p className="text-xs text-white/60">Title & Content Type</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6 space-y-6">
                                    {/* Title */}
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-3">
                                            Lesson Title <span className="text-rose-400">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={lesson.title}
                                            readOnly={role === 'viewer'}
                                            onChange={(e) => role !== 'viewer' && handleLocalUpdate({ title: e.target.value })}
                                            placeholder="Enter a compelling title..."
                                            className={`w-full px-5 py-4 rounded-2xl border-2 bg-white/5 text-white text-lg font-semibold placeholder-white/30
                                            ${role === 'viewer'
                                                ? 'border-white/10 cursor-not-allowed opacity-60'
                                                : 'border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/20'
                                            } transition`}
                                        />
                                    </div>

                                    {/* Content Type */}
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-3">
                                            Content Type <span className="text-rose-400">*</span>
                                        </label>

                                        <div className={`grid grid-cols-2 gap-4 ${role === 'viewer' ? 'pointer-events-none opacity-60' : ''}`}>
                                            <button
                                                type="button"
                                                onClick={() => handleLocalUpdate({ content_type: 'video' })}
                                                className={`group/type relative p-5 rounded-2xl border-2 transition-all
                                                ${lesson.content_type === 'video'
                                                    ? 'border-cyan-400 bg-cyan-500/20 shadow-lg shadow-cyan-500/30'
                                                    : 'border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10'
                                                }`}
                                            >
                                                <div className="flex flex-col items-center gap-3 text-center">
                                                    <div className={`w-14 h-14 rounded-2xl grid place-items-center transition
                                                    ${lesson.content_type === 'video'
                                                        ? 'bg-cyan-500/30 border-2 border-cyan-400'
                                                        : 'bg-white/10 border border-white/20'
                                                    }`}>
                                                        <Film className="w-7 h-7" />
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-sm">Video Lesson</p>
                                                        <p className="text-xs text-white/60 mt-1">Streamed content</p>
                                                    </div>
                                                </div>
                                                
                                                {lesson.content_type === 'video' && (
                                                    <div className="absolute top-3 right-3">
                                                        <CheckCircle2 className="w-5 h-5 text-cyan-400" />
                                                    </div>
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleLocalUpdate({ content_type: 'article' })}
                                                className={`group/type relative p-5 rounded-2xl border-2 transition-all
                                                ${lesson.content_type === 'article'
                                                    ? 'border-purple-400 bg-purple-500/20 shadow-lg shadow-purple-500/30'
                                                    : 'border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10'
                                                }`}
                                            >
                                                <div className="flex flex-col items-center gap-3 text-center">
                                                    <div className={`w-14 h-14 rounded-2xl grid place-items-center transition
                                                    ${lesson.content_type === 'article'
                                                        ? 'bg-purple-500/30 border-2 border-purple-400'
                                                        : 'bg-white/10 border border-white/20'
                                                    }`}>
                                                        <FileCode className="w-7 h-7" />
                                                    </div>
                                                    <div>
                                                        <p className="font-black text-sm">Article</p>
                                                        <p className="text-xs text-white/60 mt-1">Text-based</p>
                                                    </div>
                                                </div>
                                                
                                                {lesson.content_type === 'article' && (
                                                    <div className="absolute top-3 right-3">
                                                        <CheckCircle2 className="w-5 h-5 text-purple-400" />
                                                    </div>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Media URLs */}
                        <div className="group relative">
                            <div className="absolute -inset-1 bg-gradient-to-r from-violet-500/20 to-indigo-500/20 rounded-[32px] blur opacity-50 group-hover:opacity-75 transition" />
                            
                            <div className="relative rounded-[28px] border border-white/10 bg-white/5 backdrop-blur-xl overflow-hidden">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-indigo-500" />
                                
                                <div className="p-6 border-b border-white/10">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-500 grid place-items-center">
                                            <Globe className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-black">Media & Resources</h3>
                                            <p className="text-xs text-white/60">Video source & subtitle URLs</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6 space-y-5">
                                    {/* Video URL */}
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-3">
                                            Video Source URL (English)
                                        </label>
                                        <input
                                            type="text"
                                            value={lesson.content_urls_by_language?.en || ''}
                                            readOnly={role === 'viewer'}
                                            placeholder="https://vimeo.com/..."
                                            onChange={(e) => {
                                                if (role !== 'viewer') {
                                                    const urls = { ...(lesson.content_urls_by_language || {}), en: e.target.value };
                                                    handleLocalUpdate({ content_urls_by_language: urls });
                                                }
                                            }}
                                            className={`w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/20 text-white text-sm font-mono placeholder-white/30
                                            ${role === 'viewer'
                                                ? 'cursor-not-allowed opacity-60'
                                                : 'focus:border-violet-400 focus:ring-4 focus:ring-violet-400/20'
                                            } transition`}
                                        />
                                    </div>

                                    {/* Subtitle URL */}
                                    <div>
                                        <label className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-3">
                                            Subtitle/Caption URL (English)
                                        </label>
                                        <input
                                            type="text"
                                            value={lesson.subtitle_urls_by_language?.en || ''}
                                            readOnly={role === 'viewer'}
                                            placeholder="https://... .vtt or .srt"
                                            onChange={(e) => {
                                                if (role !== 'viewer') {
                                                    const urls = { ...(lesson.subtitle_urls_by_language || {}), en: e.target.value };
                                                    handleLocalUpdate({ subtitle_urls_by_language: urls });
                                                }
                                            }}
                                            className={`w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/20 text-white text-sm font-mono placeholder-white/30
                                            ${role === 'viewer'
                                                ? 'cursor-not-allowed opacity-60'
                                                : 'focus:border-violet-400 focus:ring-4 focus:ring-violet-400/20'
                                            } transition`}
                                        />
                                    </div>

                                    <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-400/30">
                                        <p className="text-xs text-indigo-300 font-semibold flex items-center gap-2">
                                            <Sparkles className="w-4 h-4" />
                                            Tip: Use direct CDN or streaming URLs for best performance
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Asset Modal */}
            {showAssetModal && role !== 'viewer' && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in">
                    <div className="relative w-full max-w-lg">
                        <div className="absolute -inset-1 bg-gradient-to-r from-pink-500/40 to-purple-500/40 rounded-[32px] blur" />
                        
                        <div className="relative bg-gradient-to-br from-slate-900 to-slate-800 rounded-[28px] border border-white/10 overflow-hidden shadow-2xl">
                            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-500 to-purple-500" />
                            
                            <div className="p-6 border-b border-white/10 flex items-center justify-between">
                                <div>
                                    <h3 className="text-xl font-black text-white">
                                        Edit {selectedAsset?.variant} Thumbnail
                                    </h3>
                                    <p className="text-sm text-white/60 mt-1">
                                        Language: {selectedAsset?.lang?.toUpperCase()}
                                    </p>
                                </div>
                                
                                <button
                                    onClick={() => setShowAssetModal(false)}
                                    className="w-10 h-10 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition"
                                >
                                    <X className="w-5 h-5 text-white/70" />
                                </button>
                            </div>

                            <form
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    const formData = new FormData(e.target);
                                    const url = formData.get('imageUrl');
                                    handleAssetUpdate(url);
                                }}
                                className="p-6 space-y-5"
                            >
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-white/70 mb-3">
                                        Image URL
                                    </label>
                                    <input
                                        autoFocus
                                        type="text"
                                        name="imageUrl"
                                        required
                                        defaultValue={selectedAsset?.currentUrl || ''}
                                        placeholder="https://cdn.example.com/image.jpg"
                                        className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/20 text-white font-mono text-sm placeholder-white/30
                                        focus:border-purple-400 focus:ring-4 focus:ring-purple-400/20 transition"
                                    />
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowAssetModal(false)}
                                        className="flex-1 px-5 py-3 rounded-2xl font-bold bg-white/5 hover:bg-white/10 border border-white/20 transition"
                                    >
                                        Cancel
                                    </button>
                                    
                                    <button
                                        type="submit"
                                        className="flex-1 px-5 py-3 rounded-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600
                                        shadow-lg shadow-purple-500/30 transition"
                                    >
                                        Update
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>    );
}