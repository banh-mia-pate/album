import { music, useMusicOn } from "./music";
import { MusicOffIcon, MusicOnIcon } from "./icons";

export function MusicButton({ dark = false }: { dark?: boolean }) {
  const on = useMusicOn();
  return (
    <button
      className={`icon-btn${dark ? " dark" : ""}${on ? " playing" : ""}`}
      aria-label={on ? "Tắt nhạc" : "Bật nhạc"}
      aria-pressed={on}
      data-music-toggle
      onClick={() => music.toggle()}
    >
      {on ? <MusicOnIcon /> : <MusicOffIcon />}
    </button>
  );
}
