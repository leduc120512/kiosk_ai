export interface HoSoUngTuyen {
  /** id vị trí, rỗng là gửi hồ sơ chung. */
  viTri: string;
  hoTen: string;
  soDienThoai: string;
  email: string;
  cv?: File;
  lienKet?: string;
  gioiThieu?: string;
}
