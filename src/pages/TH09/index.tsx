import React, { useState, useEffect, useCallback } from 'react';
import {
  Layout,
  Menu,
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Tag,
  Space,
  Typography,
  Badge,
  Popconfirm,
  message,
  Empty,
  Tooltip,
} from 'antd';
import {
  DashboardOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  FireOutlined,
} from '@ant-design/icons';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import moment, { Moment } from 'moment';

const { Header, Content } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

// ─── Types ────────────────────────────────────────────────────────────────────

type Priority = 'high' | 'medium' | 'low';
type Status = 'todo' | 'inprogress' | 'done';
type Page = 'dashboard' | 'kanban' | 'list';

interface Task {
  id: string;
  name: string;
  description: string;
  deadline: string; // ISO string
  priority: Priority;
  tags: string[];
  status: Status;
  createdAt: string;
}

interface FormValues {
  name: string;
  description?: string;
  deadline?: Moment;
  priority: Priority;
  tags?: string[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'kanban_tasks_v1';

const PRIORITY_CONFIG: Record<Priority, { color: string; label: string }> = {
  high: { color: 'red', label: 'Cao' },
  medium: { color: 'orange', label: 'Trung bình' },
  low: { color: 'green', label: 'Thấp' },
};

const STATUS_CONFIG: Record<Status, { color: string; label: string }> = {
  todo: { color: 'default', label: 'Cần làm' },
  inprogress: { color: 'processing', label: 'Đang làm' },
  done: { color: 'success', label: 'Hoàn thành' },
};

const COLUMNS: { key: Status; label: string; color: string }[] = [
  { key: 'todo', label: '📋 Cần làm', color: '#f0f0f0' },
  { key: 'inprogress', label: '⚡ Đang làm', color: '#e6f7ff' },
  { key: 'done', label: '✅ Hoàn thành', color: '#f6ffed' },
];

const SAMPLE_TASKS: Task[] = [
  {
    id: '1',
    name: 'Thiết kế giao diện trang chủ',
    description: 'Tạo mockup và prototype cho trang chủ mới',
    deadline: moment().add(3, 'days').toISOString(),
    priority: 'high',
    tags: ['design', 'ui'],
    status: 'todo',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Tích hợp API thanh toán',
    description: 'Kết nối với cổng thanh toán VNPay',
    deadline: moment().add(7, 'days').toISOString(),
    priority: 'high',
    tags: ['backend', 'payment'],
    status: 'inprogress',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Viết tài liệu API',
    description: 'Swagger documentation cho toàn bộ endpoints',
    deadline: moment().subtract(1, 'days').toISOString(),
    priority: 'medium',
    tags: ['docs'],
    status: 'todo',
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    name: 'Fix bug đăng nhập SSO',
    description: 'Xử lý lỗi callback từ Google OAuth',
    deadline: moment().add(1, 'days').toISOString(),
    priority: 'high',
    tags: ['bug', 'auth'],
    status: 'inprogress',
    createdAt: new Date().toISOString(),
  },
  {
    id: '5',
    name: 'Triển khai lên môi trường staging',
    description: 'Deploy phiên bản v2.1.0',
    deadline: moment().add(14, 'days').toISOString(),
    priority: 'low',
    tags: ['devops'],
    status: 'done',
    createdAt: new Date().toISOString(),
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const generateId = () => `task_${Date.now()}_${Math.random().toString(36).slice(2)}`;

const isOverdue = (task: Task) =>
  task.status !== 'done' && moment(task.deadline).isBefore(moment(), 'day');

const loadTasks = (): Task[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Task[];
  } catch {}
  return SAMPLE_TASKS;
};

const saveTasks = (tasks: Task[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
};

// ─── TaskFormModal ────────────────────────────────────────────────────────────

interface TaskFormModalProps {
  visible: boolean;
  editingTask?: Task;
  onCancel: () => void;
  onSave: (values: FormValues, id?: string) => void;
}

const TaskFormModal: React.FC<TaskFormModalProps> = ({ visible, editingTask, onCancel, onSave }) => {
  const [form] = Form.useForm<FormValues>();

  useEffect(() => {
    if (visible) {
      if (editingTask) {
        form.setFieldsValue({
          name: editingTask.name,
          description: editingTask.description,
          deadline: editingTask.deadline ? moment(editingTask.deadline) : undefined,
          priority: editingTask.priority,
          tags: editingTask.tags,
        });
      } else {
        form.resetFields();
        form.setFieldsValue({ priority: 'medium' });
      }
    }
  }, [visible, editingTask, form]);

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      onSave(values, editingTask?.id);
    } catch {}
  };

  return (
    <Modal
      title={editingTask ? '✏️ Chỉnh sửa task' : '➕ Thêm task mới'}
      visible={visible}
      onOk={handleOk}
      onCancel={onCancel}
      okText={editingTask ? 'Cập nhật' : 'Thêm'}
      cancelText="Hủy"
      width={560}
    >
      <Form form={form} layout="vertical" size="middle">
        <Form.Item name="name" label="Tên task" rules={[{ required: true, message: 'Vui lòng nhập tên task' }]}>
          <Input placeholder="Nhập tên task..." />
        </Form.Item>
        <Form.Item name="description" label="Mô tả">
          <TextArea rows={3} placeholder="Mô tả chi tiết..." />
        </Form.Item>
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item name="deadline" label="Deadline">
              <DatePicker style={{ width: '100%' }} placeholder="Chọn ngày" format="DD/MM/YYYY" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item name="priority" label="Mức độ ưu tiên" rules={[{ required: true }]}>
              <Select placeholder="Chọn mức độ">
                <Option value="high"><Tag color="red">Cao</Tag></Option>
                <Option value="medium"><Tag color="orange">Trung bình</Tag></Option>
                <Option value="low"><Tag color="green">Thấp</Tag></Option>
              </Select>
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="tags" label="Tags">
          <Select mode="tags" placeholder="Nhập tags (nhấn Enter để thêm)" tokenSeparators={[',']} />
        </Form.Item>
      </Form>
    </Modal>
  );
};

// ─── Dashboard Page ───────────────────────────────────────────────────────────

interface DashboardPageProps {
  tasks: Task[];
  onAddTask: () => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ tasks, onAddTask }) => {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === 'done').length;
  const overdueTasks = tasks.filter(isOverdue).length;
  const inprogressTasks = tasks.filter(t => t.status === 'inprogress').length;

  const recentTasks = [...tasks]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>📊 Tổng quan</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={onAddTask}>
          Thêm task
        </Button>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Tổng số task"
              value={totalTasks}
              prefix={<AppstoreOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Đang thực hiện"
              value={inprogressTasks}
              prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Hoàn thành"
              value={doneTasks}
              prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Quá hạn"
              value={overdueTasks}
              prefix={<ExclamationCircleOutlined style={{ color: '#ff4d4f' }} />}
              valueStyle={{ color: '#ff4d4f' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card title="📌 Task gần đây" extra={<Text type="secondary">5 task mới nhất</Text>}>
            {recentTasks.length === 0 ? (
              <Empty description="Chưa có task nào" />
            ) : (
              recentTasks.map(task => (
                <div
                  key={task.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 0',
                    borderBottom: '1px solid #f0f0f0',
                  }}
                >
                  <Space direction="vertical" size={2}>
                    <Space>
                      <Text strong>{task.name}</Text>
                      {isOverdue(task) && (
                        <Tag color="red" icon={<ExclamationCircleOutlined />}>Quá hạn</Tag>
                      )}
                    </Space>
                    <Space size={4}>
                      <Tag color={PRIORITY_CONFIG[task.priority].color}>{PRIORITY_CONFIG[task.priority].label}</Tag>
                      <Badge status={STATUS_CONFIG[task.status].color as any} text={STATUS_CONFIG[task.status].label} />
                    </Space>
                  </Space>
                  {task.deadline && (
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      📅 {moment(task.deadline).format('DD/MM/YYYY')}
                    </Text>
                  )}
                </div>
              ))
            )}
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="🔥 Task ưu tiên cao" extra={<Tag color="red" icon={<FireOutlined />}>Cao</Tag>}>
            {tasks.filter(t => t.priority === 'high' && t.status !== 'done').length === 0 ? (
              <Empty description="Không có task ưu tiên cao" />
            ) : (
              tasks
                .filter(t => t.priority === 'high' && t.status !== 'done')
                .slice(0, 5)
                .map(task => (
                  <div
                    key={task.id}
                    style={{
                      padding: '10px 0',
                      borderBottom: '1px solid #f0f0f0',
                    }}
                  >
                    <Space>
                      <Text>{task.name}</Text>
                      {isOverdue(task) && <Tag color="red">Quá hạn</Tag>}
                    </Space>
                    <br />
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {task.deadline ? `📅 ${moment(task.deadline).format('DD/MM/YYYY')}` : 'Không có deadline'}
                    </Text>
                  </div>
                ))
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

// ─── Kanban Page ──────────────────────────────────────────────────────────────

interface KanbanPageProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onDragEnd: (result: DropResult) => void;
  onAddTask: () => void;
}

const KanbanPage: React.FC<KanbanPageProps> = ({ tasks, onEdit, onDelete, onDragEnd, onAddTask }) => {
  const getColumnTasks = (status: Status) => tasks.filter(t => t.status === status);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <Title level={3} style={{ margin: 0 }}>🗂️ Kanban Board</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={onAddTask}>
          Thêm task
        </Button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <Row gutter={16}>
          {COLUMNS.map(col => {
            const colTasks = getColumnTasks(col.key);
            return (
              <Col xs={24} md={8} key={col.key}>
                <Card
                  title={
                    <Space>
                      {col.label}
                      <Tag>{colTasks.length}</Tag>
                    </Space>
                  }
                  style={{ background: col.color, minHeight: 500 }}
                  bodyStyle={{ padding: 8 }}
                >
                  <Droppable droppableId={col.key}>
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.droppableProps}
                        style={{
                          minHeight: 420,
                          background: snapshot.isDraggingOver ? '#e8f4ff' : 'transparent',
                          borderRadius: 4,
                          padding: 4,
                          transition: 'background 0.2s',
                        }}
                      >
                        {colTasks.length === 0 && !snapshot.isDraggingOver && (
                          <div
                            style={{
                              textAlign: 'center',
                              padding: '40px 0',
                              color: '#bfbfbf',
                              fontSize: 13,
                            }}
                          >
                            Kéo task vào đây
                          </div>
                        )}
                        {colTasks.map((task, index) => (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(prov, snap) => (
                              <div
                                ref={prov.innerRef}
                                {...prov.draggableProps}
                                {...prov.dragHandleProps}
                                style={{
                                  ...prov.draggableProps.style,
                                  marginBottom: 8,
                                }}
                              >
                                <Card
                                  size="small"
                                  style={{
                                    boxShadow: snap.isDragging
                                      ? '0 8px 24px rgba(0,0,0,0.15)'
                                      : '0 1px 4px rgba(0,0,0,0.08)',
                                    borderLeft: `3px solid ${
                                      task.priority === 'high' ? '#ff4d4f' :
                                      task.priority === 'medium' ? '#faad14' : '#52c41a'
                                    }`,
                                    transform: snap.isDragging ? 'rotate(2deg)' : 'none',
                                    transition: 'box-shadow 0.2s',
                                  }}
                                  actions={[
                                    <Tooltip title="Chỉnh sửa" key="edit">
                                      <EditOutlined onClick={() => onEdit(task)} />
                                    </Tooltip>,
                                    <Popconfirm
                                      key="delete"
                                      title="Xóa task này?"
                                      onConfirm={() => onDelete(task.id)}
                                      okText="Xóa"
                                      cancelText="Hủy"
                                    >
                                      <Tooltip title="Xóa">
                                        <DeleteOutlined style={{ color: '#ff4d4f' }} />
                                      </Tooltip>
                                    </Popconfirm>,
                                  ]}
                                >
                                  <Space direction="vertical" size={4} style={{ width: '100%' }}>
                                    <Space style={{ justifyContent: 'space-between', width: '100%' }}>
                                      <Text strong style={{ fontSize: 13 }}>{task.name}</Text>
                                      {isOverdue(task) && <Tag color="red" style={{ fontSize: 11 }}>Quá hạn</Tag>}
                                    </Space>
                                    {task.description && (
                                      <Text type="secondary" style={{ fontSize: 12 }}>
                                        {task.description.length > 60
                                          ? task.description.slice(0, 60) + '...'
                                          : task.description}
                                      </Text>
                                    )}
                                    <Space wrap size={2}>
                                      <Tag color={PRIORITY_CONFIG[task.priority].color} style={{ fontSize: 11 }}>
                                        {PRIORITY_CONFIG[task.priority].label}
                                      </Tag>
                                      {task.tags.slice(0, 2).map(tag => (
                                        <Tag key={tag} style={{ fontSize: 11 }}>{tag}</Tag>
                                      ))}
                                    </Space>
                                    {task.deadline && (
                                      <Text type={isOverdue(task) ? 'danger' : 'secondary'} style={{ fontSize: 11 }}>
                                        📅 {moment(task.deadline).format('DD/MM/YYYY')}
                                      </Text>
                                    )}
                                  </Space>
                                </Card>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </Card>
              </Col>
            );
          })}
        </Row>
      </DragDropContext>
    </div>
  );
};

// ─── List Page ────────────────────────────────────────────────────────────────

interface ListPageProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onAddTask: () => void;
}

const ListPage: React.FC<ListPageProps> = ({ tasks, onEdit, onDelete, onAddTask }) => {
  const [filterStatus, setFilterStatus] = useState<Status | 'all'>('all');
  const [searchText, setSearchText] = useState('');

  const filteredTasks = tasks
    .filter(t => filterStatus === 'all' || t.status === filterStatus)
    .filter(t => t.name.toLowerCase().includes(searchText.toLowerCase()));

  const columns = [
    {
      title: 'Tên task',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Task) => (
        <Space>
          <Text strong>{name}</Text>
          {isOverdue(record) && <Tag color="red" icon={<ExclamationCircleOutlined />}>Quá hạn</Tag>}
        </Space>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: Status) => (
        <Badge
          status={STATUS_CONFIG[status].color as any}
          text={STATUS_CONFIG[status].label}
        />
      ),
    },
    {
      title: 'Ưu tiên',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: Priority) => (
        <Tag color={PRIORITY_CONFIG[priority].color}>{PRIORITY_CONFIG[priority].label}</Tag>
      ),
    },
    {
      title: 'Deadline',
      dataIndex: 'deadline',
      key: 'deadline',
      sorter: (a: Task, b: Task) => {
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
      },
      render: (deadline: string, record: Task) =>
        deadline ? (
          <Text type={isOverdue(record) ? 'danger' : undefined}>
            {moment(deadline).format('DD/MM/YYYY')}
          </Text>
        ) : (
          <Text type="secondary">—</Text>
        ),
    },
    {
      title: 'Tags',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: string[]) => (
        <Space wrap>
          {tags.map(tag => <Tag key={tag}>{tag}</Tag>)}
        </Space>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_: any, record: Task) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => onEdit(record)}>
            Sửa
          </Button>
          <Popconfirm
            title="Xóa task này?"
            onConfirm={() => onDelete(record.id)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button size="small" danger icon={<DeleteOutlined />}>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Title level={3} style={{ margin: 0 }}>📋 Danh sách Task</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={onAddTask}>
          Thêm task
        </Button>
      </div>

      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input.Search
            placeholder="Tìm kiếm task..."
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            style={{ width: 240 }}
            allowClear
          />
          <Select
            value={filterStatus}
            onChange={setFilterStatus}
            style={{ width: 160 }}
          >
            <Option value="all">Tất cả trạng thái</Option>
            <Option value="todo">Cần làm</Option>
            <Option value="inprogress">Đang làm</Option>
            <Option value="done">Hoàn thành</Option>
          </Select>
          <Text type="secondary">{filteredTasks.length} task</Text>
        </Space>
      </Card>

      <Table
        dataSource={filteredTasks}
        columns={columns}
        rowKey="id"
        pagination={{ pageSize: 10, showTotal: (total) => `Tổng ${total} task` }}
        locale={{ emptyText: <Empty description="Không có task nào" /> }}
        rowClassName={(record) => isOverdue(record) ? 'ant-table-row-danger' : ''}
      />
    </div>
  );
};

// ─── Main App ─────────────────────────────────────────────────────────────────

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);

  // Persist to localStorage whenever tasks change
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const handleSaveTask = useCallback((values: FormValues, id?: string) => {
    if (id) {
      setTasks(prev =>
        prev.map(t =>
          t.id === id
            ? {
                ...t,
                name: values.name,
                description: values.description || '',
                deadline: values.deadline ? values.deadline.toISOString() : '',
                priority: values.priority,
                tags: values.tags || [],
              }
            : t
        )
      );
      message.success('Cập nhật task thành công!');
    } else {
      const newTask: Task = {
        id: generateId(),
        name: values.name,
        description: values.description || '',
        deadline: values.deadline ? values.deadline.toISOString() : '',
        priority: values.priority,
        tags: values.tags || [],
        status: 'todo',
        createdAt: new Date().toISOString(),
      };
      setTasks(prev => [newTask, ...prev]);
      message.success('Thêm task thành công!');
    }
    setModalVisible(false);
    setEditingTask(undefined);
  }, []);

  const handleDeleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    message.success('Đã xóa task!');
  }, []);

  const handleEditTask = useCallback((task: Task) => {
    setEditingTask(task);
    setModalVisible(true);
  }, []);

  const handleOpenAdd = useCallback(() => {
    setEditingTask(undefined);
    setModalVisible(true);
  }, []);

  const handleDragEnd = useCallback((result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStatus = destination.droppableId as Status;
    setTasks(prev =>
      prev.map(t => (t.id === draggableId ? { ...t, status: newStatus } : t))
    );
    message.success(`Đã chuyển task sang "${STATUS_CONFIG[newStatus].label}"`);
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage tasks={tasks} onAddTask={handleOpenAdd} />;
      case 'kanban':
        return (
          <KanbanPage
            tasks={tasks}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onDragEnd={handleDragEnd}
            onAddTask={handleOpenAdd}
          />
        );
      case 'list':
        return (
          <ListPage
            tasks={tasks}
            onEdit={handleEditTask}
            onDelete={handleDeleteTask}
            onAddTask={handleOpenAdd}
          />
        );
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Horizontal Header Navbar */}
      <Header style={{ padding: '0 24px', display: 'flex', alignItems: 'center' }}>
        <div style={{ color: '#fff', fontWeight: 700, fontSize: 18, marginRight: 40, whiteSpace: 'nowrap' }}>
          Task FLow Control
        </div>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[currentPage]}
          onSelect={({ key }) => setCurrentPage(key as Page)}
          style={{ flex: 1, minWidth: 0 }}
        >
          <Menu.Item key="dashboard" icon={<DashboardOutlined />}>
            Dashboard
          </Menu.Item>
          <Menu.Item key="kanban" icon={<AppstoreOutlined />}>
            Kanban Board
          </Menu.Item>
          <Menu.Item key="list" icon={<UnorderedListOutlined />}>
            Danh sách Task
          </Menu.Item>
        </Menu>
        <Space style={{ marginLeft: 'auto' }}>
          <Badge count={tasks.filter(isOverdue).length} size="small">
            <Tag color="red" icon={<ExclamationCircleOutlined />} style={{ margin: 0 }}>
              Quá hạn
            </Tag>
          </Badge>
        </Space>
      </Header>

      <Content style={{ padding: '24px', background: '#f5f5f5' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          {renderPage()}
        </div>
      </Content>

      <TaskFormModal
        visible={modalVisible}
        editingTask={editingTask}
        onCancel={() => {
          setModalVisible(false);
          setEditingTask(undefined);
        }}
        onSave={handleSaveTask}
      />
    </Layout>
  );
};

export default App;