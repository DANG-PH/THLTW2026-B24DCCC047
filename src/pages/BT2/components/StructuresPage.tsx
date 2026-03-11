import React, { useState } from "react";
import { Card, Table, Button, Modal, Form, Input, Select, InputNumber, Tag, Space, Divider, Alert, Empty, Tooltip, Popconfirm, Row, Col, Typography, Badge, message } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from "@ant-design/icons";
import { difficulties, difficultyColor, genId } from "../constants";

const { Text } = Typography;
const { Option } = Select;

export function StructuresPage({ structures, setStructures, subjects, knowledgeBlocks }: {
  structures: ExamStructure[]; setStructures: React.Dispatch<React.SetStateAction<ExamStructure[]>>;
  subjects: Subject[]; knowledgeBlocks: KnowledgeBlock[];
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ExamStructure | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewItem, setViewItem] = useState<ExamStructure | null>(null);
  const [form] = Form.useForm();
  const [rows, setRows] = useState<ExamStructureRow[]>([]);

  const openModal = (record?: ExamStructure) => {
    setEditing(record || null);
    setRows(record ? [...record.rows] : []);
    form.setFieldsValue(record ? { name: record.name, subjectId: record.subjectId } : { name: "", subjectId: undefined });
    setOpen(true);
  };

  const addRow = () => setRows(prev => [...prev, { difficulty: "Dễ", knowledgeBlockId: knowledgeBlocks[0]?.id || "", count: 1 }]);
  const removeRow = (i: number) => setRows(prev => prev.filter((_, idx) => idx !== i));
  const updateRow = (i: number, field: keyof ExamStructureRow, value: string | number) => {
    setRows(prev => prev.map((r, idx) => idx === i ? { ...r, [field]: value } : r));
  };

  const handleSave = () => {
    form.validateFields().then(values => {
      if (rows.length === 0) { message.error("Thêm ít nhất một hàng cấu trúc"); return; }
      if (editing) {
        setStructures(prev => prev.map(s => s.id === editing.id ? { ...s, ...values, rows } : s));
        message.success("Cập nhật cấu trúc thành công");
      } else {
        setStructures(prev => [...prev, { id: genId(), ...values, rows }]);
        message.success("Lưu cấu trúc thành công");
      }
      setOpen(false);
    });
  };

  return (
    <Card
      title="Cấu trúc đề thi"
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>Tạo cấu trúc</Button>}
    >
      {structures.length === 0 ? <Empty description="Chưa có cấu trúc đề thi nào" /> : (
        <Table
          dataSource={structures}
          rowKey="id"
          columns={[
            { title: "Tên cấu trúc", dataIndex: "name", key: "name" },
            { title: "Môn học", dataIndex: "subjectId", key: "subjectId", render: v => subjects.find(s => s.id === v)?.name || v },
            { title: "Số hàng cấu trúc", dataIndex: "rows", key: "rows", render: v => <Badge count={v.length} style={{ background: "#52c41a" }} showZero /> },
            { title: "Tổng câu hỏi", key: "total", render: (_, r) => r.rows.reduce((a, row) => a + row.count, 0) },
            {
              title: "Thao tác", key: "action", width: 140,
              render: (_, record) => (
                <Space>
                  <Tooltip title="Xem"><Button size="small" icon={<EyeOutlined />} onClick={() => { setViewItem(record); setViewOpen(true); }} /></Tooltip>
                  <Tooltip title="Sửa"><Button size="small" icon={<EditOutlined />} onClick={() => openModal(record)} /></Tooltip>
                  <Popconfirm title="Xác nhận xóa?" onConfirm={() => { setStructures(prev => prev.filter(s => s.id !== record.id)); message.success("Đã xóa"); }}>
                    <Tooltip title="Xóa"><Button size="small" danger icon={<DeleteOutlined />} /></Tooltip>
                  </Popconfirm>
                </Space>
              )
            }
          ]}
        />
      )}
      <Modal title={editing ? "Sửa cấu trúc đề thi" : "Tạo cấu trúc đề thi"} visible={open} onOk={handleSave} onCancel={() => setOpen(false)} okText="Lưu cấu trúc" width={700}>
        <Form form={form} layout="vertical">
          <Row gutter={12}>
            <Col span={14}>
              <Form.Item name="name" label="Tên cấu trúc" rules={[{ required: true, message: "Nhập tên cấu trúc" }]}> 
                <Input placeholder="VD: Đề thi giữa kỳ - CS101" />
              </Form.Item>
            </Col>
            <Col span={10}>
              <Form.Item name="subjectId" label="Môn học" rules={[{ required: true, message: "Chọn môn" }]}> 
                <Select placeholder="Chọn môn học">
                  {subjects.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}
                </Select>
              </Form.Item>
            </Col>
          </Row>
        </Form>
        <Divider orientation="left">Chi tiết cấu trúc</Divider>
        {rows.map((row, i) => (
          <Row key={i} gutter={8} style={{ marginBottom: 8, alignItems: "center" }}>
            <Col span={7}>
              <Select value={row.difficulty} onChange={v => updateRow(i, "difficulty", v)} style={{ width: "100%" }}>
                {difficulties.map(d => <Option key={d} value={d}><Tag color={difficultyColor[d]}>{d}</Tag></Option>)}
              </Select>
            </Col>
            <Col span={9}>
              <Select value={row.knowledgeBlockId} onChange={v => updateRow(i, "knowledgeBlockId", v)} style={{ width: "100%" }}>
                {knowledgeBlocks.map(b => <Option key={b.id} value={b.id}>{b.name}</Option>)}
              </Select>
            </Col>
            <Col span={5}>
              <InputNumber min={1} value={row.count} onChange={v => updateRow(i, "count", v || 1)} addonBefore="Số câu" style={{ width: "100%" }} />
            </Col>
            <Col span={3}><Button danger size="small" icon={<DeleteOutlined />} onClick={() => removeRow(i)} /></Col>
          </Row>
        ))}
        <Button type="dashed" icon={<PlusOutlined />} onClick={addRow} block>Thêm hàng cấu trúc</Button>
        {rows.length > 0 && (
          <Alert
            style={{ marginTop: 12 }}
            type="info"
            message={`Tổng số câu hỏi cần: ${rows.reduce((a, r) => a + r.count, 0)}`}
            showIcon
          />
        )}
      </Modal>
      <Modal title={`Cấu trúc: ${viewItem?.name}`} visible={viewOpen} onCancel={() => setViewOpen(false)} footer={null}>
        {viewItem && (
          <>
            <Text>Môn học: <strong>{subjects.find(s => s.id === viewItem.subjectId)?.name}</strong></Text>
            <Table
              style={{ marginTop: 12 }}
              size="small"
              dataSource={viewItem.rows}
              rowKey={(_, i) => String(i)}
              pagination={false}
              columns={[
                { title: "Mức độ khó", dataIndex: "difficulty", render: v => <Tag color={difficultyColor[v as DifficultyLevel]}>{v}</Tag> },
                { title: "Khối kiến thức", dataIndex: "knowledgeBlockId", render: v => knowledgeBlocks.find(b => b.id === v)?.name || v },
                { title: "Số câu", dataIndex: "count" },
              ]}
            />
            <Text strong style={{ marginTop: 8, display: "block" }}>Tổng: {viewItem.rows.reduce((a, r) => a + r.count, 0)} câu</Text>
          </>
        )}
      </Modal>
    </Card>
  );
}
