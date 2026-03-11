import React, { useState } from "react";
import { Card, Table, Button, Modal, Form, Input, InputNumber, Tag, Space, Tooltip, Popconfirm, message, Badge } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { genId } from "../constants";

export function SubjectsPage({ subjects, setSubjects }: { subjects: Subject[]; setSubjects: React.Dispatch<React.SetStateAction<Subject[]>> }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [form] = Form.useForm();

  const openModal = (record?: Subject) => {
    setEditing(record || null);
    form.setFieldsValue(record || { code: "", name: "", credits: 3 });
    setOpen(true);
  };

  const handleSave = () => {
    form.validateFields().then(values => {
      if (editing) {
        setSubjects(prev => prev.map(s => s.id === editing.id ? { ...s, ...values } : s));
        message.success("Cập nhật thành công");
      } else {
        setSubjects(prev => [...prev, { id: genId(), ...values }]);
        message.success("Thêm thành công");
      }
      setOpen(false);
    });
  };

  return (
    <Card
      title="Danh sách môn học"
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>Thêm môn học</Button>}
    >
      <Table
        dataSource={subjects}
        rowKey="id"
        columns={[
          { title: "Mã môn", dataIndex: "code", key: "code", render: v => <Tag color="purple">{v}</Tag>, width: 110 },
          { title: "Tên môn học", dataIndex: "name", key: "name" },
          { title: "Số tín chỉ", dataIndex: "credits", key: "credits", width: 110, render: v => <Badge count={v} style={{ background: "#1890ff" }} showZero /> },
          {
            title: "Thao tác", key: "action", width: 120,
            render: (_, record) => (
              <Space>
                <Tooltip title="Sửa"><Button size="small" icon={<EditOutlined />} onClick={() => openModal(record)} /></Tooltip>
                <Popconfirm title="Xác nhận xóa?" onConfirm={() => { setSubjects(prev => prev.filter(s => s.id !== record.id)); message.success("Đã xóa"); }}>
                  <Tooltip title="Xóa"><Button size="small" danger icon={<DeleteOutlined />} /></Tooltip>
                </Popconfirm>
              </Space>
            )
          }
        ]}
      />
      <Modal title={editing ? "Sửa môn học" : "Thêm môn học"} visible={open} onOk={handleSave} onCancel={() => setOpen(false)} okText="Lưu">
        <Form form={form} layout="vertical">
          <Form.Item name="code" label="Mã môn" rules={[{ required: true, message: "Nhập mã môn" }]}>
            <Input placeholder="VD: CS101" />
          </Form.Item>
          <Form.Item name="name" label="Tên môn học" rules={[{ required: true, message: "Nhập tên môn" }]}>
            <Input placeholder="VD: Nhập môn lập trình" />
          </Form.Item>
          <Form.Item name="credits" label="Số tín chỉ" rules={[{ required: true }]}> 
            <InputNumber min={1} max={10} style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
