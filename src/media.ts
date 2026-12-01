// Danh sách ảnh/video trong album. Thứ tự trong mảng = thứ tự xem.
// Sửa caption / ngày trực tiếp ở đây.
import p01 from "@/sources/01-meo-trang-deo-loa.jpg";
import p02 from "@/sources/02-meo-xam-le-luoi.jpg";
import p03 from "@/sources/03-meo-xam-duoc-vuot.jpg";
import p04 from "@/sources/04-meo-muop-ngu-nuong.jpg";
import p05 from "@/sources/05-ba-be-xem-ipad.jpg";
import p06 from "@/sources/06-meo-muop-ngua-mat.jpg";
import p07 from "@/sources/07-meo-muop-ngoap.jpg";
import p08 from "@/sources/08-meo-muop-nam-ngua.jpg";
import v10 from "@/sources/10-video-meo-muop-ron-ren.mp4";
import v10poster from "@/sources/10-video-meo-muop-ron-ren-poster.jpg";
import v11 from "@/sources/11-video-be-meo-muop.mp4";
import v11poster from "@/sources/11-video-be-meo-muop-poster.jpg";

export type MediaItem =
  | { type: "image"; src: string; cap: string; date?: string }
  | { type: "video"; src: string; poster: string; cap: string; date?: string };

export const MEDIA: MediaItem[] = [
  { type: "image", src: p05, cap: "Cả nhà cùng xem iPad", date: "28.05.2026" },
  { type: "image", src: p01, cap: "Đeo loa vẫn xinh nha", date: "14.05.2026" },
  { type: "image", src: p02, cap: "Lè lưỡi cái nè", date: "15.05.2026" },
  { type: "image", src: p03, cap: "Được vuốt lưng là ngoan liền" },
  { type: "video", src: v10, poster: v10poster, cap: "Rón rén đi săn" },
  { type: "image", src: p04, cap: "Ngủ nướng là chuyên môn", date: "20.05.2026" },
  { type: "image", src: p06, cap: "Ngước nhìn trời chờ cá rơi", date: "16.07.2026" },
  { type: "image", src: p07, cap: "Gầm gừ như hổ con" },
  { type: "image", src: p08, cap: "Nằm ngửa xin gãi bụng" },
  { type: "video", src: v11, poster: v11poster, cap: "Bế bổng lên nè" },
];

// Ảnh xếp chồng ở trang bìa (ảnh cuối nằm trên cùng)
export const COVER = [p05, p02, p01];

export const thumbOf = (m: MediaItem) => (m.type === "video" ? m.poster : m.src);
