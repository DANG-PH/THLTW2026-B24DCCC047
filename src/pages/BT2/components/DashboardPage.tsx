import { Tag,Card,Row,Col,Statistic,Typography} from "antd";
import {BookOutlined,FileTextOutlined,QuestionCircleOutlined,AppstoreOutlined} from "@ant-design/icons";
import { difficulties, difficultyColor } from "../constants";
const { Text } = Typography;

export function DashboardPage({ questions, subjects, exams, knowledgeBlocks }: { questions: Question[]; subjects: Subject[]; exams: Exam[]; knowledgeBlocks: KnowledgeBlock[] }) {
  const byDifficulty = difficulties.map(d => ({ difficulty: d, count: questions.filter(q => q.difficulty === d).length }));
  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col span={6}><Card><Statistic title="Khối kiến thức" value={knowledgeBlocks.length} prefix={<AppstoreOutlined />} /></Card></Col>
        <Col span={6}><Card><Statistic title="Môn học" value={subjects.length} prefix={<BookOutlined />} /></Card></Col>
        <Col span={6}><Card><Statistic title="Câu hỏi" value={questions.length} prefix={<QuestionCircleOutlined />} /></Card></Col>
        <Col span={6}><Card><Statistic title="Đề thi" value={exams.length} prefix={<FileTextOutlined />} /></Card></Col>
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={12}>
          <Card title="Câu hỏi theo mức độ khó">
            {byDifficulty.map(item => (
              <div key={item.difficulty} style={{ marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
                <Tag color={difficultyColor[item.difficulty as DifficultyLevel]} style={{ width: 90, textAlign: "center" }}>{item.difficulty}</Tag>
                <div style={{ flex: 1, background: "#f0f2f5", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ height: 20, width: `${questions.length ? (item.count / questions.length) * 100 : 0}%`, background: (({ green: "#52c41a", blue: "#1890ff", orange: "#fa8c16", red: "#f5222d" } as Record<string, string>)[difficultyColor[item.difficulty as DifficultyLevel]] ?? "#aaa"), transition: "width .3s" }} />
                </div>
                <Text style={{ width: 30, textAlign: "right" }}>{item.count}</Text>
              </div>
            ))}
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Câu hỏi theo môn học">
            {subjects.map(s => {
              const cnt = questions.filter(q => q.subjectId === s.id).length;
              return (
                <div key={s.id} style={{ marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
                  <Text style={{ width: 180 }} ellipsis={{ tooltip: s.name }}>{s.name}</Text>
                  <div style={{ flex: 1, background: "#f0f2f5", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ height: 20, width: `${questions.length ? (cnt / questions.length) * 100 : 0}%`, background: "#1890ff" }} />
                  </div>
                  <Text style={{ width: 30, textAlign: "right" }}>{cnt}</Text>
                </div>
              );
            })}
          </Card>
        </Col>
      </Row>
    </div>
  );
}