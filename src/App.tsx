import { useEffect, useRef, useState } from "react";
import { COVER, MEDIA, thumbOf, type MediaItem } from "./media";
import { music } from "./music";
import { PlayIcon } from "./icons";
import { MusicButton } from "./MusicButton";
import { Story } from "./Story";

export function App() {
  const [coverOpen, setCoverOpen] = useState(true);
  const [storyAt, setStoryAt] = useState<number | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    document.body.classList.toggle("lock", coverOpen || storyAt !== null);
  }, [coverOpen, storyAt]);

  // Nhạc nền bật ngay khi mở web
  useEffect(() => music.autoplay(), []);

  const openAlbum = () => setCoverOpen(false);

  const openStory = (i: number) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setStoryAt(i);
  };

  const closeStory = () => {
    setStoryAt(null);
    requestAnimationFrame(() => lastFocus.current?.focus());
  };

  const videos = MEDIA.filter((m) => m.type === "video").length;

  return (
    <>
      <Cover gone={!coverOpen} onOpen={openAlbum} />

      <header className="topbar">
        <h2>Banh Mia Pate</h2>
        <MusicButton />
      </header>
      <p className="intro">
        {MEDIA.length - videos} ảnh · {videos} video · chạm vào để xem
      </p>
      <main className="grid" aria-label="Danh sách ảnh và video">
        {MEDIA.map((m, i) => (
          <Card key={m.src} item={m} index={i} onOpen={() => openStory(i)} />
        ))}
      </main>
      <button className="btn-primary fab" onClick={() => openStory(0)}>
        <PlayIcon /> Xem như phim
      </button>

      {storyAt !== null && <Story start={storyAt} onClose={closeStory} />}
    </>
  );
}

function Cover({ gone, onOpen }: { gone: boolean; onOpen: () => void }) {
  return (
    <section className={`cover${gone ? " gone" : ""}`} aria-label="Bìa album" aria-hidden={gone}>
      <div className="cover-inner">
        <div className="cover-stack" aria-hidden="true">
          {COVER.map((src) => (
            <div className="pol" key={src}>
              <img src={src} alt="" />
            </div>
          ))}
        </div>
        <h1>Banh Mia Pate</h1>
        <p>Những ngày đáng yêu của những bé mèo đắn iu</p>
        <button className="btn-primary pulse" onClick={onOpen} tabIndex={gone ? -1 : 0}>
          <PlayIcon /> Mở album
        </button>
      </div>
    </section>
  );
}

const TILTS = [-2, 1.5, -1, 2, -1.5, 1];

function Card({ item, index, onOpen }: { item: MediaItem; index: number; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);

  // Hiện dần khi cuộn tới
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <button
      ref={ref}
      className={`card${visible ? " in" : ""}`}
      style={{ "--r": `${TILTS[index % TILTS.length]}deg` } as React.CSSProperties}
      aria-label={`${item.type === "video" ? "Video" : "Ảnh"}: ${item.cap}`}
      onClick={onOpen}
    >
      <div className="thumb">
        <img src={thumbOf(item)} alt="" loading="lazy" decoding="async" />
        {item.type === "video" && (
          <span className="badge">
            <PlayIcon size={12} />
            Video
          </span>
        )}
      </div>
      <p className="cap">{item.cap}</p>
      {item.date && <p className="date">{item.date}</p>}
    </button>
  );
}
