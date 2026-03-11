import { useState } from "react";
import { Layout, Menu, Typography } from "antd";
import { BookOutlined, FileTextOutlined, DatabaseOutlined, FormOutlined, QuestionCircleOutlined, AppstoreOutlined, BarChartOutlined } from "@ant-design/icons";
import { DashboardPage } from "./components/DashboardPage";
import { KnowledgePage } from "./components/KnowledgePage";
import { SubjectsPage } from "./components/SubjectsPage";
import { QuestionsPage } from "./components/QuestionsPage";
import { StructuresPage } from "./components/StructuresPage";
import { ExamsPage } from "./components/ExamsPage";
import { initialKnowledgeBlocks, initialSubjects, initialQuestions } from "./mock.data";

const { Header, Content } = Layout;
const { Text } = Typography;

const BT2 = () => {
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [knowledgeBlocks, setKnowledgeBlocks] = useState<KnowledgeBlock[]>(initialKnowledgeBlocks);
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [examStructures, setExamStructures] = useState<ExamStructure[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);

  const menuItems = [
    { key: "dashboard", icon: <BarChartOutlined />, label: "Tổng quan" },
    { key: "knowledge", icon: <AppstoreOutlined />, label: "Khối kiến thức" },
    { key: "subjects", icon: <BookOutlined />, label: "Môn học" },
    { key: "questions", icon: <QuestionCircleOutlined />, label: "Ngân hàng câu hỏi" },
    { key: "structures", icon: <FormOutlined />, label: "Cấu trúc đề thi" },
    { key: "exams", icon: <FileTextOutlined />, label: "Đề thi" },
  ];

  const renderContent = () => {
    switch (activeMenu) {
      case "dashboard": return <DashboardPage questions={questions} subjects={subjects} exams={exams} knowledgeBlocks={knowledgeBlocks} />;
      case "knowledge": return <KnowledgePage blocks={knowledgeBlocks} setBlocks={setKnowledgeBlocks} />;
      case "subjects": return <SubjectsPage subjects={subjects} setSubjects={setSubjects} />;
      case "questions": return <QuestionsPage questions={questions} setQuestions={setQuestions} subjects={subjects} knowledgeBlocks={knowledgeBlocks} />;
      case "structures": return <StructuresPage structures={examStructures} setStructures={setExamStructures} subjects={subjects} knowledgeBlocks={knowledgeBlocks} />;
      case "exams": return <ExamsPage exams={exams} setExams={setExams} questions={questions} subjects={subjects} knowledgeBlocks={knowledgeBlocks} structures={examStructures} />;
      default: return null;
    }
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header style={{ background: "#001529", padding: "0 24px", display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 16, whiteSpace: "nowrap" }}>
          <DatabaseOutlined style={{ color: "#1890ff", fontSize: 20 }} />
          <Text strong style={{ color: "#fff", fontSize: 14 }}>Bài tập 2</Text>
        </div>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[activeMenu]}
          items={menuItems}
          onClick={({ key }) => setActiveMenu(key)}
          style={{ flex: 1, minWidth: 0, background: "transparent", borderBottom: "none" }}
        />
      </Header>
      <Content style={{ margin: 24, minHeight: 280 }}>
        {renderContent()}
      </Content>
    </Layout>
  );
};

export default BT2;
