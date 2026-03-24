import React, { useMemo, useState } from "react";

const initialPlayers = [
  { id: 1, name: "Aさん", half1: 0, half2: 0 },
  { id: 2, name: "Bさん", half1: 0, half2: 0 },
  { id: 3, name: "Cさん", half1: 0, half2: 0 },
  { id: 4, name: "Dさん", half1: 0, half2: 0 },
];

function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function settle(players, unitPrice) {
  const creditors = players.map((p) => ({ ...p, total: toNumber(p.half1) + toNumber(p.half2) })).filter((p) => p.total > 0).sort((a, b) => b.total - a.total);
  const debtors = players.map((p) => ({ ...p, total: toNumber(p.half1) + toNumber(p.half2) })).filter((p) => p.total < 0).map((p) => ({ ...p, debt: Math.abs(p.total) })).sort((a, b) => b.debt - a.debt);
  const transfers = [];
  let i = 0, j = 0;
  const creditorBalances = creditors.map((c) => ({ ...c, receive: c.total }));
  const debtorBalances = debtors.map((d) => ({ ...d, pay: d.debt }));
  while (i < debtorBalances.length && j < creditorBalances.length) {
    const payer = debtorBalances[i];
    const receiver = creditorBalances[j];
    const points = Math.min(payer.pay, receiver.receive);
    if (points > 0) transfers.push({ from: payer.name, to: receiver.name, points, amount: points * unitPrice });
    payer.pay -= points;
    receiver.receive -= points;
    if (payer.pay === 0) i += 1;
    if (receiver.receive === 0) j += 1;
  }
  return transfers;
}

function scoreColor(value) {
  return value < 0 ? "#dc2626" : "#0f172a";
}

function RankingCard({ title, items, scoreKey }) {
  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}><div style={styles.cardTitle}>{title}</div></div>
      <div style={{ display: "grid", gap: 8 }}>
        {items.map((p, idx) => (
          <div key={p.id} style={styles.rankRow}>
            <div style={{ display: "flex", gap: 8, alignItems: "center", minWidth: 0 }}>
              <span style={idx === 0 ? styles.badgePrimary : styles.badgeSecondary}>{idx + 1}位</span>
              <span style={{ fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</span>
            </div>
            <span style={{ fontWeight: 700, color: scoreColor(p[scoreKey]) }}>{p[scoreKey] > 0 ? `+${p[scoreKey]}` : p[scoreKey]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [players, setPlayers] = useState(initialPlayers);
  const [unitPrice, setUnitPrice] = useState(100);
  const [nextId, setNextId] = useState(5);

  const enrichedPlayers = useMemo(() => players.map((p) => {
    const half1 = toNumber(p.half1);
    const half2 = toNumber(p.half2);
    return { ...p, half1, half2, total: half1 + half2 };
  }), [players]);

  const half1Ranking = useMemo(() => [...enrichedPlayers].sort((a, b) => b.half1 - a.half1), [enrichedPlayers]);
  const half2Ranking = useMemo(() => [...enrichedPlayers].sort((a, b) => b.half2 - a.half2), [enrichedPlayers]);
  const totalRanking = useMemo(() => [...enrichedPlayers].sort((a, b) => b.total - a.total), [enrichedPlayers]);
  const transfers = useMemo(() => settle(players, toNumber(unitPrice)), [players, unitPrice]);
  const grandTotal = useMemo(() => enrichedPlayers.reduce((sum, p) => sum + p.total, 0), [enrichedPlayers]);
  const totalPay = useMemo(() => transfers.reduce((sum, t) => sum + t.amount, 0), [transfers]);

  const addPlayer = () => { setPlayers((prev) => [...prev, { id: nextId, name: `参加者${nextId}`, half1: 0, half2: 0 }]); setNextId((v) => v + 1); };
  const updatePlayer = (id, field, value) => setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
  const removePlayer = (id) => setPlayers((prev) => prev.filter((p) => p.id !== id));
  const resetScores = () => setPlayers((prev) => prev.map((p) => ({ ...p, half1: 0, half2: 0 })));
  const formatCurrency = (value) => `¥${value.toLocaleString("ja-JP")}`;

  const rankGridStyle = window.innerWidth < 720 ? { ...styles.rankGrid, gridTemplateColumns: "1fr" } : styles.rankGrid;

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.cardBody}>
            <div style={{ display: "grid", gap: 12 }}>
              <h1 style={{ margin: 0, fontSize: 30 }}>ゴルフ〇×カウンター</h1>
              <div style={styles.twoCol}>
                <div style={styles.infoBox}><div style={styles.labelSmall}>参加者</div><div style={{ fontSize: 26, fontWeight: 700 }}>{players.length}人</div></div>
                <div style={styles.infoBox}>
                  <label htmlFor="unitPrice" style={styles.labelSmall}>1ポイント単価</label>
                  <input id="unitPrice" inputMode="numeric" type="number" min="0" style={styles.input} value={unitPrice} onChange={(e) => setUnitPrice(toNumber(e.target.value))} />
                </div>
              </div>
              <div style={styles.twoCol}>
                <button style={styles.primaryButton} onClick={addPlayer}>参加者追加</button>
                <button style={styles.secondaryButton} onClick={resetScores}>スコアリセット</button>
              </div>
            </div>
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitle}>参加者入力</div>
            <div style={styles.cardDescription}>参加者を一覧で表示しています。名前と前半・後半ポイントをそのまま入力してください。</div>
          </div>
          <div style={styles.cardBody}>
            <div style={{ display: "grid", gap: 12 }}>
              {enrichedPlayers.map((player) => (
                <div key={player.id} style={styles.playerCard}>
                  <div style={{ display: "grid", gap: 12 }}>
                    <div>
                      <div style={styles.label}>名前</div>
                      <input style={styles.input} value={player.name} onChange={(e) => updatePlayer(player.id, "name", e.target.value)} />
                    </div>
                    <div style={styles.threeCol}>
                      <div><div style={styles.label}>前半</div><input inputMode="numeric" type="number" style={styles.input} value={player.half1} onChange={(e) => updatePlayer(player.id, "half1", e.target.value)} /></div>
                      <div><div style={styles.label}>後半</div><input inputMode="numeric" type="number" style={styles.input} value={player.half2} onChange={(e) => updatePlayer(player.id, "half2", e.target.value)} /></div>
                      <div><div style={styles.label}>合計</div><div style={{ ...styles.totalBox, color: scoreColor(player.total) }}>{player.total > 0 ? `+${player.total}` : player.total}</div></div>
                    </div>
                    <button style={styles.deleteButton} onClick={() => removePlayer(player.id)}>この参加者を削除</button>
                  </div>
                </div>
              ))}
              <div style={styles.note}>全員合計は {grandTotal > 0 ? `+${grandTotal}` : grandTotal} です。0に近いほど精算が分かりやすくなります。</div>
            </div>
          </div>
        </div>

        <div style={rankGridStyle}>
          <RankingCard title="前半順位" items={half1Ranking} scoreKey="half1" />
          <RankingCard title="後半順位" items={half2Ranking} scoreKey="half2" />
          <RankingCard title="ラウンド順位" items={totalRanking} scoreKey="total" />
        </div>

        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitle}>自動計算結果（相殺後の支払い）</div>
            <div style={styles.cardDescription}>ここは入力欄ではありません。参加者のポイントを入れると、誰が誰にいくら払うかを自動表示します。</div>
          </div>
          <div style={styles.cardBody}>
            {transfers.length === 0 ? (
              <div style={styles.emptyBox}>まだ結果はありません。上で参加者の前半・後半ポイントを入力すると、ここに自動で表示されます。</div>
            ) : (
              <div style={{ display: "grid", gap: 12 }}>
                {transfers.map((t, idx) => (
                  <div key={idx} style={styles.transferCard}>
                    <div style={{ fontWeight: 600 }}><span style={{ fontWeight: 700 }}>{t.from}</span><span style={{ margin: "0 8px", color: "#94a3b8" }}>→</span><span style={{ fontWeight: 700 }}>{t.to}</span></div>
                    <div style={styles.twoCol}>
                      <div style={styles.metricBox}><div style={styles.labelSmall}>ポイント</div><div style={styles.metricValue}>{t.points}</div></div>
                      <div style={styles.metricBox}><div style={styles.labelSmall}>金額</div><div style={styles.metricValue}>{formatCurrency(t.amount)}</div></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={styles.card}>
          <div style={styles.cardHeader}><div style={styles.cardTitle}>現地で使う流れ</div></div>
          <div style={styles.cardBody}>
            <div style={{ display: "grid", gap: 8, color: "#475569", fontSize: 14, lineHeight: 1.7 }}>
              <div>1. スマホのホーム画面からアプリを開く</div>
              <div>2. 参加者名と前半・後半ポイントを入力する</div>
              <div>3. ラウンド後に支払い一覧を確認する</div>
              <hr style={{ border: 0, borderTop: "1px solid #e2e8f0", width: "100%" }} />
              <div>ポイントと金額の両方をそのまま確認できます。</div>
            </div>
          </div>
        </div>
      </div>

      <div style={styles.fixedBar}>
        <div style={styles.fixedInner}>
          <div style={styles.summaryBox}><div style={styles.summaryLabel}>単価</div><div style={styles.summaryValue}>{formatCurrency(toNumber(unitPrice))}</div></div>
          <div style={styles.summaryBox}><div style={styles.summaryLabel}>総額</div><div style={styles.summaryValue}>{formatCurrency(totalPay)}</div></div>
          <div style={styles.summaryBox}><div style={styles.summaryLabel}>件数</div><div style={styles.summaryValue}>{transfers.length}件</div></div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f8fafc", paddingBottom: 96 },
  container: { maxWidth: 960, margin: "0 auto", padding: 12, display: "grid", gap: 16 },
  card: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 24, boxShadow: "0 1px 2px rgba(15,23,42,0.05)", overflow: "hidden" },
  cardHeader: { padding: "16px 16px 0 16px" },
  cardBody: { padding: 16 },
  cardTitle: { fontSize: 16, fontWeight: 700 },
  cardDescription: { marginTop: 6, color: "#64748b", fontSize: 14, lineHeight: 1.6 },
  twoCol: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 },
  threeCol: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12, alignItems: "end" },
  rankGrid: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 16 },
  infoBox: { border: "1px solid #e2e8f0", borderRadius: 16, padding: 12 },
  label: { color: "#475569", fontSize: 14, marginBottom: 6 },
  labelSmall: { color: "#64748b", fontSize: 12 },
  input: { width: "100%", height: 44, borderRadius: 16, border: "1px solid #cbd5e1", padding: "0 12px", marginTop: 8, background: "#fff" },
  primaryButton: { height: 48, borderRadius: 16, border: "none", background: "#0f172a", color: "#fff", fontWeight: 700, cursor: "pointer" },
  secondaryButton: { height: 48, borderRadius: 16, border: "1px solid #cbd5e1", background: "#fff", color: "#0f172a", fontWeight: 700, cursor: "pointer" },
  deleteButton: { height: 44, borderRadius: 16, border: "1px solid #fecaca", background: "#fff5f5", color: "#dc2626", fontWeight: 700, cursor: "pointer" },
  playerCard: { border: "1px solid #e2e8f0", background: "#fff", borderRadius: 24, padding: 16 },
  totalBox: { height: 44, borderRadius: 16, background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 20, marginTop: 8 },
  note: { color: "#64748b", fontSize: 12, lineHeight: 1.7 },
  badgePrimary: { display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 44, height: 24, borderRadius: 999, background: "#0f172a", color: "#fff", fontSize: 12, fontWeight: 700, padding: "0 8px" },
  badgeSecondary: { display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: 44, height: 24, borderRadius: 999, background: "#e2e8f0", color: "#334155", fontSize: 12, fontWeight: 700, padding: "0 8px" },
  rankRow: { display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid #e2e8f0", borderRadius: 16, padding: 12, gap: 8 },
  emptyBox: { border: "1px dashed #cbd5e1", borderRadius: 16, padding: 24, textAlign: "center", color: "#64748b", fontSize: 14 },
  transferCard: { border: "1px solid #e2e8f0", borderRadius: 16, padding: 16 },
  metricBox: { borderRadius: 16, background: "#f8fafc", padding: 12, textAlign: "center" },
  metricValue: { fontWeight: 700, marginTop: 4 },
  fixedBar: { position: "fixed", left: 0, right: 0, bottom: 0, borderTop: "1px solid #e2e8f0", background: "rgba(255,255,255,0.95)", backdropFilter: "blur(8px)" },
  fixedInner: { maxWidth: 960, margin: "0 auto", padding: 12, display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 },
  summaryBox: { borderRadius: 16, background: "#f8fafc", padding: 8, textAlign: "center" },
  summaryLabel: { fontSize: 10, color: "#64748b" },
  summaryValue: { marginTop: 4, fontWeight: 700, fontSize: 14 },
};
