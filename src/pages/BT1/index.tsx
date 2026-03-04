import { useState } from "react";
import { Card, Button, InputNumber, Typography, Space } from "antd";

const { Text } = Typography;

const MAX_ATTEMPTS = 10;
const MIN = 1;
const MAX = 100;

const generateRandomNumber = (): number => {
  return Math.floor(Math.random() * (MAX - MIN + 1)) + MIN;
};

const BT1 = () => {
  const [target, setTarget] = useState<number>(generateRandomNumber());
  const [duDoan, setDuDoan] = useState<number | null>(null);
  const [message, setMessage] = useState<string>("");
  const [attempts, setAttempts] = useState<number>(0);
  const [ketThucGame, setKetThucGame] = useState<boolean>(false);

  const handleduDoan = () => {
    if (ketThucGame || duDoan === null) return;

    if (duDoan < MIN || duDoan > MAX) {
      setMessage(`Vui lòng nhập số từ ${MIN} đến ${MAX}`);
      return;
    }

    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    if (duDoan < target) {
      setMessage("Bạn đoán quá thấp");
    } else if (duDoan > target) {
      setMessage("Bạn đoán quá cao");
    } else {
      setMessage("Chúc mừng, bạn đã đoán đúng");
      setKetThucGame(true);
      return;
    }

    if (newAttempts >= MAX_ATTEMPTS) {
      setMessage(`Bạn đã hết lượt, số đúng là ${target}`);
      setKetThucGame(true);
    }

    setDuDoan(null);
  };

  const handleReset = () => {
    setTarget(generateRandomNumber());
    setDuDoan(null);
    setMessage("");
    setAttempts(0);
    setKetThucGame(false);
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        marginTop: 80,
      }}
    >
      <Card
        title="Trò Chơi Đoán Số"
        style={{ width: 400 }}
      >
        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          <Text>
            Đoán một số từ <b>{MIN}</b> đến <b>{MAX}</b>
          </Text>

          <Text>
            Lượt còn lại: <b>{MAX_ATTEMPTS - attempts}</b>
          </Text>

          <InputNumber
            min={MIN}
            max={MAX}
            value={duDoan}
            disabled={ketThucGame}
            onChange={(value) => setDuDoan(value)}
            style={{ width: "100%" }}
            placeholder="Nhập số..."
          />

          <Button
            type="primary"
            block
            onClick={handleduDoan}
            disabled={ketThucGame}
          >
            Đoán
          </Button>

          {message && (
            <Text strong>
              {message}
            </Text>
          )}

          {ketThucGame && (
            <Button block onClick={handleReset}>
              Chơi lại
            </Button>
          )}
        </Space>
      </Card>
    </div>
  );
};

export default BT1;