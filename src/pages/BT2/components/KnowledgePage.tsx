import React, { useState } from "react";
import { Card, Table, Button, Modal, Form, Input, Tag, Space, Tooltip, Popconfirm, message } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { genId } from "../constants";

export function KnowledgePage({ blocks, setBlocks }: { blocks: KnowledgeBlock[]; setBlocks: React.Dispatch<React.SetStateAction<KnowledgeBlock[]>> }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<KnowledgeBlock | null>(null);
  const [form] = Form.useForm();

  const openModal = (record?: KnowledgeBlock) => {
    setEditing(record || null);
    form.setFieldsValue(record || { name: "", description: "" });
    setOpen(true);
  };

  const handleSave = () => {
    form.validateFields().then(values => {
      if (editing) {
        setBlocks(prev => prev.map(b => b.id === editing.id ? { ...b, ...values } : b));
        message.success("Cập nhật thành công");
      } else {
        setBlocks(prev => [...prev, { id: genId(), ...values }]);
        message.success("Thêm thành công");
      }
      setOpen(false);
    });
  };

  const handleDelete = (id: string) => {
    setBlocks(prev => prev.filter(b => b.id !== id));
    message.success("Đã xóa");
  };

  return (
    <Card
      title="Danh sách khối kiến thức"
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>Thêm khối</Button>}
    >
      <Table
        dataSource={blocks}
        rowKey="id"
        columns={[
          { title: "Tên khối kiến thức", dataIndex: "name", key: "name", render: v => <Tag color="blue">{v}</Tag> },
          { title: "Mô tả", dataIndex: "description", key: "description" },
          {
            title: "Thao tác", key: "action", width: 120,
            render: (_, record) => (
              <Space>
                <Tooltip title="Sửa"><Button size="small" icon={<EditOutlined />} onClick={() => openModal(record)} /></Tooltip>
                <Popconfirm title="Xác nhận xóa?" onConfirm={() => handleDelete(record.id)}>
                  <Tooltip title="Xóa"><Button size="small" danger icon={<DeleteOutlined />} /></Tooltip>
                </Popconfirm>
              </Space>
            )
          }
        ]}
      />
      <Modal title={editing ? "Sửa khối kiến thức" : "Thêm khối kiến thức"} visible={open} onOk={handleSave} onCancel={() => setOpen(false)} okText="Lưu">
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Tên khối kiến thức" rules={[{ required: true, message: "Nhập tên khối" }]}>
            <Input placeholder="VD: Tổng quan, Chuyên sâu..." />
          </Form.Item>
          <Form.Item name="description" label="Mô tả">
            <Input placeholder="Mô tả ngắn về khối kiến thức" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
