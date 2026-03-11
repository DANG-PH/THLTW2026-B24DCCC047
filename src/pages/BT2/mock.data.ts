export const initialKnowledgeBlocks: KnowledgeBlock[] = [
  { id: "kb1", name: "Tổng quan", description: "Kiến thức nền tảng, giới thiệu" },
  { id: "kb2", name: "Chuyên sâu", description: "Kiến thức nâng cao, chuyên ngành" },
  { id: "kb3", name: "Thực hành", description: "Bài tập thực hành, ứng dụng" },
];

export const initialSubjects: Subject[] = [
  { id: "s1", code: "CS101", name: "Nhập môn lập trình", credits: 3 },
  { id: "s2", code: "CS201", name: "Cấu trúc dữ liệu & Giải thuật", credits: 4 },
  { id: "s3", code: "CS301", name: "Cơ sở dữ liệu", credits: 3 },
];

export const initialQuestions: Question[] = [
  { id: "q1", subjectId: "s1", content: "Biến là gì? Nêu cách khai báo biến trong ngôn ngữ lập trình C.", difficulty: "Dễ", knowledgeBlockId: "kb1" },
  { id: "q2", subjectId: "s1", content: "Trình bày cấu trúc điều khiển vòng lặp for và while. So sánh điểm khác nhau.", difficulty: "Trung bình", knowledgeBlockId: "kb1" },
  { id: "q3", subjectId: "s1", content: "Giải thích khái niệm đệ quy. Viết hàm tính giai thừa bằng đệ quy.", difficulty: "Khó", knowledgeBlockId: "kb2" },
  { id: "q4", subjectId: "s1", content: "Phân tích độ phức tạp thuật toán sắp xếp nổi bọt. Đề xuất cải tiến.", difficulty: "Rất khó", knowledgeBlockId: "kb2" },
  { id: "q5", subjectId: "s1", content: "Viết chương trình in ra các số nguyên tố từ 1 đến 100.", difficulty: "Trung bình", knowledgeBlockId: "kb3" },
  { id: "q6", subjectId: "s2", content: "Định nghĩa mảng một chiều. Trình bày cách truy cập phần tử.", difficulty: "Dễ", knowledgeBlockId: "kb1" },
  { id: "q7", subjectId: "s2", content: "So sánh Linked List và Array. Khi nào nên dùng cái nào?", difficulty: "Trung bình", knowledgeBlockId: "kb1" },
  { id: "q8", subjectId: "s2", content: "Trình bày cấu trúc dữ liệu Stack và Queue. Nêu ứng dụng thực tế.", difficulty: "Khó", knowledgeBlockId: "kb2" },
  { id: "q9", subjectId: "s2", content: "Phân tích thuật toán tìm kiếm nhị phân. Chứng minh độ phức tạp O(log n).", difficulty: "Rất khó", knowledgeBlockId: "kb2" },
  { id: "q10", subjectId: "s3", content: "Mô hình quan hệ là gì? Giải thích các khái niệm bảng, hàng, cột.", difficulty: "Dễ", knowledgeBlockId: "kb1" },
  { id: "q11", subjectId: "s3", content: "Trình bày các dạng chuẩn hóa cơ sở dữ liệu: 1NF, 2NF, 3NF.", difficulty: "Khó", knowledgeBlockId: "kb2" },
  { id: "q12", subjectId: "s3", content: "Viết câu lệnh SQL để JOIN hai bảng. Nêu sự khác biệt các loại JOIN.", difficulty: "Trung bình", knowledgeBlockId: "kb3" },
];