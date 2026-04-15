import { useState } from 'react';
import {Table,Button,Input,Select,Space,Modal,Form,InputNumber,Tag,Popconfirm,Typography,Row,Col,Card,message,Tooltip} from 'antd';
import {PlusOutlined,EditOutlined,DeleteOutlined,SearchOutlined,StopOutlined} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { PhongHoc } from './interfaces/phonghoc.interface';
import { LoaiPhong } from './enum/loaiphong.enum';
import { DANH_SACH_PHU_TRACH, DATA_MAU } from './data/mock.data';

const { Title } = Typography;
const { Option } = Select;

const QuanLyPhongHoc = () => {
  const [danhSach, setDanhSach] = useState<PhongHoc[]>(DATA_MAU);

  // State tìm kiếm & lọc
  const [tuKhoaTimKiem, setTuKhoaTimKiem] = useState('');
  const [locLoaiPhong, setLocLoaiPhong] = useState<string | undefined>(undefined);
  const [locPhuTrach, setLocPhuTrach] = useState<string | undefined>(undefined);

  // State modal thêm/sửa
  const [moModal, setMoModal] = useState(false);
  const [phongDangSua, setPhongDangSua] = useState<PhongHoc | null>(null);

  const [form] = Form.useForm();

  // Lọc dữ liệu hiển thị
  const danhSachDaLoc = danhSach.filter((phong) => {
    const tuKhoaLower = tuKhoaTimKiem.toLowerCase();
    const khopTimKiem =
      !tuKhoaTimKiem ||
      phong.maPhong.toLowerCase().includes(tuKhoaLower) ||
      phong.tenPhong.toLowerCase().includes(tuKhoaLower);
    const khopLoai = !locLoaiPhong || phong.loaiPhong === locLoaiPhong;
    const khopPhuTrach = !locPhuTrach || phong.nguoiPhuTrach === locPhuTrach;
    return khopTimKiem && khopLoai && khopPhuTrach;
  });

  // Mở modal thêm mới
  const moModalThemMoi = () => {
    setPhongDangSua(null);
    form.resetFields();
    setMoModal(true);
  };

  // Mở modal chỉnh sửa
  const moModalChinhSua = (phong: PhongHoc) => {
    setPhongDangSua(phong);
    form.setFieldsValue(phong);
    setMoModal(true);
  };

  // Đóng modal
  const dongModal = () => {
    setMoModal(false);
    form.resetFields();
    setPhongDangSua(null);
  };

  // Xử lý lưu (thêm hoặc sửa)
  const xuLyLuu = () => {
    form
      .validateFields()
      .then((values) => {
        if (phongDangSua) {
          const trungMa = danhSach.some(
            (p) => p.maPhong === values.maPhong && p.id !== phongDangSua.id
          );
          if (trungMa) {
            form.setFields([{ name: 'maPhong', errors: ['Mã phòng đã tồn tại!'] }]);
            return;
          }

          const trungTen = danhSach.some(
            (p) => p.tenPhong === values.tenPhong && p.id !== phongDangSua.id
          );
          if (trungTen) {
            form.setFields([{ name: 'tenPhong', errors: ['Tên phòng đã tồn tại!'] }]);
            return;
          }

          const danhSachMoi = danhSach.map((p) =>
            p.id === phongDangSua.id ? { ...p, ...values } : p
          );
          setDanhSach(danhSachMoi);
          message.success('Cập nhật phòng học thành công!');
        } else {
          const trungMa = danhSach.some((p) => p.maPhong === values.maPhong);
          if (trungMa) {
            form.setFields([{ name: 'maPhong', errors: ['Mã phòng đã tồn tại!'] }]);
            return;
          }

          const trungTen = danhSach.some((p) => p.tenPhong === values.tenPhong);
          if (trungTen) {
            form.setFields([{ name: 'tenPhong', errors: ['Tên phòng đã tồn tại!'] }]);
            return;
          }

          const idMoi = danhSach.length > 0 ? Math.max(...danhSach.map((p) => p.id)) + 1 : 1;
          const phongMoi: PhongHoc = { id: idMoi, ...values };
          setDanhSach([...danhSach, phongMoi]);
          message.success('Thêm phòng học thành công!');
        }

        dongModal();
      })
      .catch(() => {});
  };

  // Xử lý xóa
  const xuLyXoa = (phong: PhongHoc) => {
    if (phong.soChoNgoi >= 30) {
      message.error('Chỉ được xóa phòng có dưới 30 chỗ ngồi!');
      return;
    }
    const danhSachMoi = danhSach.filter((p) => p.id !== phong.id);
    setDanhSach(danhSachMoi);
    message.success('Xóa phòng học thành công!');
  };

  // Màu tag loại phòng
  const mauLoaiPhong = (loai: LoaiPhong) => {
    if (loai === LoaiPhong.LY_THUYET) return 'blue';
    if (loai === LoaiPhong.THUC_HANH) return 'green';
    return 'orange';
  };

  // Cấu hình cột bảng
  const columns: ColumnsType<PhongHoc> = [
    {
      title: 'Mã phòng',
      dataIndex: 'maPhong',
      key: 'maPhong',
      width: 100,
    },
    {
      title: 'Tên phòng',
      dataIndex: 'tenPhong',
      key: 'tenPhong',
    },
    {
      title: 'Số chỗ ngồi',
      dataIndex: 'soChoNgoi',
      key: 'soChoNgoi',
      width: 120,
      sorter: (a, b) => a.soChoNgoi - b.soChoNgoi, // ← sort tích hợp cột
    },
    {
      title: 'Loại phòng',
      dataIndex: 'loaiPhong',
      key: 'loaiPhong',
      width: 130,
      render: (loai: LoaiPhong) => <Tag color={mauLoaiPhong(loai)}>{loai}</Tag>,
    },
    {
      title: 'Người phụ trách',
      dataIndex: 'nguoiPhuTrach',
      key: 'nguoiPhuTrach',
    },
    {
      title: 'Hành động',
      key: 'hanhDong',
      width: 160,
      render: (_, phong) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => moModalChinhSua(phong)}
          >
            Sửa
          </Button>

          {phong.soChoNgoi < 30 ? (
            <Popconfirm
              title={`Bạn có chắc muốn xóa phòng "${phong.tenPhong}" không?`}
              onConfirm={() => xuLyXoa(phong)}
              okText="Xóa"
              cancelText="Hủy"
              okType="danger"
            >
              <Button danger size="small" icon={<DeleteOutlined />}>
                Xóa
              </Button>
            </Popconfirm>
          ) : (
            <Tooltip title="Chỉ được xóa phòng có dưới 30 chỗ ngồi">
              <Button danger size="small" icon={<StopOutlined />} disabled>
                Xóa
              </Button>
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Quản lý phòng học</Title>

      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={8}>
            <Input
              placeholder="Tìm theo mã phòng hoặc tên phòng..."
              prefix={<SearchOutlined />}
              value={tuKhoaTimKiem}
              onChange={(e) => setTuKhoaTimKiem(e.target.value)}
              allowClear
            />
          </Col>

          <Col xs={24} sm={12} md={5}>
            <Select
              placeholder="Lọc theo loại phòng"
              value={locLoaiPhong}
              onChange={(val) => setLocLoaiPhong(val)}
              allowClear
              style={{ width: '100%' }}
            >
                <Option value={LoaiPhong.LY_THUYET}>{LoaiPhong.LY_THUYET}</Option>
                <Option value={LoaiPhong.THUC_HANH}>{LoaiPhong.THUC_HANH}</Option>
                <Option value={LoaiPhong.HOI_TRUONG}>{LoaiPhong.HOI_TRUONG}</Option>
            </Select>
          </Col>

          <Col xs={24} sm={12} md={5}>
            <Select
              placeholder="Lọc theo người phụ trách"
              value={locPhuTrach}
              onChange={(val) => setLocPhuTrach(val)}
              allowClear
              style={{ width: '100%' }}
            >
              {DANH_SACH_PHU_TRACH.map((ten) => (
                <Option key={ten} value={ten}>
                  {ten}
                </Option>
              ))}
            </Select>
          </Col>

          <Col xs={24} sm={12} md={6} style={{ textAlign: 'right' }}>
            <Button type="primary" icon={<PlusOutlined />} onClick={moModalThemMoi}>
              Thêm phòng học
            </Button>
          </Col>
        </Row>
      </Card>

      <Table
        columns={columns}
        dataSource={danhSachDaLoc}
        rowKey="id"
        pagination={{ pageSize: 8 }}
        bordered
      />

      <Modal
        title={phongDangSua ? 'Chỉnh sửa phòng học' : 'Thêm phòng học mới'}
        visible={moModal}
        onOk={xuLyLuu}
        onCancel={dongModal}
        okText={phongDangSua ? 'Lưu thay đổi' : 'Thêm mới'}
        cancelText="Hủy"
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Mã phòng"
            name="maPhong"
            rules={[
              { required: true, message: 'Vui lòng nhập mã phòng!' },
              { max: 10, message: 'Mã phòng tối đa 10 ký tự!' },
            ]}
          >
            <Input placeholder="Ví dụ: P101, HT01..." maxLength={10} />
          </Form.Item>

          <Form.Item
            label="Tên phòng"
            name="tenPhong"
            rules={[
              { required: true, message: 'Vui lòng nhập tên phòng!' },
              { max: 50, message: 'Tên phòng tối đa 50 ký tự!' },
            ]}
          >
            <Input placeholder="Ví dụ: Phòng 101, Hội trường A..." maxLength={50} />
          </Form.Item>

          <Form.Item
            label="Người phụ trách"
            name="nguoiPhuTrach"
            rules={[{ required: true, message: 'Vui lòng chọn người phụ trách!' }]}
          >
            <Select placeholder="Chọn người phụ trách">
              {DANH_SACH_PHU_TRACH.map((ten) => (
                <Option key={ten} value={ten}>
                  {ten}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="Số chỗ ngồi"
            name="soChoNgoi"
            rules={[
              { required: true, message: 'Vui lòng nhập số chỗ ngồi!' },
              { type: 'number', min: 10, max: 200, message: 'Số chỗ ngồi phải từ 10 đến 200!' },
            ]}
          >
            <InputNumber min={10} max={200} placeholder="Nhập từ 10 đến 200" style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="Loại phòng"
            name="loaiPhong"
            rules={[{ required: true, message: 'Vui lòng chọn loại phòng!' }]}
          >
            <Select placeholder="Chọn loại phòng">
              <Option value="Lý thuyết">Lý thuyết</Option>
              <Option value="Thực hành">Thực hành</Option>
              <Option value="Hội trường">Hội trường</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default QuanLyPhongHoc;