import { useState, useCallback, useMemo } from 'react';
import {
  Layout,
  Menu,
  Table,
  Button,
  Modal,
  Form,
  Input,
  DatePicker,
  Select,
  Space,
  Tag,
  Typography,
  Card,
  Statistic,
  Row,
  Col,
  Divider,
  Popconfirm,
  message,
  Badge,
  InputNumber,
  Descriptions,
  Alert,
  Result,
} from 'antd';
import moment from 'moment';

const { Header, Content } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;
import { generateId, rankColor } from './helpers/helper';
import { initialBooks, initialCustomFields, initialDecisions, initialDiplomas } from './mock/data';
import { DiplomaBook, GraduationDecision, CustomField, DiplomaRecord, FieldType } from './types/type';

type Role = 'admin' | 'user';

const ACCOUNTS: { username: string; password: string; role: Role; displayName: string }[] = [
  { username: 'admin', password: 'admin123', role: 'admin', displayName: 'Quản trị viên' },
  { username: 'nhanvien', password: '123456', role: 'admin', displayName: 'Chuyên viên phòng VB' },
  { username: 'sinhvien', password: '123456', role: 'user', displayName: 'Người dùng' },
];

const LoginScreen: React.FC<{ onLogin: (role: Role, name: string) => void }> = ({ onLogin }) => {
  const [form] = Form.useForm();
  const [error, setError] = useState('');

  const handleLogin = () => {
    form.validateFields().then(vals => {
      const account = ACCOUNTS.find(a => a.username === vals.username && a.password === vals.password);
      if (!account) { setError('Sai tài khoản hoặc mật khẩu'); return; }
      setError('');
      onLogin(account.role, account.displayName);
    });
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f2f5' }}>
      <Card style={{ width: 380, borderRadius: 12, boxShadow: '0 4px 24px rgba(0,0,0,0.1)' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Title level={4} style={{ margin: 0 }}>Hệ thống Quản lý Văn bằng</Title>
          <Text type="secondary">Học Viện Công Nghệ Bưu Chính Viễn Thông</Text>
        </div>
        {error && <Alert type="error" message={error} style={{ marginBottom: 16 }} showIcon />}
        <Form form={form} layout="vertical" onFinish={handleLogin}>
          <Form.Item name="username" label="Tên đăng nhập" rules={[{ required: true, message: 'Nhập tên đăng nhập' }]}>
            <Input placeholder="admin / nhanvien / sinhvien" />
          </Form.Item>
          <Form.Item name="password" label="Mật khẩu" rules={[{ required: true, message: 'Nhập mật khẩu' }]}>
            <Input.Password placeholder="Nhập mật khẩu" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 8 }}>
            <Button type="primary" htmlType="submit" block>Đăng nhập</Button>
          </Form.Item>
        </Form>
        <Divider style={{ margin: '12px 0 8px' }} />
        <div style={{ fontSize: 12, color: '#888' }}>
          <div>Demo: <b>admin</b> / admin123 - Quản trị viên</div>
          <div>Demo: <b>nhanvien</b> / 123456 - Chuyên viên</div>
          <div>Demo: <b>sinhvien</b> / 123456 - Người dùng (chỉ tra cứu)</div>
        </div>
      </Card>
    </div>
  );
};

const App = () => {
  // Auth
  const [role, setRole] = useState<Role | null>(null);
  const [displayName, setDisplayName] = useState('');

  const handleLogin = (r: Role, name: string) => { setRole(r); setDisplayName(name); };
  const handleLogout = () => { setRole(null); setDisplayName(''); setActiveMenu(r => r === 'lookup' ? 'lookup' : 'dashboard'); };

  const [activeMenu, setActiveMenu] = useState<string>('dashboard');

  const [books, setBooks] = useState<DiplomaBook[]>(initialBooks);
  const [decisions, setDecisions] = useState<GraduationDecision[]>(initialDecisions);
  const [customFields, setCustomFields] = useState<CustomField[]>(initialCustomFields);
  const [diplomas, setDiplomas] = useState<DiplomaRecord[]>(initialDiplomas);

  const [bookModal, setBookModal] = useState(false);
  const [editingBook, setEditingBook] = useState<DiplomaBook | null>(null);
  const [bookForm] = Form.useForm();

  const [decisionModal, setDecisionModal] = useState(false);
  const [editingDecision, setEditingDecision] = useState<GraduationDecision | null>(null);
  const [decisionForm] = Form.useForm();

  const [fieldModal, setFieldModal] = useState(false);
  const [editingField, setEditingField] = useState<CustomField | null>(null);
  const [fieldForm] = Form.useForm();

  const [diplomaModal, setDiplomaModal] = useState(false);
  const [editingDiploma, setEditingDiploma] = useState<DiplomaRecord | null>(null);
  const [diplomaForm] = Form.useForm();

  const [viewDiplomaModal, setViewDiplomaModal] = useState(false);
  const [viewingDiploma, setViewingDiploma] = useState<DiplomaRecord | null>(null);

  const [lookupForm] = Form.useForm();
  const [lookupResults, setLookupResults] = useState<DiplomaRecord[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [countedDecisions, setCountedDecisions] = useState<Set<string>>(new Set());

  const openAddBook = () => { setEditingBook(null); bookForm.resetFields(); setBookModal(true); };
  const openEditBook = (b: DiplomaBook) => { setEditingBook(b); bookForm.setFieldsValue({ year: b.year, name: b.name }); setBookModal(true); };
  const saveBook = () => {
    bookForm.validateFields().then(vals => {
      if (editingBook) {
        setBooks(prev => prev.map(b => b.id === editingBook.id ? { ...b, ...vals } : b));
        message.success('Đã cập nhật sổ văn bằng');
      } else {
        if (books.find(b => b.year === vals.year)) { message.error('Năm này đã có sổ văn bằng'); return; }
        // Sổ mới: currentSerial bắt đầu từ 0, văn bằng đầu tiên sẽ là 1
        setBooks(prev => [...prev, { id: generateId(), currentSerial: 0, ...vals }]);
        message.success('Đã thêm sổ văn bằng mới — số vào sổ sẽ bắt đầu từ 1');
      }
      setBookModal(false);
    });
  };
  const deleteBook = (id: string) => {
    if (decisions.some(d => d.bookId === id)) { message.error('Không thể xóa: sổ đang có quyết định liên kết'); return; }
    setBooks(prev => prev.filter(b => b.id !== id));
    message.success('Đã xóa sổ văn bằng');
  };

  const openAddDecision = () => { setEditingDecision(null); decisionForm.resetFields(); setDecisionModal(true); };
  const openEditDecision = (d: GraduationDecision) => {
    setEditingDecision(d);
    decisionForm.setFieldsValue({ decisionNumber: d.decisionNumber, issueDate: moment(d.issueDate), summary: d.summary, bookId: d.bookId });
    setDecisionModal(true);
  };
  const saveDecision = () => {
    decisionForm.validateFields().then(vals => {
      const data = { ...vals, issueDate: vals.issueDate.format('YYYY-MM-DD') };
      if (editingDecision) {
        setDecisions(prev => prev.map(d => d.id === editingDecision.id ? { ...d, ...data } : d));
        message.success('Đã cập nhật quyết định');
      } else {
        setDecisions(prev => [...prev, { id: generateId(), lookupCount: 0, ...data }]);
        message.success('Đã thêm quyết định');
      }
      setDecisionModal(false);
    });
  };
  const deleteDecision = (id: string) => {
    if (diplomas.some(d => d.decisionId === id)) { message.error('Không thể xóa: quyết định đang có văn bằng liên kết'); return; }
    setDecisions(prev => prev.filter(d => d.id !== id));
    message.success('Đã xóa quyết định');
  };

  const openAddField = () => { setEditingField(null); fieldForm.resetFields(); setFieldModal(true); };
  const openEditField = (f: CustomField) => { setEditingField(f); fieldForm.setFieldsValue(f); setFieldModal(true); };
  const saveField = () => {
    fieldForm.validateFields().then(vals => {
      if (editingField) {
        setCustomFields(prev => prev.map(f => f.id === editingField.id ? { ...f, ...vals } : f));
        message.success('Đã cập nhật trường thông tin');
      } else {
        if (customFields.some(f => f.name === vals.name)) { message.error('Tên trường đã tồn tại'); return; }
        setCustomFields(prev => [...prev, { id: generateId(), ...vals }]);
        message.success('Đã thêm trường thông tin');
      }
      setFieldModal(false);
    });
  };
  const deleteField = (id: string) => { setCustomFields(prev => prev.filter(f => f.id !== id)); message.success('Đã xóa trường thông tin'); };

  const openAddDiploma = () => { setEditingDiploma(null); diplomaForm.resetFields(); setDiplomaModal(true); };
  const openEditDiploma = (d: DiplomaRecord) => {
    setEditingDiploma(d);
    const customVals: Record<string, any> = {};
    customFields.forEach(cf => {
      customVals[`cf_${cf.name}`] = cf.type === 'Date' && d.customFields[cf.name] ? moment(d.customFields[cf.name]) : d.customFields[cf.name];
    });
    diplomaForm.setFieldsValue({ diplomaId: d.diplomaId, studentId: d.studentId, fullName: d.fullName, birthDate: moment(d.birthDate), decisionId: d.decisionId, ...customVals });
    setDiplomaModal(true);
  };
  const saveDiploma = () => {
    diplomaForm.validateFields().then(vals => {
      const customVals: Record<string, any> = {};
      customFields.forEach(cf => {
        const v = vals[`cf_${cf.name}`];
        customVals[cf.name] = cf.type === 'Date' && v ? v.format('YYYY-MM-DD') : v;
        delete vals[`cf_${cf.name}`];
      });
      const dec = decisions.find(d => d.id === vals.decisionId)!;
      const bookId = dec.bookId;
      if (editingDiploma) {
        setDiplomas(prev => prev.map(d => d.id === editingDiploma.id ? {
          ...d, diplomaId: vals.diplomaId, studentId: vals.studentId, fullName: vals.fullName,
          birthDate: vals.birthDate.format('YYYY-MM-DD'), decisionId: vals.decisionId, bookId, customFields: customVals,
        } : d));
        message.success('Đã cập nhật văn bằng');
      } else {
        let newSerial = 1;
        setBooks(prev => prev.map(b => {
          if (b.id === bookId) {
            newSerial = b.currentSerial + 1;
            return { ...b, currentSerial: newSerial };
          }
          return b;
        }));
        setDiplomas(prev => [...prev, {
          id: generateId(), serialNumber: newSerial,
          diplomaId: vals.diplomaId, studentId: vals.studentId, fullName: vals.fullName,
          birthDate: vals.birthDate.format('YYYY-MM-DD'), decisionId: vals.decisionId, bookId, customFields: customVals,
        }]);
        message.success('Đã thêm văn bằng');
      }
      setDiplomaModal(false);
    });
  };
  const deleteDiploma = (id: string) => { setDiplomas(prev => prev.filter(d => d.id !== id)); message.success('Đã xóa văn bằng'); };
  const viewDiploma = (d: DiplomaRecord) => { setViewingDiploma(d); setViewDiplomaModal(true); };

  const handleLookup = useCallback(() => {
    lookupForm.validateFields().then(vals => {
      const filled = Object.entries(vals).filter(([, v]) => v !== undefined && v !== '' && v !== null);
      if (filled.length < 2) { message.warning('Vui lòng nhập ít nhất 2 tham số tìm kiếm'); return; }
      const { diplomaId, serialNumber, studentId, fullName, birthDate } = vals;
      const results = diplomas.filter(d => {
        if (diplomaId && !d.diplomaId.toLowerCase().includes(diplomaId.toLowerCase())) return false;
        if (serialNumber !== undefined && serialNumber !== null && serialNumber !== '' && d.serialNumber !== Number(serialNumber)) return false;
        if (studentId && !d.studentId.toLowerCase().includes(studentId.toLowerCase())) return false;
        if (fullName && !d.fullName.toLowerCase().includes(fullName.toLowerCase())) return false;
        if (birthDate && d.birthDate !== birthDate.format('YYYY-MM-DD')) return false;
        return true;
      });
      setLookupResults(results);
      setHasSearched(true);

      const newDecisionIds = [...new Set(results.map(r => r.decisionId))].filter(id => !countedDecisions.has(id));
      if (newDecisionIds.length > 0) {
        setCountedDecisions(prev => new Set([...prev, ...newDecisionIds]));
        setDecisions(prev => prev.map(dec => newDecisionIds.includes(dec.id) ? { ...dec, lookupCount: dec.lookupCount + 1 } : dec));
      }
    });
  }, [diplomas, lookupForm, countedDecisions]);

  const resetLookup = () => {
    lookupForm.resetFields();
    setLookupResults([]);
    setHasSearched(false);
    setCountedDecisions(new Set()); // reset phiên tra cứu
  };

  const totalLookups = useMemo(() => decisions.reduce((s, d) => s + d.lookupCount, 0), [decisions]);
  const getBookName = (id: string) => books.find(b => b.id === id)?.name ?? id;
  const getDecisionNum = (id: string) => decisions.find(d => d.id === id)?.decisionNumber ?? id;
  const fieldTypeTag = (t: FieldType) => {
    const colors: Record<FieldType, string> = { String: 'blue', Number: 'orange', Date: 'purple' };
    return <Tag color={colors[t]}>{t}</Tag>;
  };
  const renderCustomFieldInput = (cf: CustomField) => {
    if (cf.type === 'Number') return <InputNumber style={{ width: '100%' }} placeholder={`Nhập ${cf.label}`} />;
    if (cf.type === 'Date') return <DatePicker style={{ width: '100%' }} placeholder={`Chọn ${cf.label}`} format="DD/MM/YYYY" />;
    return <Input placeholder={`Nhập ${cf.label}`} />;
  };

  if (!role) return <LoginScreen onLogin={handleLogin} />;

  const isAdmin = role === 'admin';
  const menuItems = isAdmin
    ? [
        { key: 'dashboard', label: 'Tổng quan' },
        { key: 'books', label: 'Sổ văn bằng' },
        { key: 'decisions', label: 'Quyết định TN' },
        { key: 'fields', label: 'Cấu hình biểu mẫu' },
        { key: 'diplomas', label: 'Thông tin văn bằng' },
        { key: 'lookup', label: 'Tra cứu văn bằng' },
      ]
    : [{ key: 'lookup', label: 'Tra cứu văn bằng' }];

  const safeMenu = isAdmin ? activeMenu : 'lookup';

  const renderDashboard = () => (
    <div>
      <Title level={4} style={{ marginBottom: 24 }}>Tổng quan hệ thống</Title>
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card bordered={false} style={{ background: 'linear-gradient(135deg,#1890ff,#096dd9)', borderRadius: 12 }}>
            <Statistic title={<span style={{ color: '#fff' }}>Sổ văn bằng</span>} value={books.length} valueStyle={{ color: '#fff' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} style={{ background: 'linear-gradient(135deg,#52c41a,#389e0d)', borderRadius: 12 }}>
            <Statistic title={<span style={{ color: '#fff' }}>Quyết định TN</span>} value={decisions.length} valueStyle={{ color: '#fff' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} style={{ background: 'linear-gradient(135deg,#faad14,#d48806)', borderRadius: 12 }}>
            <Statistic title={<span style={{ color: '#fff' }}>Tổng văn bằng</span>} value={diplomas.length} valueStyle={{ color: '#fff' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} style={{ background: 'linear-gradient(135deg,#722ed1,#531dab)', borderRadius: 12 }}>
            <Statistic title={<span style={{ color: '#fff' }}>Tổng lượt tra cứu</span>} value={totalLookups} valueStyle={{ color: '#fff' }} />
          </Card>
        </Col>
      </Row>
      <Divider />
      <Title level={5}>Thống kê lượt tra cứu theo quyết định tốt nghiệp</Title>
      <Table
        size="small"
        dataSource={[...decisions].sort((a, b) => b.lookupCount - a.lookupCount)}
        rowKey="id"
        pagination={false}
        columns={[
          { title: 'Số QĐ', dataIndex: 'decisionNumber', key: 'dn', width: 160 },
          { title: 'Trích yếu', dataIndex: 'summary', key: 'sum', ellipsis: true },
          { title: 'Ngày ban hành', dataIndex: 'issueDate', key: 'date', width: 140, render: (v: string) => moment(v).format('DD/MM/YYYY') },
          { title: 'Sổ văn bằng', dataIndex: 'bookId', key: 'book', render: (id: string) => getBookName(id) },
          {
            title: 'Lượt tra cứu', dataIndex: 'lookupCount', key: 'lc', width: 130,
            render: (v: number) => <Badge count={v} style={{ backgroundColor: v > 10 ? '#52c41a' : '#1890ff' }} showZero />,
          },
        ]}
      />
    </div>
  );

  const renderBooks = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Quản lý sổ văn bằng</Title>
        <Button type="primary" onClick={openAddBook}>Thêm sổ</Button>
      </div>
      <Alert style={{ marginBottom: 12 }} type="info" showIcon
        message="Mỗi năm chỉ được tạo 1 sổ. Khi tạo sổ mới, số vào sổ sẽ tự động reset về 1." />
      <Table
        dataSource={books}
        rowKey="id"
        columns={[
          { title: 'Tên sổ', dataIndex: 'name', key: 'name' },
          { title: 'Năm', dataIndex: 'year', key: 'year', width: 100 },
          {
            title: 'Số vào sổ hiện tại', dataIndex: 'currentSerial', key: 'cs', width: 180,
            render: (v: number) => <Tag color={v === 0 ? 'default' : 'blue'}>{v === 0 ? 'Chưa có VB' : v}</Tag>,
          },
          { title: 'Số quyết định', key: 'decCount', width: 130, render: (_: any, r: DiplomaBook) => decisions.filter(d => d.bookId === r.id).length },
          { title: 'Số văn bằng', key: 'dipCount', width: 120, render: (_: any, r: DiplomaBook) => diplomas.filter(d => d.bookId === r.id).length },
          {
            title: 'Thao tác', key: 'action', width: 140,
            render: (_: any, r: DiplomaBook) => (
              <Space>
                <Button size="small" onClick={() => openEditBook(r)}>Sửa</Button>
                <Popconfirm title="Xác nhận xóa sổ văn bằng?" onConfirm={() => deleteBook(r.id)}>
                  <Button size="small" danger>Xóa</Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />
    </div>
  );

  const renderDecisions = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Quản lý quyết định tốt nghiệp</Title>
        <Button type="primary" onClick={openAddDecision}>Thêm quyết định</Button>
      </div>
      <Table
        dataSource={decisions}
        rowKey="id"
        columns={[
          { title: 'Số QĐ', dataIndex: 'decisionNumber', key: 'dn', width: 160 },
          { title: 'Ngày ban hành', dataIndex: 'issueDate', key: 'date', width: 140, render: (v: string) => moment(v).format('DD/MM/YYYY') },
          { title: 'Trích yếu', dataIndex: 'summary', key: 'sum', ellipsis: true },
          { title: 'Sổ văn bằng', dataIndex: 'bookId', key: 'book', render: (id: string) => getBookName(id) },
          { title: 'Số VB', key: 'dipCount', width: 80, render: (_: any, r: GraduationDecision) => diplomas.filter(d => d.decisionId === r.id).length },
          {
            title: 'Lượt tra cứu', dataIndex: 'lookupCount', key: 'lc', width: 130,
            render: (v: number) => <Badge count={v} style={{ backgroundColor: '#1890ff' }} showZero />,
          },
          {
            title: 'Thao tác', key: 'action', width: 140,
            render: (_: any, r: GraduationDecision) => (
              <Space>
                <Button size="small" onClick={() => openEditDecision(r)}>Sửa</Button>
                <Popconfirm title="Xác nhận xóa quyết định?" onConfirm={() => deleteDecision(r.id)}>
                  <Button size="small" danger>Xóa</Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />
    </div>
  );

  const renderFields = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Cấu hình biểu mẫu phụ lục văn bằng</Title>
        <Button type="primary" onClick={openAddField}>Thêm trường</Button>
      </div>
      <Alert style={{ marginBottom: 16 }} type="info" showIcon
        message="Các trường mặc định (không thể xóa/sửa): Số vào sổ, Số hiệu văn bằng, Mã sinh viên, Họ tên, Ngày sinh" />
      <Table
        dataSource={customFields}
        rowKey="id"
        columns={[
          { title: 'Tên trường (key)', dataIndex: 'name', key: 'name', width: 180 },
          { title: 'Nhãn hiển thị', dataIndex: 'label', key: 'label' },
          { title: 'Kiểu dữ liệu', dataIndex: 'type', key: 'type', width: 140, render: (t: FieldType) => fieldTypeTag(t) },
          {
            title: 'Thao tác', key: 'action', width: 140,
            render: (_: any, r: CustomField) => (
              <Space>
                <Button size="small" onClick={() => openEditField(r)}>Sửa</Button>
                <Popconfirm title="Xác nhận xóa trường thông tin?" onConfirm={() => deleteField(r.id)}>
                  <Button size="small" danger>Xóa</Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />
    </div>
  );

  const renderDiplomas = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0 }}>Quản lý thông tin văn bằng</Title>
        <Button type="primary" onClick={openAddDiploma}>Thêm văn bằng</Button>
      </div>
      <Table
        dataSource={diplomas}
        rowKey="id"
        scroll={{ x: 900 }}
        columns={[
          { title: 'Số vào sổ', dataIndex: 'serialNumber', key: 'sn', width: 100, render: (v: number) => <Tag color="blue">{v}</Tag> },
          { title: 'Số hiệu VB', dataIndex: 'diplomaId', key: 'did', width: 140 },
          { title: 'MSV', dataIndex: 'studentId', key: 'sid', width: 120 },
          { title: 'Họ tên', dataIndex: 'fullName', key: 'fn' },
          { title: 'Ngày sinh', dataIndex: 'birthDate', key: 'bd', width: 120, render: (v: string) => moment(v).format('DD/MM/YYYY') },
          { title: 'Quyết định', dataIndex: 'decisionId', key: 'dec', render: (id: string) => getDecisionNum(id) },
          { title: 'Năm', dataIndex: 'bookId', key: 'book', width: 80, render: (id: string) => books.find(b => b.id === id)?.year ?? id },
          {
            title: 'Xếp loại', key: 'rank', width: 130,
            render: (_: any, r: DiplomaRecord) => {
              const rank = r.customFields['rank'] as string;
              return rank ? <Tag color={rankColor(rank)}>{rank}</Tag> : '-';
            },
          },
          {
            title: 'Thao tác', key: 'action', width: 180, fixed: 'right',
            render: (_: any, r: DiplomaRecord) => (
              <Space>
                <Button size="small" onClick={() => viewDiploma(r)}>Xem</Button>
                <Button size="small" onClick={() => openEditDiploma(r)}>Sửa</Button>
                <Popconfirm title="Xác nhận xóa văn bằng?" onConfirm={() => deleteDiploma(r.id)}>
                  <Button size="small" danger>Xóa</Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />
    </div>
  );

  const renderLookup = () => (
    <div>
      <Title level={4} style={{ marginBottom: 4 }}>Tra cứu văn bằng</Title>
      <Text type="secondary">Nhập ít nhất 2 trong các tham số bên dưới để tìm kiếm</Text>
      <Card style={{ marginTop: 16, borderRadius: 8 }}>
        <Form form={lookupForm} layout="inline" style={{ flexWrap: 'wrap', gap: 8 }}>
          <Form.Item name="diplomaId" label="Số hiệu VB">
            <Input placeholder="VB-2026-001" style={{ width: 160 }} allowClear />
          </Form.Item>
          <Form.Item name="serialNumber" label="Số vào sổ">
            <InputNumber placeholder="1" style={{ width: 100 }} min={1} />
          </Form.Item>
          <Form.Item name="studentId" label="MSV">
            <Input placeholder="SV2020001" style={{ width: 140 }} allowClear />
          </Form.Item>
          <Form.Item name="fullName" label="Họ tên">
            <Input placeholder="Nguyễn Văn A" style={{ width: 160 }} allowClear />
          </Form.Item>
          <Form.Item name="birthDate" label="Ngày sinh">
            <DatePicker format="DD/MM/YYYY" style={{ width: 150 }} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" onClick={handleLookup}>Tìm kiếm</Button>
              <Button onClick={resetLookup}>Làm mới</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      {hasSearched && (
        <div style={{ marginTop: 24 }}>
          {lookupResults.length === 0 ? (
            <Result status="404" title="Không tìm thấy" subTitle="Không có văn bằng nào khớp với các tham số đã nhập." />
          ) : (
            <>
              <Text strong>Tìm thấy {lookupResults.length} kết quả:</Text>
              {lookupResults.map(r => {
                const dec = decisions.find(d => d.id === r.decisionId);
                const book = books.find(b => b.id === r.bookId);
                return (
                  <Card key={r.id} style={{ marginTop: 12, borderRadius: 8 }} size="small">
                    <Descriptions
                      title={<span style={{ fontWeight: 600 }}>{r.fullName}</span>}
                      bordered size="small" column={2}
                    >
                      <Descriptions.Item label="Số hiệu VB"><Tag color="blue">{r.diplomaId}</Tag></Descriptions.Item>
                      <Descriptions.Item label="Số vào sổ">{r.serialNumber}</Descriptions.Item>
                      <Descriptions.Item label="MSV">{r.studentId}</Descriptions.Item>
                      <Descriptions.Item label="Ngày sinh">{moment(r.birthDate).format('DD/MM/YYYY')}</Descriptions.Item>
                      <Descriptions.Item label="Sổ văn bằng">{book?.name ?? '-'}</Descriptions.Item>
                      <Descriptions.Item label="Ngày ban hành QĐ">{dec ? moment(dec.issueDate).format('DD/MM/YYYY') : '-'}</Descriptions.Item>
                      <Descriptions.Item label="Số QĐ tốt nghiệp" span={2}>
                        {dec ? <Tag color="green">{dec.decisionNumber}</Tag> : '-'}{dec ? ` — ${dec.summary}` : ''}
                      </Descriptions.Item>
                      {customFields.map(cf => (
                        <Descriptions.Item key={cf.id} label={cf.label}>
                          {cf.type === 'Date' && r.customFields[cf.name]
                            ? moment(r.customFields[cf.name]).format('DD/MM/YYYY')
                            : r.customFields[cf.name] ?? '-'}
                        </Descriptions.Item>
                      ))}
                    </Descriptions>
                  </Card>
                );
              })}
            </>
          )}
        </div>
      )}
    </div>
  );

  const renderViewDiploma = () => {
    if (!viewingDiploma) return null;
    const dec = decisions.find(d => d.id === viewingDiploma.decisionId);
    const book = books.find(b => b.id === viewingDiploma.bookId);
    return (
      <Descriptions bordered size="small" column={2}>
        <Descriptions.Item label="Số hiệu VB"><Tag color="blue">{viewingDiploma.diplomaId}</Tag></Descriptions.Item>
        <Descriptions.Item label="Số vào sổ">{viewingDiploma.serialNumber}</Descriptions.Item>
        <Descriptions.Item label="MSV">{viewingDiploma.studentId}</Descriptions.Item>
        <Descriptions.Item label="Họ tên"><strong>{viewingDiploma.fullName}</strong></Descriptions.Item>
        <Descriptions.Item label="Ngày sinh">{moment(viewingDiploma.birthDate).format('DD/MM/YYYY')}</Descriptions.Item>
        <Descriptions.Item label="Sổ văn bằng">{book?.name}</Descriptions.Item>
        <Descriptions.Item label="Số QĐ">{dec?.decisionNumber}</Descriptions.Item>
        <Descriptions.Item label="Ngày ban hành">{dec ? moment(dec.issueDate).format('DD/MM/YYYY') : '-'}</Descriptions.Item>
        <Descriptions.Item label="Trích yếu QĐ" span={2}>{dec?.summary}</Descriptions.Item>
        {customFields.map(cf => (
          <Descriptions.Item key={cf.id} label={cf.label}>
            {cf.type === 'Date' && viewingDiploma.customFields[cf.name]
              ? moment(viewingDiploma.customFields[cf.name]).format('DD/MM/YYYY')
              : viewingDiploma.customFields[cf.name] ?? '-'}
          </Descriptions.Item>
        ))}
      </Descriptions>
    );
  };

  const renderContent = () => {
    switch (safeMenu) {
      case 'dashboard': return renderDashboard();
      case 'books': return renderBooks();
      case 'decisions': return renderDecisions();
      case 'fields': return renderFields();
      case 'diplomas': return renderDiplomas();
      case 'lookup': return renderLookup();
      default: return null;
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', padding: '0 24px', background: '#001529' }}>
        <div style={{ color: '#fff', fontWeight: 700, fontSize: 16, marginRight: 40, whiteSpace: 'nowrap' }}>
          Quản lý Văn bằng
        </div>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[safeMenu]}
          onClick={({ key }) => setActiveMenu(key)}
          style={{ flex: 1, minWidth: 0 }}
          items={menuItems}
        />
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap' }}>
          <Tag color={isAdmin ? 'gold' : 'blue'}>{isAdmin ? 'Quản trị viên' : 'Người dùng'}</Tag>
          <Text style={{ color: '#fff' }}>{displayName}</Text>
          <Button size="small" onClick={handleLogout}>Đăng xuất</Button>
        </div>
      </Header>

      <Content style={{ margin: 24, padding: 24, background: '#fff', borderRadius: 8, minHeight: 'calc(100vh - 88px)' }}>
        {renderContent()}
      </Content>

      <Modal title={editingBook ? 'Sửa sổ văn bằng' : 'Thêm sổ văn bằng'} visible={bookModal} onOk={saveBook} onCancel={() => setBookModal(false)} okText="Lưu" cancelText="Hủy">
        <Form form={bookForm} layout="vertical">
          <Form.Item name="year" label="Năm" rules={[{ required: true, message: 'Nhập năm' }]}
            extra={!editingBook ? 'Sổ mới sẽ reset số vào sổ về 1 khi thêm văn bằng đầu tiên' : undefined}>
            <InputNumber style={{ width: '100%' }} min={2000} max={2100} placeholder="2026" disabled={!!editingBook} />
          </Form.Item>
          <Form.Item name="name" label="Tên sổ" rules={[{ required: true, message: 'Nhập tên sổ' }]}>
            <Input placeholder="Sổ văn bằng năm 2026" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal title={editingDecision ? 'Sửa quyết định' : 'Thêm quyết định tốt nghiệp'} visible={decisionModal} onOk={saveDecision} onCancel={() => setDecisionModal(false)} okText="Lưu" cancelText="Hủy" width={560}>
        <Form form={decisionForm} layout="vertical">
          <Form.Item name="decisionNumber" label="Số quyết định" rules={[{ required: true, message: 'Nhập số QĐ' }]}>
            <Input placeholder="15/QĐ-HVCNBCVT" />
          </Form.Item>
          <Form.Item name="issueDate" label="Ngày ban hành" rules={[{ required: true, message: 'Chọn ngày' }]}>
            <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="summary" label="Trích yếu" rules={[{ required: true, message: 'Nhập trích yếu' }]}>
            <Input.TextArea rows={2} placeholder="Quyết định công nhận tốt nghiệp đợt 1 năm 2026..." />
          </Form.Item>
          <Form.Item name="bookId" label="Sổ văn bằng" rules={[{ required: true, message: 'Chọn sổ' }]}>
            <Select placeholder="Chọn sổ văn bằng">
              {books.map(b => <Option key={b.id} value={b.id}>{b.name} (năm {b.year})</Option>)}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* FIELD MODAL */}
      <Modal title={editingField ? 'Sửa trường thông tin' : 'Thêm trường thông tin'} visible={fieldModal} onOk={saveField} onCancel={() => setFieldModal(false)} okText="Lưu" cancelText="Hủy">
        <Form form={fieldForm} layout="vertical">
          <Form.Item name="name" label="Tên trường (key)" rules={[{ required: true }, { pattern: /^[a-zA-Z][a-zA-Z0-9_]*$/, message: 'Chỉ dùng chữ/số/gạch dưới, bắt đầu bằng chữ' }]}>
            <Input placeholder="gpa" disabled={!!editingField} />
          </Form.Item>
          <Form.Item name="label" label="Nhãn hiển thị" rules={[{ required: true }]}>
            <Input placeholder="Điểm trung bình" />
          </Form.Item>
          <Form.Item name="type" label="Kiểu dữ liệu" rules={[{ required: true }]}>
            <Select placeholder="Chọn kiểu dữ liệu">
              <Option value="String">String — Văn bản</Option>
              <Option value="Number">Number — Số</Option>
              <Option value="Date">Date — Ngày tháng</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* DIPLOMA MODAL */}
      <Modal title={editingDiploma ? 'Sửa văn bằng' : 'Thêm văn bằng tốt nghiệp'} visible={diplomaModal} onOk={saveDiploma} onCancel={() => setDiplomaModal(false)} okText="Lưu" cancelText="Hủy" width={640}>
        <Form form={diplomaForm} layout="vertical">
          <Divider orientation="left" plain>Thông tin mặc định</Divider>
          {!editingDiploma && (
            <Alert type="info" showIcon style={{ marginBottom: 12 }}
              message="Số vào sổ sẽ tự động tăng theo sổ văn bằng của quyết định được chọn. Không thể chỉnh sửa sau khi lưu." />
          )}
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="diplomaId" label="Số hiệu văn bằng" rules={[{ required: true }]}>
                <Input placeholder="VB-2026-001" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="studentId" label="Mã sinh viên" rules={[{ required: true }]}>
                <Input placeholder="SV2020001" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="fullName" label="Họ và tên" rules={[{ required: true }]}>
                <Input placeholder="Nguyễn Văn A" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="birthDate" label="Ngày sinh" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="decisionId" label="Quyết định tốt nghiệp" rules={[{ required: true }]}
                extra={editingDiploma ? 'Không thể thay đổi quyết định sau khi đã lưu' : undefined}>
                <Select placeholder="Chọn quyết định tốt nghiệp" disabled={!!editingDiploma}>
                  {decisions.map(d => {
                    const book = books.find(b => b.id === d.bookId);
                    return <Option key={d.id} value={d.id}>{d.decisionNumber} — {d.summary} ({book?.year})</Option>;
                  })}
                </Select>
              </Form.Item>
            </Col>
          </Row>
          {customFields.length > 0 && (
            <>
              <Divider orientation="left" plain>Thông tin mở rộng (từ cấu hình biểu mẫu)</Divider>
              <Row gutter={16}>
                {customFields.map(cf => (
                  <Col span={12} key={cf.id}>
                    <Form.Item name={`cf_${cf.name}`} label={<span>{cf.label} {fieldTypeTag(cf.type)}</span>}>
                      {renderCustomFieldInput(cf)}
                    </Form.Item>
                  </Col>
                ))}
              </Row>
            </>
          )}
        </Form>
      </Modal>

      <Modal title="Chi tiết văn bằng" visible={viewDiplomaModal} onCancel={() => setViewDiplomaModal(false)} footer={<Button onClick={() => setViewDiplomaModal(false)}>Đóng</Button>} width={700}>
        {renderViewDiploma()}
      </Modal>
    </Layout>
  );
};

export default App;