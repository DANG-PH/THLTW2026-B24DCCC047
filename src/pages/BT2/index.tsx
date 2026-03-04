import { useEffect, useMemo, useState } from "react";
import {Layout,Tabs,Table,Button,Modal,Form,Input,DatePicker,InputNumber,Select,Progress,Space,Typography,Popconfirm} from "antd";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import dayjs, { Dayjs } from "dayjs";

const { Content } = Layout;
const { TabPane } = Tabs;
const { Text } = Typography;

// Key này để lưu data localStorage
const KEY = "quan_ly_hoc_tap";

// Dev tạm, prod có thể thay thành uuid
const createId = () => Math.random().toString(36).slice(2);

interface Mon {
  id: string;
  ten: string;
}

interface Lich {
  id: string;
  monId: string;
  time: string;
  soGio: number;
  noiDung?: string;
  ghiChu?: string;
}

interface MucTieu {
  monId: string | null;
  thang: string;
  gio: number;
}

interface DataState {
  mon: Mon[];
  lich: Lich[];
  mucTieu: MucTieu[];
}

const monMacDinh: Mon[] = ["Toán", "Văn", "Anh", "Khoa học", "Công nghệ"].map(
  (t) => ({ id: createId(), ten: t })
);

const BT2 = () => {
  const [data, setData] = useState<DataState>({
    mon: [],
    lich: [],
    mucTieu: [],
  });

  const [thangXem, setThangXem] = useState(dayjs().format("YYYY-MM"));

  const [modalMon, setModalMon] = useState(false);
  const [modalLich, setModalLich] = useState(false);
  const [modalMucTieu, setModalMucTieu] = useState(false);

  const [editMon, setEditMon] = useState<Mon | null>(null);
  const [editLich, setEditLich] = useState<Lich | null>(null);

  const [fMon] = Form.useForm();
  const [fLich] = Form.useForm();
  const [fMuc] = Form.useForm();

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    if (raw) setData(JSON.parse(raw));
    else setData({ mon: monMacDinh, lich: [], mucTieu: [] });
  }, []);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(data));
  }, [data]);

  const luuMon = (v: { ten: string }) => {
    if (editMon) {
      setData((p) => ({
        ...p,
        mon: p.mon.map((m) =>
          m.id === editMon.id ? { ...m, ten: v.ten } : m
        ),
      }));
    } else {
      setData((p) => ({
        ...p,
        mon: [...p.mon, { id: createId(), ten: v.ten }],
      }));
    }
    setModalMon(false);
    setEditMon(null);
    fMon.resetFields();
  };

  const xoaMon = (id: string) => {
    setData((p) => ({
      ...p,
      mon: p.mon.filter((m) => m.id !== id),
      lich: p.lich.filter((l) => l.monId !== id),
      mucTieu: p.mucTieu.filter((m) => m.monId !== id),
    }));
  };

  const luuLich = (v: {
    monId: string;
    time: Dayjs;
    soGio: number;
    noiDung?: string;
    ghiChu?: string;
  }) => {
    const payload: Lich = {
      id: editLich?.id || createId(),
      monId: v.monId,
      time: v.time.toISOString(),
      soGio: v.soGio,
      noiDung: v.noiDung,
      ghiChu: v.ghiChu,
    };

    if (editLich) {
      setData((p) => ({
        ...p,
        lich: p.lich.map((l) => (l.id === editLich.id ? payload : l)),
      }));
    } else {
      setData((p) => ({
        ...p,
        lich: [...p.lich, payload],
      }));
    }

    setModalLich(false);
    setEditLich(null);
    fLich.resetFields();
  };

  const xoaLich = (id: string) => {
    setData((p) => ({
      ...p,
      lich: p.lich.filter((l) => l.id !== id),
    }));
  };

  const luuMucTieu = (v: { monId?: string; thang: Dayjs; gio: number }) => {
    const thang = v.thang.format("YYYY-MM");

    const payload: MucTieu = {
      monId: v.monId || null,
      thang,
      gio: v.gio,
    };

    setData((p) => ({
      ...p,
      mucTieu: [
        ...p.mucTieu.filter(
          (m) => !(m.thang === thang && m.monId === payload.monId)
        ),
        payload,
      ],
    }));

    // Sau khi lưu, chuyển sang xem tháng vừa thêm mục tiêu
    setThangXem(thang);

    setModalMucTieu(false);
    fMuc.resetFields();
  };

  const tienDo = useMemo(() => {
    return data.mucTieu
      .filter((m) => m.thang === thangXem)
      .map((m) => {
        const tong = data.lich
          .filter(
            (l) =>
              dayjs(l.time).format("YYYY-MM") === thangXem &&
              (m.monId ? l.monId === m.monId : true)
          )
          .reduce((s, l) => s + l.soGio, 0);

        const percent = Math.min(Math.round((tong / m.gio) * 100), 100);

        return { ...m, tong, percent };
      });
  }, [data, thangXem]);

  const isThangHienTai = thangXem === dayjs().format("YYYY-MM");

  const monColumns = useMemo(
    () => [
      {
        title: "Tên môn",
        align: "center",
        dataIndex: "ten",
      },
      {
        title: "Hành động",
        align: "center",
        render: (_: unknown, record: Mon) => (
          <Space>
            <a
              onClick={() => {
                setEditMon(record);
                fMon.setFieldsValue(record);
                setModalMon(true);
              }}
            >
              Sửa
            </a>
            <Popconfirm
              title="Xóa môn này?"
              onConfirm={() => xoaMon(record.id)}
            >
              <a style={{ color: "red" }}>Xóa</a>
            </Popconfirm>
          </Space>
        ),
      },
    ],
    []
  );

  const lichColumns = useMemo(
    () => [
      {
        title: "Môn",
        align: "center",
        render: (_: unknown, record: Lich) =>
          data.mon.find((m) => m.id === record.monId)?.ten,
      },
      {
        title: "Thời gian",
        align: "center",
        render: (_: unknown, record: Lich) =>
          dayjs(record.time).format("DD/MM/YYYY HH:mm"),
      },
      {
        title: "Số giờ",
        align: "center",
        dataIndex: "soGio",
      },
      {
        title: "Nội dung",
        align: "center",
        dataIndex: "noiDung",
      },
      {
        title: "Hành động",
        align: "center",
        render: (_: unknown, record: Lich) => (
          <Space>
            <a
              onClick={() => {
                setEditLich(record);
                fLich.setFieldsValue({
                  ...record,
                  time: dayjs(record.time),
                });
                setModalLich(true);
              }}
            >
              Sửa
            </a>
            <Popconfirm
              title="Xóa lịch này?"
              onConfirm={() => xoaLich(record.id)}
            >
              <a style={{ color: "red" }}>Xóa</a>
            </Popconfirm>
          </Space>
        ),
      },
    ],
    [data.mon]
  );

  return (
    <Layout style={{ padding: 40, minHeight: "100vh" }}>
      <Content>
        <Tabs defaultActiveKey="1">
          <TabPane tab="Môn học" key="1">
            <Button type="primary" onClick={() => setModalMon(true)}>
              Thêm môn
            </Button>
            <Table
              style={{ marginTop: 20 }}
              rowKey="id"
              pagination={false}
              dataSource={data.mon}
              columns={monColumns}
            />
          </TabPane>

          <TabPane tab="Lịch học" key="2">
            <Button type="primary" onClick={() => setModalLich(true)}>
              Thêm lịch
            </Button>
            <Table
              style={{ marginTop: 20 }}
              rowKey="id"
              pagination={false}
              dataSource={data.lich}
              columns={lichColumns}
            />
          </TabPane>

          <TabPane tab="Mục tiêu tháng" key="3">
            <Space
              style={{
                marginBottom: 16,
                width: "100%",
                justifyContent: "space-between",
              }}
            >
              <Button type="primary" onClick={() => setModalMucTieu(true)}>
                Thêm mục tiêu
              </Button>

              {/* Thanh điều hướng tháng */}
              <Space>
                <Button
                  icon={<LeftOutlined />}
                  onClick={() =>
                    setThangXem(
                      dayjs(thangXem).subtract(1, "month").format("YYYY-MM")
                    )
                  }
                />
                <Text
                  strong
                  style={{
                    minWidth: 80,
                    textAlign: "center",
                    display: "inline-block",
                  }}
                >
                  {dayjs(thangXem).format("MM/YYYY")}
                </Text>
                <Button
                  icon={<RightOutlined />}
                  onClick={() =>
                    setThangXem(
                      dayjs(thangXem).add(1, "month").format("YYYY-MM")
                    )
                  }
                />
                {!isThangHienTai && (
                  <Button
                    size="small"
                    onClick={() => setThangXem(dayjs().format("YYYY-MM"))}
                  >
                    Về tháng này
                  </Button>
                )}
              </Space>
            </Space>

            {tienDo.length === 0 ? (
              <Text
                type="secondary"
                style={{ display: "block", marginBottom: 12 }}
              >
                Chưa có mục tiêu nào cho tháng{" "}
                {dayjs(thangXem).format("MM/YYYY")}. Nhấn{" "}
                <strong>Thêm mục tiêu</strong> để tạo mới.
              </Text>
            ) : null}

            <Table
              style={{ marginTop: 8 }}
              rowKey={(r) => `${r.thang}-${r.monId ?? "tong"}`}
              pagination={false}
              dataSource={tienDo}
              columns={[
                {
                  title: "Môn",
                  align: "center",
                  render: (_, r: any) =>
                    r.monId
                      ? data.mon.find((m) => m.id === r.monId)?.ten
                      : "Tổng tháng",
                },
                {
                  title: "Tiến độ",
                  align: "center",
                  render: (_, r: any) => (
                    <Space direction="vertical" style={{ width: 200 }}>
                      <Progress percent={r.percent} />
                      <Text>
                        {r.tong}/{r.gio} giờ
                      </Text>
                    </Space>
                  ),
                },
              ]}
            />
          </TabPane>
        </Tabs>

        <Modal
          visible={modalMon}
          onCancel={() => {
            setModalMon(false);
            setEditMon(null);
            fMon.resetFields();
          }}
          onOk={() => fMon.submit()}
          title={editMon ? "Sửa môn học" : "Thêm môn học"}
        >
          <Form form={fMon} onFinish={luuMon}>
            <Form.Item name="ten" rules={[{ required: true, message: "Nhập tên môn" }]}>
              <Input placeholder="Tên môn" />
            </Form.Item>
          </Form>
        </Modal>

        <Modal
          visible={modalLich}
          onCancel={() => {
            setModalLich(false);
            setEditLich(null);
            fLich.resetFields();
          }}
          onOk={() => fLich.submit()}
          title={editLich ? "Sửa lịch học" : "Thêm lịch học"}
        >
          <Form form={fLich} onFinish={luuLich} layout="vertical">
            <Form.Item name="monId" label="Môn" rules={[{ required: true, message: "Chọn môn" }]}>
              <Select
                placeholder="Chọn môn"
                options={data.mon.map((m) => ({
                  value: m.id,
                  label: m.ten,
                }))}
              />
            </Form.Item>
            <Form.Item name="time" label="Thời gian" rules={[{ required: true, message: "Chọn thời gian" }]}>
              <DatePicker showTime style={{ width: "100%" }} />
            </Form.Item>
            <Form.Item name="soGio" label="Số giờ" rules={[{ required: true, message: "Nhập số giờ" }]}>
              <InputNumber min={0.5} step={0.5} style={{ width: "100%" }} />
            </Form.Item>
            <Form.Item name="noiDung" label="Nội dung">
              <Input placeholder="Nội dung buổi học" />
            </Form.Item>
            <Form.Item name="ghiChu" label="Ghi chú">
              <Input.TextArea placeholder="Ghi chú thêm" />
            </Form.Item>
          </Form>
        </Modal>

        <Modal
          visible={modalMucTieu}
          onCancel={() => {
            setModalMucTieu(false);
            fMuc.resetFields();
          }}
          onOk={() => fMuc.submit()}
          title="Thêm mục tiêu tháng"
        >
          <Form form={fMuc} onFinish={luuMucTieu} layout="vertical">
            <Form.Item name="monId" label="Môn (bỏ trống = tổng tất cả môn)">
              <Select
                allowClear
                placeholder="Chọn môn hoặc để trống"
                options={data.mon.map((m) => ({
                  value: m.id,
                  label: m.ten,
                }))}
              />
            </Form.Item>
            <Form.Item name="thang" label="Tháng" rules={[{ required: true, message: "Chọn tháng" }]}>
              <DatePicker picker="month" style={{ width: "100%" }} />
            </Form.Item>
            <Form.Item name="gio" label="Mục tiêu (giờ)" rules={[{ required: true, message: "Nhập số giờ mục tiêu" }]}>
              <InputNumber min={1} style={{ width: "100%" }} placeholder="Số giờ cần đạt" />
            </Form.Item>
          </Form>
        </Modal>
      </Content>
    </Layout>
  );
};

export default BT2;