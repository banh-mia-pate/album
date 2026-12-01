import { useCallback, useEffect, useRef, useState } from "react";
import { MEDIA, thumbOf } from "./media";
import { music } from "./music";
import { CloseIcon } from "./icons";
import { MusicButton } from "./MusicButton";

const PHOTO_MS = 5000; // thời gian mỗi ảnh

/** Xem toàn màn hình kiểu story: chạm trái/phải, giữ để dừng, vuốt xuống để đóng. */
export function Story({ start, onClose }: { start: number; onClose: () => void }) {
  const [idx, setIdx] = useState(start);
  const [paused, setPaused] = useState(false);
  const [ended, setEnded] = useState(false);
  const [hint, setHint] = useState("");

  const fillRefs = useRef<(HTMLElement | null)[]>([]);
  const elapsed = useRef(0); // ms đã xem của ảnh hiện tại (giữ nguyên khi tạm dừng)
  const videoRef = useRef<HTMLVideoElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const againRef = useRef<HTMLButtonElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  const item = MEDIA[idx];
  const last = MEDIA.length - 1;

  const go = useCallback((i: number) => {
    setEnded(false);
    setIdx(Math.max(0, Math.min(last, i)));
  }, [last]);
  const next = useCallback(() => {
    setIdx((i) => {
      if (i >= last) {
        setEnded(true);
        return i;
      }
      return i + 1;
    });
  }, [last]);
  const prev = useCallback(() => go(idx - 1), [go, idx]);

  useEffect(() => {
    elapsed.current = 0;
  }, [idx, ended]);

  // Thanh tiến trình: cập nhật thẳng DOM mỗi khung hình để không render lại React
  useEffect(() => {
    fillRefs.current.forEach((f, j) => {
      if (f) f.style.width = j < idx || ended ? "100%" : "0%";
    });
    if (ended || paused) return;

    let raf = 0;
    let t0 = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      elapsed.current += now - t0;
      t0 = now;
      let p: number;
      if (item.type === "video") {
        const v = videoRef.current;
        p = v && v.duration ? v.currentTime / v.duration : 0;
      } else {
        p = elapsed.current / PHOTO_MS;
        if (p >= 1) {
          cancelAnimationFrame(raf);
          next();
          return;
        }
      }
      const f = fillRefs.current[idx];
      if (f) f.style.width = `${Math.min(100, p * 100)}%`;
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [idx, paused, ended, item, next]);

  // Video: phát / dừng, giảm nhạc nền khi video có tiếng
  useEffect(() => {
    const v = videoRef.current;
    if (item.type !== "video" || !v) {
      music.duck(false);
      return;
    }
    if (paused || ended) {
      v.pause();
      return;
    }
    v.muted = false;
    v.play()
      .then(() => music.duck(true))
      .catch(() => {
        // Trình duyệt chặn tiếng → phát không tiếng
        v.muted = true;
        v.play().catch(() => {});
        music.duck(false);
      });
  }, [idx, item, paused, ended]);

  useEffect(() => () => music.duck(false), []);

  // Tải trước ảnh kế tiếp
  useEffect(() => {
    const n = MEDIA[idx + 1];
    if (n) new Image().src = thumbOf(n);
  }, [idx]);

  // Focus + phím tắt
  useEffect(() => {
    (ended ? againRef : closeRef).current?.focus({ focusVisible: false } as FocusOptions);
  }, [ended]);

  const flash = (text: string) => {
    setHint(text);
    window.setTimeout(() => setHint(""), 900);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === " " && !(e.target as HTMLElement).closest("button")) {
        e.preventDefault();
        setPaused((p) => {
          flash(p ? "Tiếp tục" : "Tạm dừng");
          return !p;
        });
      }
    };
    const onHide = () => document.hidden && setPaused(true);
    document.addEventListener("keydown", onKey);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [next, prev, onClose]);

  // Cử chỉ chạm
  const gesture = useRef<{ x: number; y: number; held: boolean; timer: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button") || ended) return;
    const g = { x: e.clientX, y: e.clientY, held: false, timer: 0 };
    g.timer = window.setTimeout(() => {
      g.held = true;
      setPaused(true);
    }, 220);
    gesture.current = g;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g) return;
    gesture.current = null;
    clearTimeout(g.timer);
    if (g.held) return setPaused(false);
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) return onClose();
    if (Math.abs(dx) > 60) return dx < 0 ? next() : prev();
    // Chạm 1/3 bên trái khung ảnh = lùi, còn lại = tới (tính theo khung, đúng cả trên PC)
    const r = frameRef.current?.getBoundingClientRect();
    const left = r ? r.left : 0;
    const width = r ? r.width : window.innerWidth;
    e.clientX < left + width / 3 ? prev() : next();
  };
  const onPointerCancel = () => {
    const g = gesture.current;
    if (!g) return;
    clearTimeout(g.timer);
    if (g.held) setPaused(false);
    gesture.current = null;
  };

  return (
    <section
      className={`story${paused ? " paused" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Trình xem kỷ niệm"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="backdrop" style={{ backgroundImage: `url("${thumbOf(item)}")` }} />

      <div className="frame" ref={frameRef}>
      <div className="stage">
        {item.type === "video" ? (
          <video
            key={item.src}
            ref={videoRef}
            className="fade-in"
            src={item.src}
            poster={item.poster}
            playsInline
            preload="auto"
            onEnded={next}
          />
        ) : (
          <img key={item.src} className={`fade-in${idx % 2 ? " alt" : ""}`} src={item.src} alt={item.cap} />
        )}
      </div>

      <div className="top">
        <div className="bars">
          {MEDIA.map((m, j) => (
            <div className="bar" key={m.src}>
              <i ref={(el) => { fillRefs.current[j] = el; }} />
            </div>
          ))}
        </div>
        <div className="meta">
          <div className="t" aria-live="polite">
            {idx + 1} / {MEDIA.length}
            {item.date && <small>{item.date}</small>}
          </div>
          <MusicButton dark />
          <button ref={closeRef} className="icon-btn dark" aria-label="Đóng" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
      </div>

      <div className="caption">
        <span key={item.src}>{item.cap}</span>
      </div>

      <div className={`hint${hint ? " show" : ""}`}>{hint}</div>

      {ended && (
        <div className="end">
          <div>
            <h3>Hết rồi nè ♥</h3>
            <div className="row">
              <button ref={againRef} className="again" onClick={() => go(0)}>Xem lại</button>
              <button className="back" onClick={onClose}>Về album</button>
            </div>
          </div>
        </div>
      )}
      </div>
    </section>
  );
}
