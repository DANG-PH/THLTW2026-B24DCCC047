type DifficultyLevel = "Dễ" | "Trung bình" | "Khó" | "Rất khó";

interface KnowledgeBlock {
  id: string;
  name: string;
  description?: string;
}

interface Subject {
  id: string;
  code: string;
  name: string;
  credits: number;
}

interface Question {
  id: string;
  subjectId: string;
  content: string;
  difficulty: DifficultyLevel;
  knowledgeBlockId: string;
}

interface ExamStructureRow {
  difficulty: DifficultyLevel;
  knowledgeBlockId: string;
  count: number;
}

interface ExamStructure {
  id: string;
  name: string;
  subjectId: string;
  rows: ExamStructureRow[];
}

interface Exam {
  id: string;
  name: string;
  subjectId: string;
  structureId?: string;
  questionIds: string[];
  createdAt: string;
}