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
import p12 from "@/sources/12-meo-muop-ngu-trong-tay.jpg";
import p13 from "@/sources/13-meo-muop-mat-tron-xoe.jpg";
import p15 from "@/sources/15-meo-xam-duoc-be.jpg";
import p16 from "@/sources/16-meo-muop-ngua-bung-tren-dui.jpg";
import p17 from "@/sources/17-meo-muop-gio-tay.jpg";
import p18 from "@/sources/18-meo-xam-tren-may-giat.jpg";
import p19 from "@/sources/19-meo-xam-tren-ghe.jpg";
import p20 from "@/sources/20-meo-muop-canh-dep.jpg";
import p21 from "@/sources/21-meo-xam-lim-dim.jpg";
import p22 from "@/sources/22-meo-muop-tren-noc-tu.jpg";
import p23 from "@/sources/23-meo-muop-duoc-gai-cam.jpg";
import p30 from "@/sources/30-meo-trang-nam-dai.jpg";
import p31 from "@/sources/31-meo-xam-nheo-mat.jpg";
import p32 from "@/sources/32-meo-muop-dap-chan.jpg";
import v33 from "@/sources/33-video-meo-xam-nam-bep.mp4";
import v33poster from "@/sources/33-video-meo-xam-nam-bep-poster.jpg";
import p34 from "@/sources/34-cho-pom-di-dao.jpg";
import p35 from "@/sources/35-cho-pom-cuoi-ben-hoa.jpg";
import p36 from "@/sources/36-cho-pom-choi-do-choi.jpg";
import p37 from "@/sources/37-cho-pom-nhin-may.jpg";

export type MediaItem =
  | { type: "image"; src: string; cap: string; date?: string }
  | { type: "video"; src: string; poster: string; cap: string; date?: string };

export const MEDIA: MediaItem[] = [
  { type: "image", src: p35, cap: "Cười tươi bên hoa" },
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
  { type: "image", src: p12, cap: "Ngủ ngon trong vòng tay", date: "07.03.2026" },
  { type: "image", src: p13, cap: "Mắt tròn xoe ngơ ngác", date: "12.03.2026" },
  { type: "image", src: p15, cap: "Bế lên là ngoan re", date: "17.03.2026" },
  { type: "image", src: p16, cap: "Ngửa bụng trên đùi sen", date: "20.03.2026" },
  { type: "image", src: p17, cap: "Giơ tay đầu hàng", date: "27.03.2026" },
  { type: "image", src: p30, cap: "Nằm dài giữa nhà" },
  { type: "video", src: v33, poster: v33poster, cap: "Nằm bẹp như bánh" },
  { type: "image", src: p31, cap: "Nheo mắt làm nũng" },
  { type: "image", src: p32, cap: "Đắp chăn ngủ khò" },
  { type: "image", src: p18, cap: "Giám sát máy giặt", date: "28.07.2026" },
  { type: "image", src: p22, cap: "Trên nóc tủ có tui" },
  { type: "image", src: p23, cap: "Gãi cằm mắt tròn xoe" },
  { type: "image", src: p19, cap: "Ghế này có chủ rồi", date: "05.10.2026" },
  { type: "image", src: p20, cap: "Ngồi canh dép", date: "06.11.2026" },
  { type: "image", src: p21, cap: "Đợi cơm lim dim", date: "20.11.2026" },
  { type: "image", src: p34, cap: "Bạn cún đi dạo" },
  { type: "image", src: p36, cap: "Đồ chơi của tui nha" },
  { type: "image", src: p37, cap: "Nhìn máy nè" },
];

// Ảnh xếp chồng ở trang bìa (ảnh cuối nằm trên cùng)
export const COVER = [p05, p02, p01];

export const thumbOf = (m: MediaItem) => (m.type === "video" ? m.poster : m.src);
