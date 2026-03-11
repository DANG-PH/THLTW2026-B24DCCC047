import React, { useState, useMemo } from "react";
import { Card, Table, Button, Modal, Form, Input, Select, Tag, Space, Typography, Row, Col, Tooltip, Popconfirm, message } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined } from "@ant-design/icons";
import { difficulties, difficultyColor, genId } from "../constants";

const { Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

export function QuestionsPage({ questions, setQuestions, subjects, knowledgeBlocks }: {
  questions: Question[]; setQuestions: React.Dispatch<React.SetStateAction<Question[]>>;
  subjects: Subject[]; knowledgeBlocks: KnowledgeBlock[];
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Question | null>(null);
  const [form] = Form.useForm();
  const [filterSubject, setFilterSubject] = useState<string | undefined>();
  const [filterDifficulty, setFilterDifficulty] = useState<string | undefined>();
  const [filterBlock, setFilterBlock] = useState<string | undefined>();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => questions.filter(q => {
    if (filterSubject && q.subjectId !== filterSubject) return false;
    if (filterDifficulty && q.difficulty !== filterDifficulty) return false;
    if (filterBlock && q.knowledgeBlockId !== filterBlock) return false;
    if (search && !q.content.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }), [questions, filterSubject, filterDifficulty, filterBlock, search]);

  const openModal = (record?: Question) => {
    setEditing(record || null);
    form.setFieldsValue(record || { subjectId: undefined, content: "", difficulty: "Dễ", knowledgeBlockId: undefined });
    setOpen(true);
  };

  const handleSave = () => {
    form.validateFields().then(values => {
      if (editing) {
        setQuestions(prev => prev.map(q => q.id === editing.id ? { ...q, ...values } : q));
        message.success("Cập nhật thành công");
      } else {
        setQuestions(prev => [...prev, { id: genId(), ...values }]);
        message.success("Thêm câu hỏi thành công");
      }
      setOpen(false);
    });
  };

  return (
    <Card
      title={`Ngân hàng câu hỏi (${filtered.length}/${questions.length})`}
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>Thêm câu hỏi</Button>}
    >
      <Row gutter={[8, 8]} style={{ marginBottom: 16 }}>
        <Col span={7}><Input placeholder="Tìm kiếm nội dung câu hỏi..." prefix={<SearchOutlined />} value={search} onChange={e => setSearch(e.target.value)} allowClear /></Col>
        <Col span={6}>
          <Select placeholder="Lọc theo môn học" style={{ width: "100%" }} allowClear value={filterSubject} onChange={setFilterSubject}>
            {subjects.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}
          </Select>
        </Col>
        <Col span={5}>
          <Select placeholder="Mức độ khó" style={{ width: "100%" }} allowClear value={filterDifficulty} onChange={setFilterDifficulty}>
            {difficulties.map(d => <Option key={d} value={d}><Tag color={difficultyColor[d]}>{d}</Tag></Option>)}
          </Select>
        </Col>
        <Col span={5}>
          <Select placeholder="Khối kiến thức" style={{ width: "100%" }} allowClear value={filterBlock} onChange={setFilterBlock}>
            {knowledgeBlocks.map(b => <Option key={b.id} value={b.id}>{b.name}</Option>)}
          </Select>
        </Col>
        <Col span={1}><Tooltip title="Xóa bộ lọc"><Button icon={<ReloadOutlined />} onClick={() => { setFilterSubject(undefined); setFilterDifficulty(undefined); setFilterBlock(undefined); setSearch(""); }} /></Tooltip></Col>
      </Row>
      <Table
        dataSource={filtered}
        rowKey="id"
        size="small"
        columns={[
          { title: "Mã CH", dataIndex: "id", key: "id", width: 90, render: v => <Text code style={{ fontSize: 11 }}>{v.slice(-6)}</Text> },
          { title: "Môn học", dataIndex: "subjectId", key: "subjectId", width: 180, render: v => <Text>{subjects.find(s => s.id === v)?.name || v}</Text> },
          { title: "Nội dung câu hỏi", dataIndex: "content", key: "content", render: v => <Paragraph ellipsis={{ rows: 2, tooltip: v }} style={{ margin: 0 }}>{v}</Paragraph> },
          { title: "Mức độ", dataIndex: "difficulty", key: "difficulty", width: 110, render: v => <Tag color={difficultyColor[v as DifficultyLevel]}>{v}</Tag> },
          { title: "Khối KT", dataIndex: "knowledgeBlockId", key: "knowledgeBlockId", width: 110, render: v => <Tag color="geekblue">{knowledgeBlocks.find(b => b.id === v)?.name || v}</Tag> },
          {
            title: "Thao tác", key: "action", width: 100,
            render: (_, record) => (
              <Space>
                <Tooltip title="Sửa"><Button size="small" icon={<EditOutlined />} onClick={() => openModal(record)} /></Tooltip>
                <Popconfirm title="Xác nhận xóa?" onConfirm={() => { setQuestions(prev => prev.filter(q => q.id !== record.id)); message.success("Đã xóa"); }}>
                  <Tooltip title="Xóa"><Button size="small" danger icon={<DeleteOutlined />} /></Tooltip>
                </Popconfirm>
              </Space>
            )
          }
        ]}
      />
      <Modal title={editing ? "Sửa câu hỏi" : "Thêm câu hỏi"} visible={open} onOk={handleSave} onCancel={() => setOpen(false)} okText="Lưu" width={640}>
        <Form form={form} layout="vertical">
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="subjectId" label="Môn học" rules={[{ required: true, message: "Chọn môn học" }]}>
                <Select placeholder="Chọn môn học">
                  {subjects.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="difficulty" label="Mức độ khó" rules={[{ required: true }]}>
                <Select>
                  {difficulties.map(d => <Option key={d} value={d}><Tag color={difficultyColor[d]}>{d}</Tag></Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={6}>
              <Form.Item name="knowledgeBlockId" label="Khối KT" rules={[{ required: true, message: "Chọn khối" }]}>
                <Select placeholder="Chọn khối">
                  {knowledgeBlocks.map(b => <Option key={b.id} value={b.id}>{b.name}</Option>)}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="content" label="Nội dung câu hỏi" rules={[{ required: true, message: "Nhập nội dung" }]}>
            <TextArea rows={4} placeholder="Nhập nội dung câu hỏi tự luận..." />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
