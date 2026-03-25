import { DiplomaBook, GraduationDecision, CustomField, DiplomaRecord } from "../types/type";

export const initialBooks: DiplomaBook[] = [
  { id: 'book-2025', year: 2025, name: 'Sổ văn bằng năm 2025', currentSerial: 3 },
  { id: 'book-2026', year: 2026, name: 'Sổ văn bằng năm 2026', currentSerial: 2 },
];

export const initialDecisions: GraduationDecision[] = [
  {
    id: 'dec-001',
    decisionNumber: '15/QĐ-ĐHXYZ',
    issueDate: '2025-06-15',
    summary: 'Quyết định công nhận tốt nghiệp đợt 1 năm 2025',
    bookId: 'book-2025',
    lookupCount: 12,
  },
  {
    id: 'dec-002',
    decisionNumber: '42/QĐ-ĐHXYZ',
    issueDate: '2025-12-20',
    summary: 'Quyết định công nhận tốt nghiệp đợt 2 năm 2025',
    bookId: 'book-2025',
    lookupCount: 8,
  },
  {
    id: 'dec-003',
    decisionNumber: '07/QĐ-ĐHXYZ',
    issueDate: '2026-06-10',
    summary: 'Quyết định công nhận tốt nghiệp đợt 1 năm 2026',
    bookId: 'book-2026',
    lookupCount: 5,
  },
];

export const initialCustomFields: CustomField[] = [
  { id: 'cf-1', name: 'gpa', label: 'Điểm trung bình', type: 'Number' },
  { id: 'cf-2', name: 'rank', label: 'Xếp loại', type: 'String' },
  { id: 'cf-3', name: 'trainingSystem', label: 'Hệ đào tạo', type: 'String' },
  { id: 'cf-4', name: 'birthPlace', label: 'Nơi sinh', type: 'String' },
  { id: 'cf-5', name: 'ethnicity', label: 'Dân tộc', type: 'String' },
  { id: 'cf-6', name: 'enrollDate', label: 'Ngày nhập học', type: 'Date' },
];

export const initialDiplomas: DiplomaRecord[] = [
  {
    id: 'd-001',
    serialNumber: 1,
    diplomaId: 'VB-2025-001',
    studentId: 'SV2019001',
    fullName: 'Phạm Hải Đăng',
    birthDate: '2001-03-15',
    decisionId: 'dec-001',
    bookId: 'book-2025',
    customFields: { gpa: 3.5, rank: 'Giỏi', trainingSystem: 'Chính quy', birthPlace: 'Hà Nội', ethnicity: 'Kinh', enrollDate: '2019-09-01' },
  },
  {
    id: 'd-002',
    serialNumber: 2,
    diplomaId: 'VB-2025-002',
    studentId: 'SV2019002',
    fullName: 'Trần Văn Bảo',
    birthDate: '2001-07-22',
    decisionId: 'dec-001',
    bookId: 'book-2025',
    customFields: { gpa: 3.8, rank: 'Xuất sắc', trainingSystem: 'Chính quy', birthPlace: 'TP.HCM', ethnicity: 'Kinh', enrollDate: '2019-09-01' },
  },
  {
    id: 'd-003',
    serialNumber: 3,
    diplomaId: 'VB-2025-003',
    studentId: 'SV2019003',
    fullName: 'Lê Quang Cường',
    birthDate: '2001-11-05',
    decisionId: 'dec-002',
    bookId: 'book-2025',
    customFields: { gpa: 3.2, rank: 'Khá', trainingSystem: 'Chính quy', birthPlace: 'Đà Nẵng', ethnicity: 'Kinh', enrollDate: '2019-09-01' },
  },
  {
    id: 'd-004',
    serialNumber: 1,
    diplomaId: 'VB-2026-001',
    studentId: 'SV2020001',
    fullName: 'Phạm Thị Dung',
    birthDate: '2002-01-18',
    decisionId: 'dec-003',
    bookId: 'book-2026',
    customFields: { gpa: 3.6, rank: 'Giỏi', trainingSystem: 'Chính quy', birthPlace: 'Hải Phòng', ethnicity: 'Kinh', enrollDate: '2020-09-01' },
  },
  {
    id: 'd-005',
    serialNumber: 2,
    diplomaId: 'VB-2026-002',
    studentId: 'SV2020002',
    fullName: 'Hoàng Văn Em',
    birthDate: '2002-04-30',
    decisionId: 'dec-003',
    bookId: 'book-2026',
    customFields: { gpa: 2.9, rank: 'Trung bình khá', trainingSystem: 'Vừa làm vừa học', birthPlace: 'Nghệ An', ethnicity: 'Thái', enrollDate: '2020-09-01' },
  },
];