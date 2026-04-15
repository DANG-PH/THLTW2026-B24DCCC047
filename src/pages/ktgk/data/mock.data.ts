import { LoaiPhong } from "../enum/loaiphong.enum";
import { PhongHoc } from "../interfaces/phonghoc.interface";

export const DANH_SACH_PHU_TRACH = ['Lê Quang Thành', 'Vũ Văn Thương', 'Đặng Anh Tuấn', 'Phạm Hải Đăng'];

export const DATA_MAU: PhongHoc[] = [
  { id: 1, maPhong: 'P401', tenPhong: 'Phòng 401 HQV', soChoNgoi: 40, loaiPhong: LoaiPhong.LY_THUYET, nguoiPhuTrach: DANH_SACH_PHU_TRACH[0] },
  { id: 2, maPhong: 'P402', tenPhong: 'Phòng 402 HQV', soChoNgoi: 50, loaiPhong: LoaiPhong.THUC_HANH, nguoiPhuTrach: DANH_SACH_PHU_TRACH[1] },
  { id: 3, maPhong: 'HT02', tenPhong: 'Hội trường 2', soChoNgoi: 100, loaiPhong: LoaiPhong.HOI_TRUONG, nguoiPhuTrach: DANH_SACH_PHU_TRACH[2] },
  { id: 4, maPhong: 'P501', tenPhong: 'Phòng 501 HQV', soChoNgoi: 25, loaiPhong: LoaiPhong.LY_THUYET, nguoiPhuTrach: DANH_SACH_PHU_TRACH[3] },
  { id: 5, maPhong: 'P502', tenPhong: 'Phòng 502 HQV', soChoNgoi: 35, loaiPhong: LoaiPhong.THUC_HANH, nguoiPhuTrach: DANH_SACH_PHU_TRACH[0] },
];