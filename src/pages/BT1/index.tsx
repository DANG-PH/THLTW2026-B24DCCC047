import { useState } from "react";
import { Button, Card, Space, Table, Tag, Typography } from "antd";

const { Title } = Typography;

type Choice = "Kéo" | "Búa" | "Bao";
type Result = "Thắng" | "Thua" | "Hòa";

interface GameHistory {
  key: number;
  player: Choice;
  computer: Choice;
  result: Result;
}

const choices: Choice[] = ["Kéo", "Búa", "Bao"];

function randomChoice(): Choice {
  return choices[Math.floor(Math.random() * choices.length)];
}

function checkResult(player: Choice, computer: Choice): Result {
  if (player === computer) return "Hòa";

  if (
    (player === "Kéo" && computer === "Bao") ||
    (player === "Bao" && computer === "Búa") ||
    (player === "Búa" && computer === "Kéo")
  ) {
    return "Thắng";
  }

  return "Thua";
}

export default function IndexPage() {
  const [history, setHistory] = useState<GameHistory[]>([]);
  const [round, setRound] = useState(1);

  const play = (playerChoice: Choice) => {
    const computer = randomChoice();
    const result = checkResult(playerChoice, computer);

    const newRound: GameHistory = {
      key: round,
      player: playerChoice,
      computer,
      result,
    };

    setHistory((prev) => [newRound, ...prev]);
    setRound((r) => r + 1);
  };

  const columns = [
    { title: "Ván", dataIndex: "key" },
    { title: "Người chơi", dataIndex: "player" },
    { title: "Máy", dataIndex: "computer" },
    {
      title: "Kết quả",
      dataIndex: "result",
      render: (r: Result) => {
        if (r === "Thắng") return <Tag color="green">Thắng</Tag>;
        if (r === "Thua") return <Tag color="red">Thua</Tag>;
        return <Tag color="gold">Hòa</Tag>;
      },
    },
  ];

  return (
    <div style={{ padding: 40 }}>
      <Card>
        <Title level={2}>Bài tập 1: Oẳn Tù Tì</Title>

        <Space style={{ marginBottom: 20 }}>
          <Button type="primary" onClick={() => play("Kéo")}>
            Kéo
          </Button>

          <Button type="primary" onClick={() => play("Búa")}>
            Búa
          </Button>

          <Button type="primary" onClick={() => play("Bao")}>
            Bao
          </Button>

          <Button danger onClick={() => setHistory([])}>
            Reset lịch sử
          </Button>
        </Space>

        <Table
          dataSource={history}
          columns={columns}
          pagination={{ pageSize: 5 }}
        />
      </Card>
    </div>
  );
}