import { LoaiPhong } from "../enum/loaiphong.enum";
export interface PhongHoc {
  id: number;
  maPhong: string;
  tenPhong: string;
  soChoNgoi: number;
  loaiPhong: LoaiPhong;
  nguoiPhuTrach: string;
}
