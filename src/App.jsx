import React, { useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "simple-workout-tracker-v3";

function today() {
  return new Date().toISOString().slice(0, 10);
}

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { logs: [], photos: [], weightLogs: [] };
    const parsed = JSON.parse(raw);
    return {
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
      photos: Array.isArray(parsed.photos) ? parsed.photos : [],
      weightLogs: Array.isArray(parsed.weightLogs) ? parsed.weightLogs : [],
    };
  } catch {
    return { logs: [], photos: [], weightLogs: [] };
  }
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function cardStyle() {
  return {
    background: "white",
    borderRadius: "24px",
    border: "1px solid #e2e8f0",
    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.06)",
  };
}

function inputStyle(full = true) {
  return {
    width: full ? "100%" : undefined,
    marginTop: "8px",
    padding: "12px 14px",
    borderRadius: "14px",
    border: "1px solid #cbd5e1",
    background: "#fff",
    color: "#0f172a",
    fontSize: "14px",
    boxSizing: "border-box",
  };
}

function labelStyle() {
  return {
    display: "block",
    fontSize: "14px",
    fontWeight: 700,
    color: "#334155",
    marginTop: "14px",
  };
}

function buttonStyle(kind = "dark") {
  const dark = {
    background: "#0f172a",
    color: "white",
    border: "none",
  };
  const light = {
    background: "#f8fafc",
    color: "#0f172a",
    border: "1px solid #cbd5e1",
  };
  const rose = {
    background: "#fff1f2",
    color: "#be123c",
    border: "1px solid #fecdd3",
  };

  const chosen = kind === "light" ? light : kind === "rose" ? rose : dark;
  return {
    ...chosen,
    padding: "12px 16px",
    borderRadius: "14px",
    fontWeight: 700,
    cursor: "pointer",
    fontSize: "14px",
  };
}

function badgeStyle(text) {
  const value = String(text || "");
  if (value.includes("좋") || value.includes("가벼") || value.includes("회복")) {
    return { background: "#dcfce7", color: "#166534" };
  }
  if (value.includes("보통") || value.includes("약간") || value.includes("뻐근")) {
    return { background: "#fef3c7", color: "#92400e" };
  }
  if (value.includes("심") || value.includes("아픔") || value.includes("힘듦")) {
    return { background: "#ffe4e6", color: "#be123c" };
  }
  return { background: "#e2e8f0", color: "#334155" };
}

function recoveryStatusStyle(status) {
  if (status === "회복 완료") {
    return { background: "#dcfce7", color: "#166534", border: "1px solid #86efac" };
  }
  if (status === "회복 중") {
    return { background: "#fef3c7", color: "#92400e", border: "1px solid #fcd34d" };
  }
  return { background: "#e2e8f0", color: "#334155", border: "1px solid #cbd5e1" };
}

export default function App() {
  const initial = loadData();

  const [logs, setLogs] = useState(initial.logs);
  const [photos, setPhotos] = useState(initial.photos);
  const [weightLogs, setWeightLogs] = useState(initial.weightLogs);

  const [date, setDate] = useState(today());
  const [exercise, setExercise] = useState("");
  const [category, setCategory] = useState("하체");
  const [sets, setSets] = useState("");
  const [reps, setReps] = useState("");
  const [weight, setWeight] = useState("");
  const [memo, setMemo] = useState("");

  const [bodyDate, setBodyDate] = useState(today());
  const [bodyWeight, setBodyWeight] = useState("");
  const [bodyWeightMemo, setBodyWeightMemo] = useState("");

  const [photoDate, setPhotoDate] = useState(today());
  const [photoLabel, setPhotoLabel] = useState("");
  const [photoNote, setPhotoNote] = useState("");
  const [photoData, setPhotoData] = useState("");

  const fileInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        logs,
        photos,
        weightLogs,
      })
    );
  }, [logs, photos, weightLogs]);

  function addLog(e) {
    e.preventDefault();

    if (!exercise.trim()) {
      alert("운동명을 입력해줘.");
      return;
    }

    const newLog = {
      id: makeId(),
      date,
      exercise,
      category,
      sets,
      reps,
      weight,
      memo,
      nextDayState: "",
      sorenessDays: "",
      recoveryStatus: "회복 전",
    };

    setLogs((prev) => [newLog, ...prev]);
    setExercise("");
    setCategory("하체");
    setSets("");
    setReps("");
    setWeight("");
    setMemo("");
  }

  function deleteLog(id) {
    setLogs((prev) => prev.filter((item) => item.id !== id));
  }

  function setRecoveryStatus(id, status) {
    setLogs((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              recoveryStatus: status,
            }
          : item
      )
    );
  }

  function updateRecoveryField(id, key, value) {
    setLogs((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              [key]: value,
            }
          : item
      )
    );
  }

  function addWeightLog(e) {
    e.preventDefault();
    if (!bodyWeight.trim()) {
      alert("체중을 입력해줘.");
      return;
    }

    const newWeightLog = {
      id: makeId(),
      date: bodyDate,
      weight: bodyWeight,
      memo: bodyWeightMemo,
    };

    setWeightLogs((prev) => [newWeightLog, ...prev].sort((a, b) => b.date.localeCompare(a.date)));
    setBodyWeight("");
    setBodyWeightMemo("");
  }

  function deleteWeightLog(id) {
    setWeightLogs((prev) => prev.filter((item) => item.id !== id));
  }

  function onPhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setPhotoData(String(reader.result || ""));
    };
    reader.readAsDataURL(file);
  }

  function addPhoto(e) {
    e.preventDefault();
    if (!photoData) {
      alert("사진을 먼저 선택해줘.");
      return;
    }

    const newPhoto = {
      id: makeId(),
      date: photoDate,
      label: photoLabel,
      note: photoNote,
      imageData: photoData,
    };

    setPhotos((prev) => [newPhoto, ...prev]);
    setPhotoLabel("");
    setPhotoNote("");
    setPhotoData("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function deletePhoto(id) {
    setPhotos((prev) => prev.filter((item) => item.id !== id));
  }

  const monthlyMap = {};
  for (const log of logs) {
    const month = (log.date || "").slice(0, 7) || "미분류";
    if (!monthlyMap[month]) {
      monthlyMap[month] = {
        month,
        count: 0,
        totalSets: 0,
        totalReps: 0,
        sorenessTotal: 0,
      };
    }
    monthlyMap[month].count += 1;
    monthlyMap[month].totalSets += Number(log.sets) || 0;
    monthlyMap[month].totalReps += (Number(log.sets) || 0) * (Number(log.reps) || 0);
    monthlyMap[month].sorenessTotal += Number(log.sorenessDays) || 0;
  }

  const monthlySummary = Object.values(monthlyMap).sort((a, b) => b.month.localeCompare(a.month));

  const stats = useMemo(() => {
    const totalSessions = logs.length;
    const totalSets = logs.reduce((sum, item) => sum + (Number(item.sets) || 0), 0);
    const avgSoreness = totalSessions
      ? (logs.reduce((sum, item) => sum + (Number(item.sorenessDays) || 0), 0) / totalSessions).toFixed(1)
      : "0.0";

    const sortedWeightLogs = [...weightLogs].sort((a, b) => a.date.localeCompare(b.date));
    const currentWeight = sortedWeightLogs.length ? sortedWeightLogs[sortedWeightLogs.length - 1].weight : "-";
    const firstWeight = sortedWeightLogs.length ? Number(sortedWeightLogs[0].weight) : null;
    const lastWeight = sortedWeightLogs.length ? Number(sortedWeightLogs[sortedWeightLogs.length - 1].weight) : null;
    const weightDiff = firstWeight !== null && lastWeight !== null ? (lastWeight - firstWeight).toFixed(1) : null;

    return { totalSessions, totalSets, avgSoreness, currentWeight, weightDiff };
  }, [logs, weightLogs]);

  const exerciseFrequency = useMemo(() => {
    const map = {};
    for (const log of logs) {
      map[log.exercise] = (map[log.exercise] || 0) + 1;
    }
    return Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [logs]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #f8fafc 0%, #eef2ff 100%)",
        padding: "28px",
        color: "#0f172a",
        fontFamily: "Pretendard, Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
        <div
          style={{
            ...cardStyle(),
            padding: "28px",
            marginBottom: "24px",
            background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
            color: "white",
          }}
        >
          <div style={{ fontSize: "14px", opacity: 0.85, marginBottom: "10px" }}>운동량, 회복, 체중, 몸 사진을 한곳에서 관리</div>
          <h1 style={{ fontSize: "40px", lineHeight: 1.1, margin: 0 }}>운동 기록 & 회복 추적기</h1>
          <p style={{ marginTop: "12px", color: "#cbd5e1", fontSize: "16px" }}>
            어떤 운동을 얼마만큼 했는지, 다음날 상태와 근육통이 얼마나 갔는지, 체중과 몸 상태 변화까지 함께 기록하는 앱
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          <StatCard title="총 운동 기록" value={`${stats.totalSessions}회`} sub="누적 세션 수" />
          <StatCard title="총 세트 수" value={`${stats.totalSets}세트`} sub="입력된 전체 세트" />
          <StatCard title="평균 근육통" value={`${stats.avgSoreness}일`} sub="회복 패턴 체크" />
          <StatCard title="현재 체중" value={stats.currentWeight === "-" ? "-" : `${stats.currentWeight}kg`} sub={stats.weightDiff === null ? "체중 기록 전" : `시작 대비 ${stats.weightDiff > 0 ? "+" : ""}${stats.weightDiff}kg`} />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "24px",
            marginBottom: "24px",
          }}
        >
          <section style={{ ...cardStyle(), padding: "24px" }}>
            <h2 style={{ marginTop: 0, marginBottom: "8px" }}>운동 기록 추가</h2>
            <p style={{ marginTop: 0, color: "#64748b", fontSize: "14px" }}>운동 당일 정보만 먼저 기록하고, 회복 상태는 아래 기록 목록에서 나중에 수정</p>
            <form onSubmit={addLog}>
              <label style={labelStyle()}>날짜</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={inputStyle()} />

              <label style={labelStyle()}>운동명</label>
              <input value={exercise} onChange={(e) => setExercise(e.target.value)} placeholder="예: 불가리안 스플릿 스쿼트" style={inputStyle()} />

              <label style={labelStyle()}>카테고리</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle()}>
                <option>하체</option>
                <option>가슴</option>
                <option>등</option>
                <option>어깨</option>
                <option>팔</option>
                <option>코어</option>
                <option>유산소</option>
                <option>기타</option>
              </select>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={labelStyle()}>세트 수</label>
                  <input value={sets} onChange={(e) => setSets(e.target.value)} placeholder="예: 3" style={inputStyle()} />
                </div>
                <div>
                  <label style={labelStyle()}>반복 수</label>
                  <input value={reps} onChange={(e) => setReps(e.target.value)} placeholder="예: 10" style={inputStyle()} />
                </div>
              </div>

              <label style={labelStyle()}>중량</label>
              <input value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="예: 맨몸 / 10kg" style={inputStyle()} />

              <label style={labelStyle()}>메모</label>
              <textarea value={memo} onChange={(e) => setMemo(e.target.value)} rows={4} placeholder="예: 자세는 안정적이었고 여력은 남았음" style={inputStyle()} />

              <button type="submit" style={{ ...buttonStyle(), width: "100%", marginTop: "18px" }}>운동 기록 저장</button>
            </form>
          </section>

          <section style={{ ...cardStyle(), padding: "24px" }}>
            <h2 style={{ marginTop: 0, marginBottom: "8px" }}>체중 기록</h2>
            <p style={{ marginTop: 0, color: "#64748b", fontSize: "14px" }}>현재 체중과 메모를 날짜별로 저장</p>
            <form onSubmit={addWeightLog}>
              <label style={labelStyle()}>날짜</label>
              <input type="date" value={bodyDate} onChange={(e) => setBodyDate(e.target.value)} style={inputStyle()} />

              <label style={labelStyle()}>체중(kg)</label>
              <input value={bodyWeight} onChange={(e) => setBodyWeight(e.target.value)} placeholder="예: 72.4" style={inputStyle()} />

              <label style={labelStyle()}>메모</label>
              <textarea value={bodyWeightMemo} onChange={(e) => setBodyWeightMemo(e.target.value)} rows={4} placeholder="예: 아침 공복, 전날 탄수 많았음" style={inputStyle()} />

              <button type="submit" style={{ ...buttonStyle(), width: "100%", marginTop: "18px" }}>체중 기록 저장</button>
            </form>

            <div style={{ marginTop: "22px" }}>
              <h3 style={{ marginBottom: "10px" }}>최근 체중 기록</h3>
              {weightLogs.length === 0 ? (
                <EmptyBox text="아직 체중 기록이 없어." />
              ) : (
                weightLogs.slice(0, 4).map((item) => (
                  <div key={item.id} style={{ border: "1px solid #e2e8f0", borderRadius: "16px", padding: "12px", marginBottom: "10px", background: "#f8fafc" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "center" }}>
                      <div>
                        <div style={{ fontSize: "13px", color: "#64748b" }}>{item.date}</div>
                        <div style={{ fontWeight: 800, fontSize: "18px" }}>{item.weight}kg</div>
                      </div>
                      <button onClick={() => deleteWeightLog(item.id)} style={buttonStyle("rose")}>삭제</button>
                    </div>
                    <div style={{ marginTop: "8px", color: "#475569", fontSize: "14px" }}>{item.memo || "-"}</div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section style={{ ...cardStyle(), padding: "24px" }}>
            <h2 style={{ marginTop: 0, marginBottom: "8px" }}>몸 상태 사진 기록</h2>
            <p style={{ marginTop: 0, color: "#64748b", fontSize: "14px" }}>사진과 메모를 같이 남겨서 변화 체크</p>
            <form onSubmit={addPhoto}>
              <label style={labelStyle()}>날짜</label>
              <input type="date" value={photoDate} onChange={(e) => setPhotoDate(e.target.value)} style={inputStyle()} />

              <label style={labelStyle()}>라벨</label>
              <input value={photoLabel} onChange={(e) => setPhotoLabel(e.target.value)} placeholder="예: 상체 정면 / 하체 측면" style={inputStyle()} />

              <label style={labelStyle()}>메모</label>
              <textarea value={photoNote} onChange={(e) => setPhotoNote(e.target.value)} rows={3} placeholder="예: 어깨 라인 체크" style={inputStyle()} />

              <label style={labelStyle()}>사진 업로드</label>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={onPhotoChange} style={inputStyle()} />

              {photoData ? (
                <img src={photoData} alt="preview" style={{ width: "100%", maxHeight: "320px", objectFit: "contain", background: "#f8fafc", marginTop: "14px", borderRadius: "18px", border: "1px solid #e2e8f0" }} />
              ) : null}

              <button type="submit" style={{ ...buttonStyle(), width: "100%", marginTop: "18px" }}>사진 기록 저장</button>
            </form>
          </section>
        </div>

        <div style={{ ...cardStyle(), padding: "24px", marginBottom: "24px" }}>
          <h2 style={{ marginTop: 0, marginBottom: "6px" }}>월간 요약</h2>
          <p style={{ marginTop: 0, color: "#64748b", fontSize: "14px" }}>한 달 동안 얼마나 했고 회복은 어땠는지 한눈에 확인</p>

          <div style={{ overflowX: "auto", marginTop: "10px" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #e2e8f0", textAlign: "left" }}>
                  <th style={{ padding: "12px 8px" }}>월</th>
                  <th style={{ padding: "12px 8px" }}>운동 횟수</th>
                  <th style={{ padding: "12px 8px" }}>총 세트 수</th>
                  <th style={{ padding: "12px 8px" }}>총 반복량</th>
                  <th style={{ padding: "12px 8px" }}>평균 근육통 일수</th>
                </tr>
              </thead>
              <tbody>
                {monthlySummary.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ padding: "16px 8px", color: "#64748b" }}>아직 기록이 없어.</td>
                  </tr>
                ) : (
                  monthlySummary.map((item) => (
                    <tr key={item.month} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "14px 8px", fontWeight: 700 }}>{item.month}</td>
                      <td style={{ padding: "14px 8px" }}>{item.count}회</td>
                      <td style={{ padding: "14px 8px" }}>{item.totalSets}세트</td>
                      <td style={{ padding: "14px 8px" }}>{item.totalReps}회</td>
                      <td style={{ padding: "14px 8px" }}>{item.count > 0 ? (item.sorenessTotal / item.count).toFixed(1) : "0.0"}일</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "24px", marginBottom: "24px" }}>
          <section style={{ ...cardStyle(), padding: "24px" }}>
            <h2 style={{ marginTop: 0, marginBottom: "8px" }}>운동 기록 목록</h2>
            <p style={{ marginTop: 0, color: "#64748b", fontSize: "14px" }}>운동은 당일 기록하고, 아래 카드에서 회복 전·중·완료 버튼과 회복 정보를 나중에 입력</p>
            {logs.length === 0 ? (
              <EmptyBox text="아직 운동 기록이 없어." />
            ) : (
              logs.map((log) => (
                <div key={log.id} style={{ border: "1px solid #e2e8f0", borderRadius: "18px", padding: "16px", marginTop: "12px", background: "#ffffff" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "flex-start", flexWrap: "wrap" }}>
                    <div>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
                        <span style={{ background: "#e2e8f0", color: "#334155", padding: "6px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 700 }}>{log.date}</span>
                        <span style={{ background: "#dbeafe", color: "#1d4ed8", padding: "6px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 700 }}>{log.category}</span>
                        <span style={{ ...recoveryStatusStyle(log.recoveryStatus || "회복 전"), padding: "6px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 700 }}>{log.recoveryStatus || "회복 전"}</span>
                        <span style={{ ...badgeStyle(log.nextDayState), padding: "6px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 700 }}>{log.nextDayState || "상태 미입력"}</span>
                      </div>
                      <div style={{ fontSize: "20px", fontWeight: 800 }}>{log.exercise}</div>
                    </div>
                    <button onClick={() => deleteLog(log.id)} style={buttonStyle("rose")}>삭제</button>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "10px", marginTop: "14px" }}>
                    <MetricBox title="세트" value={log.sets || "-"} />
                    <MetricBox title="반복" value={log.reps || "-"} />
                    <MetricBox title="중량" value={log.weight || "-"} />
                    <MetricBox title="근육통" value={`${log.sorenessDays || "-"}일`} />
                  </div>

                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "12px" }}>
                    <button type="button" onClick={() => setRecoveryStatus(log.id, "회복 전")} style={{ ...buttonStyle("light"), ...(log.recoveryStatus === "회복 전" || !log.recoveryStatus ? { boxShadow: "inset 0 0 0 2px #94a3b8" } : {}) }}>회복 전</button>
                    <button type="button" onClick={() => setRecoveryStatus(log.id, "회복 중")} style={{ ...buttonStyle("light"), ...(log.recoveryStatus === "회복 중" ? { boxShadow: "inset 0 0 0 2px #f59e0b" } : {}) }}>회복 중</button>
                    <button type="button" onClick={() => setRecoveryStatus(log.id, "회복 완료")} style={{ ...buttonStyle("light"), ...(log.recoveryStatus === "회복 완료" ? { boxShadow: "inset 0 0 0 2px #22c55e" } : {}) }}>회복 완료</button>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginTop: "12px" }}>
                    <div>
                      <div style={{ fontSize: "13px", color: "#64748b", fontWeight: 700, marginBottom: "6px" }}>다음날 상태</div>
                      <input
                        value={log.nextDayState || ""}
                        onChange={(e) => updateRecoveryField(log.id, "nextDayState", e.target.value)}
                        placeholder="예: 약간 뻐근 / 매우 아픔"
                        style={inputStyle()}
                      />
                    </div>
                    <div>
                      <div style={{ fontSize: "13px", color: "#64748b", fontWeight: 700, marginBottom: "6px" }}>근육통이 사라진 일수</div>
                      <input
                        value={log.sorenessDays || ""}
                        onChange={(e) => updateRecoveryField(log.id, "sorenessDays", e.target.value)}
                        placeholder="예: 2"
                        style={inputStyle()}
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: "12px", color: "#475569", fontSize: "14px", lineHeight: 1.6 }}>
                    <strong>메모:</strong> {log.memo || "-"}
                  </div>
                </div>
              ))
            )}
          </section>

          <section style={{ ...cardStyle(), padding: "24px" }}>
            <h2 style={{ marginTop: 0, marginBottom: "8px" }}>자주 한 운동</h2>
            <p style={{ marginTop: 0, color: "#64748b", fontSize: "14px" }}>반복적으로 많이 기록한 운동</p>
            {exerciseFrequency.length === 0 ? (
              <EmptyBox text="아직 통계가 없어." />
            ) : (
              exerciseFrequency.map(([name, count], index) => (
                <div key={name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 14px", borderRadius: "16px", background: index === 0 ? "#eff6ff" : "#f8fafc", marginTop: "10px", border: "1px solid #e2e8f0" }}>
                  <div>
                    <div style={{ fontSize: "12px", color: "#64748b" }}>TOP {index + 1}</div>
                    <div style={{ fontWeight: 800 }}>{name}</div>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: "18px" }}>{count}회</div>
                </div>
              ))
            )}
          </section>
        </div>

        <section style={{ ...cardStyle(), padding: "24px" }}>
          <h2 style={{ marginTop: 0, marginBottom: "8px" }}>몸 상태 사진 기록</h2>
          <p style={{ marginTop: 0, color: "#64748b", fontSize: "14px" }}>날짜별로 사진을 쌓아두고 체형 변화를 비교</p>
          {photos.length === 0 ? (
            <EmptyBox text="아직 사진 기록이 없어." />
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", marginTop: "14px" }}>
              {photos.map((photo) => (
                <div key={photo.id} style={{ border: "1px solid #e2e8f0", borderRadius: "20px", overflow: "hidden", background: "white" }}>
                  <img src={photo.imageData} alt={photo.label || photo.date} style={{ width: "100%", maxHeight: "520px", objectFit: "contain", background: "#f8fafc" }} />
                  <div style={{ padding: "14px" }}>
                    <div style={{ fontSize: "13px", color: "#64748b" }}>{photo.date}</div>
                    <div style={{ fontWeight: 800, fontSize: "18px", marginTop: "4px" }}>{photo.label || "몸 상태 기록"}</div>
                    <div style={{ marginTop: "8px", color: "#475569", fontSize: "14px" }}>{photo.note || "-"}</div>
                    <button onClick={() => deletePhoto(photo.id)} style={{ ...buttonStyle("rose"), marginTop: "12px" }}>삭제</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatCard({ title, value, sub }) {
  return (
    <div style={{ ...cardStyle(), padding: "20px" }}>
      <div style={{ color: "#64748b", fontSize: "13px", fontWeight: 700 }}>{title}</div>
      <div style={{ fontSize: "30px", fontWeight: 900, marginTop: "10px", lineHeight: 1.1 }}>{value}</div>
      <div style={{ marginTop: "8px", color: "#64748b", fontSize: "14px" }}>{sub}</div>
    </div>
  );
}

function MetricBox({ title, value }) {
  return (
    <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "16px", padding: "12px" }}>
      <div style={{ fontSize: "12px", color: "#64748b", fontWeight: 700 }}>{title}</div>
      <div style={{ fontSize: "18px", fontWeight: 800, marginTop: "4px" }}>{value}</div>
    </div>
  );
}

function EmptyBox({ text }) {
  return (
    <div style={{ padding: "18px", borderRadius: "16px", border: "1px dashed #cbd5e1", background: "#f8fafc", color: "#64748b" }}>
      {text}
    </div>
  );
}
