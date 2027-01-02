import { useEffect, useRef, useState } from "react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Round 137: "All kinds of families" bonus video gallery — age-appropriate YouTube
// videos celebrating all kinds of families and friendships around the world, from
// trusted children's channels. Embedded with YouTube privacy-enhanced mode
// (youtube-nocookie.com). Videos load only when scrolled into view so pages stay fast.
// Placed at the very bottom of every page (below the "Online right now" list).
export function FamilyVideos() {
  const [videos, setVideos] = useState(null);
  const [active, setActive] = useState(null); // video id playing
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  // Lazy: only fetch + render when the section scrolls into view
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setVisible(true);
        io.disconnect();
      }
    }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    fetch(`${API}/family-videos`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setVideos(d.videos || []))
      .catch(() => setVideos([]));
  }, [visible]);

  return (
    <section ref={ref} data-testid="family-videos" className="bg-slate-950 text-white border-t border-slate-800 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-slate-500 mb-1">Bonus videos</div>
        <h2 className="font-display font-extrabold text-2xl sm:text-3xl mb-2 text-amber-300" data-testid="family-videos-title">All kinds of families 🌍</h2>
        <p className="font-semibold text-slate-400 text-sm mb-6 max-w-2xl">Happy videos from Sesame Street, PBS Kids, CBeebies and UNICEF about families and friends everywhere — big, small, near and far. Tap one to play it right here!</p>
        {!visible || videos === null ? (
          <div className="text-slate-500 font-semibold text-sm py-8 text-center" data-testid="family-videos-loading">Loading videos…</div>
        ) : videos.length === 0 ? (
          <div className="text-slate-500 font-semibold text-sm py-8 text-center">No videos yet — check back soon!</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="family-videos-grid">
            {videos.map((v) => (
              <div key={v.id} data-testid={`family-video-${v.id}`} className="rounded-2xl overflow-hidden border-2 border-slate-800 bg-slate-900">
                {active === v.id ? (
                  <div className="aspect-video bg-black">
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${v.id}?rel=0&autoplay=1`}
                      title={v.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                      data-testid={`family-video-iframe-${v.id}`}
                    />
                  </div>
                ) : (
                  <button
                    data-testid={`family-video-play-${v.id}`}
                    onClick={() => setActive(v.id)}
                    className="w-full aspect-video relative group bg-slate-800 flex items-center justify-center"
                    aria-label={`Play ${v.title}`}
                  >
                    <img src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt={v.title} className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" loading="lazy" />
                    <span className="relative z-10 w-14 h-14 rounded-full bg-rose-600 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      <svg viewBox="0 0 24 24" className="w-7 h-7 fill-white ml-1"><path d="M8 5v14l11-7z" /></svg>
                    </span>
                  </button>
                )}
                <div className="p-3">
                  <div className="font-display font-bold text-sm leading-tight">{v.title}</div>
                  {v.channel && <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{v.channel}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
