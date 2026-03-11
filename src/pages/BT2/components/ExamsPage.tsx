import React, { useState } from "react";
import { Card,Tooltip, InputNumber ,Table, Button, Modal, Steps, Form, Select, Checkbox, Typography, Row, Col, Input, Space, List, Alert, message, Empty, Badge, Popconfirm, Divider, Tag } from "antd";
import { PlusOutlined, ReloadOutlined, SaveOutlined, FileTextOutlined, DeleteOutlined, EyeOutlined } from "@ant-design/icons";
import { difficulties, difficultyColor, genId } from "../constants";

const { Text } = Typography;
const { Step } = Steps;
const { Option } = Select;

export function ExamsPage({ exams, setExams, questions, subjects, knowledgeBlocks, structures }: {
  exams: Exam[]; setExams: React.Dispatch<React.SetStateAction<Exam[]>>;
  questions: Question[]; subjects: Subject[]; knowledgeBlocks: KnowledgeBlock[];
  structures: ExamStructure[];
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const [viewExam, setViewExam] = useState<Exam | null>(null);
  const [step, setStep] = useState(0);
  const [form] = Form.useForm();
  const [selectedStructureId, setSelectedStructureId] = useState<string | undefined>();
  const [manualRows, setManualRows] = useState<ExamStructureRow[]>([]);
  const [useStructure, setUseStructure] = useState(true);
  const [generatedExam, setGeneratedExam] = useState<{ questionIds: string[]; errors: string[] } | null>(null);
  const [editExamQs, setEditExamQs] = useState<string[]>([]);

  const resetCreate = () => {
    setStep(0);
    setSelectedStructureId(undefined);
    setManualRows([]);
    setUseStructure(true);
    setGeneratedExam(null);
    setEditExamQs([]);
    form.resetFields();
  };

  const openCreate = () => { resetCreate(); setCreateOpen(true); };

  const generateExam = () => {
    const values = form.getFieldsValue();
    if (!values.subjectId) { message.error("Chọn môn học"); return; }

    const rows: ExamStructureRow[] = useStructure && selectedStructureId
      ? structures.find(s => s.id === selectedStructureId)?.rows || []
      : manualRows;

    if (rows.length === 0) { message.error("Cấu trúc đề thi trống"); return; }

    const errors: string[] = [];
    const selectedIds: string[] = [];

    for (const row of rows) {
      const pool = questions.filter(q =>
        q.subjectId === values.subjectId &&
        q.difficulty === row.difficulty &&
        q.knowledgeBlockId === row.knowledgeBlockId &&
        !selectedIds.includes(q.id)
      );

      if (pool.length < row.count) {
        errors.push(`Không đủ câu hỏi "${row.difficulty}" - "${knowledgeBlocks.find(b => b.id === row.knowledgeBlockId)?.name}": cần ${row.count}, có ${pool.length}`);
        continue;
      }

      const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, row.count);
      selectedIds.push(...shuffled.map(q => q.id));
    }

    setGeneratedExam({ questionIds: selectedIds, errors });
    setEditExamQs(selectedIds);
    setStep(2);
  };

  const saveExam = () => {
    form.validateFields(["examName"]).then(values => {
      if (editExamQs.length === 0) { message.error("Đề thi không có câu hỏi nào"); return; }

      const subjectId = form.getFieldValue("subjectId");
      const newExam: Exam = {
        id: genId(),
        name: values.examName,
        subjectId,
        structureId: useStructure ? selectedStructureId : undefined,
        questionIds: editExamQs,
        createdAt: new Date().toLocaleString("vi-VN"),
      };

      setExams(prev => [...prev, newExam]);
      message.success("Lưu đề thi thành công!");
      setCreateOpen(false);
    });
  };

  return (
    <div>
      <Card
        title={`Danh sách đề thi (${exams.length})`}
        extra={<Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>Tạo đề thi</Button>}
      >
        {exams.length === 0 ? <Empty description="Chưa có đề thi nào" /> : (
          <Table
            dataSource={exams}
            rowKey="id"
            columns={[
              { title: "Tên đề thi", dataIndex: "name", key: "name" },
              { title: "Môn học", dataIndex: "subjectId", key: "subjectId", render: v => subjects.find(s => s.id === v)?.name || v },
              { title: "Số câu hỏi", dataIndex: "questionIds", key: "questionIds", render: v => <Badge count={v.length} style={{ background: "#1890ff" }} showZero /> },
              { title: "Ngày tạo", dataIndex: "createdAt", key: "createdAt" },
              {
                title: "Thao tác", key: "action", width: 120,
                render: (_, record) => (
                  <Space>
                    <Tooltip title="Xem đề thi"><Button size="small" icon={<EyeOutlined />} onClick={() => setViewExam(record)} /></Tooltip>
                    <Popconfirm title="Xác nhận xóa?" onConfirm={() => { setExams(prev => prev.filter(e => e.id !== record.id)); message.success("Đã xóa"); }}>
                      <Tooltip title="Xóa"><Button size="small" danger icon={<DeleteOutlined />} /></Tooltip>
                    </Popconfirm>
                  </Space>
                )
              }
            ]}
          />
        )}
      </Card>

      <Modal title="Tạo đề thi mới" visible={createOpen} onCancel={() => setCreateOpen(false)} footer={null} width={800}>
        <Steps current={step} style={{ marginBottom: 24 }}>
          <Step title="Chọn môn & cấu trúc" />
          <Step title="Xem trước đề thi" />
          <Step title="Lưu đề thi" />
        </Steps>

        {step === 0 && (
          <div>
            <Form form={form} layout="vertical">
              <Form.Item name="subjectId" label="Môn học" rules={[{ required: true, message: "Chọn môn học" }]}>
                <Select placeholder="Chọn môn học" style={{ width: "100%" }}>
                  {subjects.map(s => <Option key={s.id} value={s.id}>{s.code} - {s.name}</Option>)}
                </Select>
              </Form.Item>
            </Form>
            <Checkbox checked={useStructure} onChange={e => setUseStructure(e.target.checked)}>Dùng cấu trúc đã lưu</Checkbox>

            {useStructure ? (
              <div style={{ marginTop: 12 }}>
                <Select
                  placeholder="Chọn cấu trúc đề thi"
                  style={{ width: "100%" }}
                  value={selectedStructureId}
                  onChange={setSelectedStructureId}
                >
                  {structures.map(s => <Option key={s.id} value={s.id}>{s.name} ({subjects.find(sub => sub.id === s.subjectId)?.name})</Option>)}
                </Select>

                {selectedStructureId && (() => {
                  const struct = structures.find(s => s.id === selectedStructureId);
                  return struct ? (
                    <Table
                      style={{ marginTop: 8 }}
                      size="small"
                      dataSource={struct.rows}
                      rowKey={(_, i) => String(i)}
                      pagination={false}
                      columns={[
                        { title: "Mức độ", dataIndex: "difficulty", render: (v: DifficultyLevel) => <Tag color={difficultyColor[v]}>{v}</Tag> },
                        { title: "Khối KT", dataIndex: "knowledgeBlockId", render: v => knowledgeBlocks.find(b => b.id === v)?.name },
                        { title: "Số câu", dataIndex: "count" },
                      ]}
                    />
                  ) : null;
                })()}
              </div>
            ) : (
              <div style={{ marginTop: 12 }}>
                <Text type="secondary">Cấu trúc tùy chỉnh:</Text>
                {manualRows.map((row, i) => (
                  <Row key={i} gutter={8} style={{ marginTop: 8, alignItems: "center" }}>
                    <Col span={7}>
                      <Select value={row.difficulty} onChange={v => setManualRows(prev => prev.map((r, idx) => idx === i ? { ...r, difficulty: v } : r))} style={{ width: "100%" }}>
                        {difficulties.map(d => <Option key={d} value={d}><Tag color={difficultyColor[d]}>{d}</Tag></Option>)}
                      </Select>
                    </Col>
                    <Col span={9}>
                      <Select value={row.knowledgeBlockId} onChange={v => setManualRows(prev => prev.map((r, idx) => idx === i ? { ...r, knowledgeBlockId: v } : r))} style={{ width: "100%" }}>
                        {knowledgeBlocks.map(b => <Option key={b.id} value={b.id}>{b.name}</Option>)}
                      </Select>
                    </Col>
                    <Col span={5}>
                      <InputNumber min={1} value={row.count} onChange={v => setManualRows(prev => prev.map((r, idx) => idx === i ? { ...r, count: v || 1 } : r))} addonBefore="SL" style={{ width: "100%" }} />
                    </Col>
                    <Col span={3}>
                      <Button size="small" danger icon={<DeleteOutlined />} onClick={() => setManualRows(prev => prev.filter((_, idx) => idx !== i))} />
                    </Col>
                  </Row>
                ))}
                <Button type="dashed" icon={<PlusOutlined />} onClick={() => setManualRows(prev => [...prev, { difficulty: "Dễ", knowledgeBlockId: knowledgeBlocks[0]?.id || "", count: 1 }])} style={{ marginTop: 8 }} block>
                  Thêm hàng
                </Button>
              </div>
            )}

            <div style={{ marginTop: 16, textAlign: "right" }}>
              <Button type="primary" icon={<ReloadOutlined />} onClick={() => { setStep(1); generateExam(); }}>
                Tạo đề thi tự động
              </Button>
            </div>
          </div>
        )}

        {step === 2 && generatedExam && (
          <div>
            {generatedExam.errors.length > 0 && (
              <Alert
                type="warning"
                showIcon
                message="Một số cấu trúc không đủ câu hỏi"
                description={<ul style={{ margin: 0, paddingLeft: 16 }}>{generatedExam.errors.map((e, i) => <li key={i}>{e}</li>)}</ul>}
                style={{ marginBottom: 12 }}
              />
            )}

            {editExamQs.length > 0 ? (
              <List
                size="small"
                header={<Text strong>Danh sách câu hỏi ({editExamQs.length} câu)</Text>}
                bordered
                dataSource={editExamQs}
                renderItem={(qId, idx) => {
                  const q = questions.find(x => x.id === qId);
                  if (!q) return null;
                  return (
                    <List.Item
                      actions={[
                        <Popconfirm key="del" title="Xóa câu này khỏi đề?" onConfirm={() => setEditExamQs(prev => prev.filter(id => id !== qId))}>
                          <Button size="small" danger icon={<DeleteOutlined />} />
                        </Popconfirm>
                      ]}
                    >
                      <Space direction="vertical" style={{ width: "100%" }}>
                        <Space>
                          <Text strong>Câu {idx + 1}.</Text>
                          <Tag color={difficultyColor[q.difficulty]}>{q.difficulty}</Tag>
                          <Tag color="geekblue">{knowledgeBlocks.find(b => b.id === q.knowledgeBlockId)?.name}</Tag>
                        </Space>
                        <Text>{q.content}</Text>
                      </Space>
                    </List.Item>
                  );
                }}
              />
            ) : <Empty description="Không có câu hỏi nào được tạo" />}

            <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
              <Form.Item name="examName" label="Đặt tên đề thi" rules={[{ required: true, message: "Nhập tên đề thi" }]}>
                <Input placeholder="VD: Đề thi giữa kỳ CS101 - HK1 2024" />
              </Form.Item>
            </Form>

            <div style={{ textAlign: "right" }}>
              <Space>
                <Button onClick={() => { setStep(0); setGeneratedExam(null); }}>Quay lại</Button>
                <Button type="primary" icon={<SaveOutlined />} onClick={saveExam}>Lưu đề thi</Button>
              </Space>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        title={<Space><FileTextOutlined />{viewExam?.name}</Space>}
        visible={!!viewExam}
        onCancel={() => setViewExam(null)}
        footer={[<Button key="close" onClick={() => setViewExam(null)}>Đóng</Button>]}
        width={700}
      >
        {viewExam && (
          <>
            <Space style={{ marginBottom: 12 }}>
              <Text>Môn học: <strong>{subjects.find(s => s.id === viewExam.subjectId)?.name}</strong></Text>
              <Divider type="vertical" />
              <Text>Ngày tạo: <strong>{viewExam.createdAt}</strong></Text>
              <Divider type="vertical" />
              <Text>Số câu: <strong>{viewExam.questionIds.length}</strong></Text>
            </Space>
            <List
              size="small"
              bordered
              dataSource={viewExam.questionIds}
              renderItem={(qId, idx) => {
                const q = questions.find(x => x.id === qId);
                if (!q) return <List.Item><Text type="secondary">Câu hỏi không tồn tại</Text></List.Item>;
                return (
                  <List.Item>
                    <Space direction="vertical" style={{ width: "100%" }}>
                      <Space>
                        <Text strong>Câu {idx + 1}.</Text>
                        <Tag color={difficultyColor[q.difficulty]}>{q.difficulty}</Tag>
                        <Tag color="geekblue">{knowledgeBlocks.find(b => b.id === q.knowledgeBlockId)?.name}</Tag>
                      </Space>
                      <Text>{q.content}</Text>
                    </Space>
                  </List.Item>
                );
              }}
            />
          </>
        )}
      </Modal>
    </div>
  );
}
