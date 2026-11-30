import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Flag,
  Loader2,
  MessageCircle,
  Search,
  Send,
  Share2,
  ThumbsUp,
  Users,
} from 'lucide-react';

const CROP_FILTERS = ['all', 'Chilli', 'Paddy', 'Tomato', 'Cotton', 'Soil / Organic'];

export function CommunityView({ language, user, profile }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [cropFilter, setCropFilter] = useState('all');

  // Composer state
  const [title, setTitle] = useState('');
  const [crop, setCrop] = useState(profile.mainCropsSummary?.split(',')[0]?.trim() || 'Chilli');
  const [region, setRegion] = useState(
    [profile.district, profile.state].filter(Boolean).join(', ') || 'Andhra Pradesh'
  );
  const [body, setBody] = useState('');
  const [posting, setPosting] = useState(false);

  // Expanded comments & replies
  const [expandedPostId, setExpandedPostId] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [likedIds, setLikedIds] = useState({});
  const [reportedIds, setReportedIds] = useState({});
  const [copiedId, setCopiedId] = useState(null);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm.trim()) params.set('q', searchTerm.trim());
      if (cropFilter && cropFilter !== 'all') params.set('crop', cropFilter);
      const resp = await fetch(`/api/community?${params.toString()}`);
      const data = await resp.json();
      if (resp.ok && Array.isArray(data.posts)) {
        setPosts(data.posts);
      }
    } finally {
      setLoading(false);
    }
  }, [searchTerm, cropFilter]);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setPosting(true);
    try {
      const resp = await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: user?.displayName || profile.displayName || 'Farmer',
          crop,
          region,
          title: title.trim(),
          body: body.trim(),
        }),
      });
      const data = await resp.json();
      if (resp.ok && data.post) {
        setPosts((prev) => [data.post, ...prev]);
        setTitle('');
        setBody('');
      }
    } finally {
      setPosting(false);
    }
  };

  const handleLike = async (postId) => {
    if (likedIds[postId]) return;
    setLikedIds((prev) => ({ ...prev, [postId]: true }));
    const resp = await fetch(`/api/community/${encodeURIComponent(postId)}/like`, {
      method: 'POST',
    });
    if (resp.ok) {
      const data = await resp.json();
      if (data.post) {
        setPosts((prev) => prev.map((p) => (p.id === postId ? data.post : p)));
      }
    }
  };

  const handleComment = async (postId) => {
    if (!commentText.trim()) return;
    const resp = await fetch(`/api/community/${encodeURIComponent(postId)}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        authorName: user?.displayName || profile.displayName || 'Farmer',
        text: commentText.trim(),
      }),
    });
    if (resp.ok) {
      const data = await resp.json();
      if (data.post) {
        setPosts((prev) => prev.map((p) => (p.id === postId ? data.post : p)));
      }
      setCommentText('');
    }
  };

  const handleReport = async (postId) => {
    if (reportedIds[postId]) return;
    setReportedIds((prev) => ({ ...prev, [postId]: true }));
    await fetch(`/api/community/${encodeURIComponent(postId)}/report`, { method: 'POST' });
  };

  const handleShare = (postId) => {
    const url = `${window.location.origin}/?post=${encodeURIComponent(postId)}`;
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(url);
    }
    setCopiedId(postId);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const copy =
    language === 'te'
      ? {
          title: 'రైతు సంఘం & అనుభవాల వేదిక',
          subtitle: 'తోటి రైతులతో పంట అనుభవాలు, ప్రశ్నలు మరియు స్థానిక పద్ధతులను పంచుకోండి.',
          askHeading: 'ప్రశ్న అడగండి లేదా అనుభవం పంచుకోండి',
          postBtn: 'పోస్ట్ చేయండి',
          searchPh: 'పంట లేదా ప్రాంతం వెతకండి...',
          sampleLabel: 'నమూనా చర్చ',
        }
      : language === 'hi'
        ? {
            title: 'किसान समुदाय व अनुभव मंच',
            subtitle: 'अन्य किसानों से फसल अनुभव, सिंचाई के तरीके और स्थानीय सुझाव साझा करें।',
            askHeading: 'सवाल पूछें या खेती का अनुभव साझा करें',
            postBtn: 'पोस्ट करें',
            searchPh: 'फसल या क्षेत्र खोजें...',
            sampleLabel: 'उदाहरण चर्चा',
          }
        : {
            title: 'Farmer Community Forum',
            subtitle: 'Ask crop questions, compare field experiences, and learn practical techniques from fellow farmers.',
            askHeading: 'Ask a Question or Share Experience',
            postBtn: 'Post Discussion',
            searchPh: 'Search discussions by crop or district...',
            sampleLabel: 'Sample Discussion',
          };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14532D] flex items-center gap-2.5">
          <Users className="w-7 h-7 text-[#22C55E]" />
          <span>{copy.title}</span>
        </h1>
        <p className="text-sm text-[#1F2937]/75 mt-1">{copy.subtitle}</p>
      </div>

      {/* Create Post Composer */}
      <form onSubmit={(e) => void handleCreatePost(e)} className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#14532D]">{copy.askHeading}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Discussion title..."
            required
            className="sm:col-span-1 min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm"
          />
          <input
            type="text"
            value={crop}
            onChange={(e) => setCrop(e.target.value)}
            placeholder="Crop (e.g., Paddy, Chilli)"
            className="min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm"
          />
          <input
            type="text"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            placeholder="District / State"
            className="min-h-[44px] px-3.5 rounded-xl border border-[#14532D]/20 glass-input text-sm"
          />
        </div>
        <textarea
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Describe your question, irrigation observation, or harvest tip..."
          required
          className="w-full p-3.5 rounded-2xl border border-[#14532D]/20 glass-input text-sm"
        />
        <button
          type="submit"
          disabled={posting || !title.trim() || !body.trim()}
          className="min-h-[44px] px-5 rounded-xl bg-[#14532D] text-white text-sm font-bold inline-flex items-center gap-2 hover:bg-[#14532D]/90 disabled:opacity-45"
        >
          {posting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 text-[#FACC15]" />}
          <span>{copy.postBtn}</span>
        </button>
      </form>

      {/* Search & Crop Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CROP_FILTERS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setCropFilter(tag)}
              className={`min-h-[38px] px-3 rounded-xl text-xs font-bold transition-colors ${
                cropFilter === tag
                  ? 'bg-[#14532D] text-white'
                  : 'bg-white/80 text-[#14532D] border border-[#14532D]/15 hover:border-[#14532D]/40'
              }`}
            >
              {tag === 'all' ? 'All Topics' : tag}
            </button>
          ))}
        </div>
        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-[#1F2937]/50 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={copy.searchPh}
            className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-[#14532D]/20 bg-white text-sm"
          />
        </div>
      </div>

      {/* Discussions List */}
      {loading ? (
        <div className="glass-panel rounded-3xl p-8 flex items-center justify-center gap-2 text-[#14532D]">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-semibold">Loading community threads...</span>
        </div>
      ) : posts.length === 0 ? (
        <div className="glass-panel rounded-3xl p-8 text-center text-sm text-[#1F2937]/75">
          No matching discussions found. Start a new thread above.
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const expanded = expandedPostId === post.id;
            return (
              <article key={post.id} className="glass-panel rounded-3xl p-5 sm:p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#1F2937]/70">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#14532D]">{post.authorName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.crop}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.region}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono-num">
                    {post.isSample && (
                      <span className="text-[11px] font-semibold text-amber-800">
                        {copy.sampleLabel}
                      </span>
                    )}
                    <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <h3 className="font-display text-lg font-bold text-[#14532D]">{post.title}</h3>
                <p className="text-sm text-[#1F2937]/90 leading-relaxed whitespace-pre-wrap">
                  {post.body}
                </p>

                <div className="pt-2 border-t border-[#14532D]/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleLike(post.id)}
                      className={`min-h-[36px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 ${
                        likedIds[post.id]
                          ? 'bg-[#DCFCE7] border-[#22C55E] text-[#14532D]'
                          : 'bg-white/80 border-[#14532D]/15 text-[#14532D] hover:bg-white'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span className="font-mono-num">{post.likes || 0}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedPostId(expanded ? null : post.id)}
                      className="min-h-[36px] px-3 rounded-xl border border-[#14532D]/15 bg-white/80 text-xs font-semibold text-[#14532D] inline-flex items-center gap-1.5 hover:bg-white"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span className="font-mono-num">{(post.comments || []).length} Replies</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleShare(post.id)}
                      className="min-h-[36px] px-3 rounded-xl border border-[#14532D]/15 bg-white/80 text-xs font-semibold text-[#14532D] inline-flex items-center gap-1.5 hover:bg-white"
                    >
                      {copiedId === post.id ? <Check className="w-3.5 h-3.5 text-[#22C55E]" /> : <Share2 className="w-3.5 h-3.5" />}
                      <span>{copiedId === post.id ? 'Link Copied' : 'Share'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleReport(post.id)}
                    className="min-h-[36px] px-2.5 rounded-xl text-xs font-semibold text-[#1F2937]/60 hover:text-red-700 inline-flex items-center gap-1"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>{reportedIds[post.id] ? 'Reported' : 'Report'}</span>
                  </button>
                </div>

                {expanded && (
                  <div className="pt-3 border-t border-[#14532D]/10 space-y-3">
                    {(post.comments || []).map((c) => (
                      <div key={c.id} className="rounded-2xl bg-[#F8FAF0] border border-[#14532D]/10 p-3 text-xs sm:text-sm">
                        <p className="font-bold text-[#14532D]">{c.authorName}</p>
                        <p className="text-[#1F2937]/85 mt-0.5">{c.text}</p>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder="Write a helpful reply..."
                        className="flex-1 min-h-[40px] px-3 rounded-xl border border-[#14532D]/20 bg-white text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => void handleComment(post.id)}
                        className="min-h-[40px] px-4 rounded-xl bg-[#14532D] text-white text-xs font-bold hover:bg-[#14532D]/90"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
