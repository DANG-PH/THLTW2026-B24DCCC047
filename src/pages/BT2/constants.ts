export const difficultyColor: Record<DifficultyLevel, string> = {
  "Dễ": "green",
  "Trung bình": "blue",
  "Khó": "orange",
  "Rất khó": "red",
};

export const difficulties: DifficultyLevel[] = ["Dễ", "Trung bình", "Khó", "Rất khó"];

let idCounter = 100;
export const genId = () => `id_${++idCounter}_${Date.now()}`;