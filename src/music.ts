/* Nhạc nền.
 * Mặc định: giai điệu hộp nhạc tự tạo bằng Web Audio (không cần file nhạc).
 * Muốn dùng bài hát riêng: chép mp3 vào sources/, rồi trong file này
 *   import song from "@/sources/ten-bai.mp3";
 * và gán MUSIC_URL = song.
 */
import { useSyncExternalStore } from "react";

const MUSIC_URL = "";

const BPM = 76;
const EIGHTH = 60 / BPM / 2;
// C - Am - F - G, mỗi hợp âm 1 ô nhịp (8 nốt móc đơn)
const CHORDS = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
const ARP = [0, 1, 2, 3, 2, 1, 2, 1];
const MELODY = [
  [76, 74], [72, 76], [77, 76], [74, 71],
  [79, 76], [76, 72], [74, 72], [71, 74],
];

class MusicPlayer {
  private ctx?: AudioContext;
  private master?: GainNode;
  private timer?: ReturnType<typeof setInterval>;
  private audio?: HTMLAudioElement;
  private nextTime = 0;
  private step = 0;
  private level = 1;
  private wanted = false; // muốn phát (có thể đang chờ trình duyệt cho phép)
  private userOff = false; // người dùng đã tự tắt nhạc
  private armed = false;
  private listeners = new Set<() => void>();
  on = false; // nhạc đang thực sự phát

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  private setup() {
    if (this.ctx) return;
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = (this.ctx = new Ctx());
    const master = (this.master = ctx.createGain());
    master.gain.value = 0;
    const dry = ctx.createGain();
    dry.gain.value = 0.75;
    const wet = ctx.createGain();
    wet.gain.value = 0.45;
    const verb = ctx.createConvolver();
    verb.buffer = this.impulse(ctx);
    master.connect(dry).connect(ctx.destination);
    master.connect(verb).connect(wet).connect(ctx.destination);
  }

  // Tiếng vang giả lập: nhiễu trắng tắt dần
  private impulse(ctx: AudioContext, seconds = 2.6) {
    const len = ctx.sampleRate * seconds;
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return buf;
  }

  // Một nốt "hộp nhạc": sine + bồi âm, tắt dần
  private pluck(midi: number, t: number, vel: number, len: number) {
    const ctx = this.ctx!;
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(vel, t + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, t + len);
    env.connect(this.master!);
    for (const [mul, g] of [[1, 1], [2, 0.28], [3, 0.07]]) {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f * mul;
      og.gain.value = g;
      o.connect(og).connect(env);
      o.start(t);
      o.stop(t + len + 0.05);
    }
  }

  private tick = () => {
    const ctx = this.ctx!;
    while (this.nextTime < ctx.currentTime + 0.25) {
      const bar = Math.floor(this.step / 8);
      const beat = this.step % 8;
      const chord = CHORDS[bar % 4];
      const tones = [chord[0], chord[1], chord[2], chord[0] + 12];
      this.pluck(tones[ARP[beat]] + 12, this.nextTime, 0.07, 1.4);
      if (beat === 0) this.pluck(chord[0] - 12, this.nextTime, 0.09, 3.2);
      if (beat === 0 || beat === 4) {
        const m = MELODY[bar % MELODY.length][beat === 0 ? 0 : 1];
        this.pluck(m + 12, this.nextTime + 0.01, 0.1, 2.4);
      }
      this.nextTime += EIGHTH;
      this.step++;
    }
  };

  private fadeTo(v: number, sec = 0.8) {
    if (this.audio) {
      this.audio.volume = Math.max(0, Math.min(1, v));
      return;
    }
    if (!this.ctx || !this.master) return;
    const g = this.master.gain;
    const now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(v, now + sec);
  }

  private setOn(v: boolean) {
    if (this.on === v) return;
    this.on = v;
    this.emit();
  }

  // Gọi mỗi khi AudioContext đổi trạng thái: chỉ phát khi trình duyệt đã cho phép
  private syncSynth = () => {
    if (!this.ctx || !this.wanted || this.ctx.state !== "running") return;
    if (!this.timer) {
      this.nextTime = this.ctx.currentTime + 0.1;
      this.timer = setInterval(this.tick, 60);
    }
    this.fadeTo(this.level);
    this.setOn(true);
  };

  private tryPlay() {
    if (MUSIC_URL) {
      this.audio ??= Object.assign(new Audio(MUSIC_URL), { loop: true });
      this.audio.volume = this.level;
      this.audio.play().then(() => this.wanted && this.setOn(true)).catch(() => {});
    } else {
      this.setup();
      this.ctx!.onstatechange = this.syncSynth;
      this.ctx!.resume().catch(() => {});
      this.syncSynth();
    }
  }

  // Trình duyệt chặn tiếng trước khi người dùng tương tác → phát ở lần chạm/phím đầu tiên
  private armGesture() {
    if (this.armed) return;
    this.armed = true;
    const events = ["pointerdown", "touchend", "click", "keydown"] as const;
    const handler = (e: Event) => {
      // Nút bật/tắt nhạc tự xử lý, tránh vừa bật vừa tắt
      if ((e.target as Element | null)?.closest?.("[data-music-toggle]")) return;
      if (this.wanted && !this.on) this.tryPlay();
      if (this.on || !this.wanted) {
        events.forEach((ev) => window.removeEventListener(ev, handler, true));
        this.armed = false;
      }
    };
    events.forEach((ev) => window.addEventListener(ev, handler, true));
  }

  /** Phát ngay khi mở web (nếu trình duyệt cho phép), không thì phát ở lần chạm đầu tiên. */
  autoplay() {
    if (this.userOff) return;
    this.wanted = true;
    this.tryPlay();
    this.armGesture();
  }

  start() {
    this.userOff = false;
    this.wanted = true;
    this.tryPlay();
  }

  stop() {
    this.userOff = true; // người dùng tự tắt → không tự bật lại
    this.wanted = false;
    if (this.audio) this.audio.pause();
    else {
      this.fadeTo(0, 0.4);
      clearInterval(this.timer);
      this.timer = undefined;
    }
    this.setOn(false);
  }

  toggle() {
    this.on ? this.stop() : this.start();
  }

  /** Giảm nhạc khi video đang phát tiếng. */
  duck(ducked: boolean) {
    this.level = ducked ? 0.12 : 1;
    if (this.on) this.fadeTo(this.level, 0.5);
  }
}

export const music = new MusicPlayer();

export function useMusicOn() {
  return useSyncExternalStore(music.subscribe, () => music.on);
}
