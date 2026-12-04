import { useEffect, useState } from "react";
import Header from "../components/Header";
import api from "../api";
import "./Admin.css";

const EMPTY_Q = { quizKey: "", question: "", option1: "", option2: "", option3: "", option4: "", correctAnswer: "" };
const label = { color: "white", display: "block", marginBottom: 5 };

// Teacher-only page (route is wrapped in <ProtectedRoute roles={["teacher"]}>, and every
// /api/teacher/* endpoint checks the role again on the server).
export default function Teacher() {
  const [topics, setTopics] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [qForm, setQForm] = useState(EMPTY_Q);
  const [tForm, setTForm] = useState({ quizKey: "", title: "", description: "", durationMinutes: 10 });
  const [qMsg, setQMsg] = useState({ text: "", color: "" });
  const [tMsg, setTMsg] = useState({ text: "", color: "" });

  async function loadAll() {
    const [t, q] = await Promise.all([api.get("/teacher/topics"), api.get("/teacher/questions")]);
    setTopics(t.data.topics);
    setQuestions(q.data.questions);
  }

  useEffect(() => {
    loadAll().catch(() => setQMsg({ text: "ডেটা লোড করা যায়নি।", color: "#ff6b6b" }));
  }, []);

  async function handleAddQuestion(e) {
    e.preventDefault();
    try {
      const res = await api.post("/teacher/questions", qForm);
      setQMsg({ text: res.data.message, color: "limegreen" });
      setQForm({ ...EMPTY_Q, quizKey: qForm.quizKey });
      loadAll();
    } catch (err) {
      setQMsg({ text: err.response?.data?.message || "ত্রুটি হয়েছে!", color: "#ff6b6b" });
    }
  }

  async function handleAddTopic(e) {
    e.preventDefault();
    try {
      await api.post("/teacher/topics", tForm);
      setTMsg({ text: "Topic তৈরি হয়েছে!", color: "limegreen" });
      setTForm({ quizKey: "", title: "", description: "", durationMinutes: 10 });
      loadAll();
    } catch (err) {
      setTMsg({ text: err.response?.data?.message || "ত্রুটি হয়েছে!", color: "#ff6b6b" });
    }
  }

  async function handleToggleTopic(t) {
    await api.put(`/teacher/topics/${encodeURIComponent(t.quizKey)}`, { active: !t.active });
    loadAll();
  }

  async function handleDelete(id) {
    if (!confirm("এই প্রশ্নটা মুছে ফেলতে চাও?")) return;
    try {
      await api.delete(`/teacher/questions/${id}`);
      loadAll();
    } catch (err) {
      alert(err.response?.data?.message || "ত্রুটি হয়েছে!");
    }
  }

  const grouped = questions.reduce((acc, q) => {
    (acc[q.quizKey] = acc[q.quizKey] || []).push(q);
    return acc;
  }, {});

  return (
    <>
      <Header />
      <section className="account">
        <div className="form-box" style={{ maxWidth: 700 }}>
          <h2>Teacher Panel</h2>

          <h3 style={{ color: "white", margin: "15px 0" }}>Topics</h3>
          <div style={{ textAlign: "left" }}>
            {topics.map((t) => (
              <div key={t.quizKey} style={{ background: "#081b29", padding: 10, borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ color: "#ddd", fontSize: 14 }}>
                  {t.title} <small style={{ color: "#00abf0" }}>({t.quizKey})</small>
                  {!t.active && <small style={{ color: "#ffb703" }}> — hidden</small>}
                </span>
                <button type="button" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => handleToggleTopic(t)}>
                  {t.active ? "Hide" : "Show"}
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddTopic} style={{ marginTop: 15 }}>
            <label style={label} htmlFor="t-key">Topic key (e.g. python):</label>
            <input id="t-key" required style={{ marginBottom: 10 }} value={tForm.quizKey} onChange={(e) => setTForm({ ...tForm, quizKey: e.target.value })} />
            <label style={label} htmlFor="t-title">Title:</label>
            <input id="t-title" required style={{ marginBottom: 10 }} value={tForm.title} onChange={(e) => setTForm({ ...tForm, title: e.target.value })} />
            <label style={label} htmlFor="t-desc">Description:</label>
            <input id="t-desc" style={{ marginBottom: 10 }} value={tForm.description} onChange={(e) => setTForm({ ...tForm, description: e.target.value })} />
            <label style={label} htmlFor="t-dur">Duration (minutes):</label>
            <input id="t-dur" type="number" min="1" style={{ marginBottom: 10 }} value={tForm.durationMinutes} onChange={(e) => setTForm({ ...tForm, durationMinutes: e.target.value })} />
            <button type="submit">Add Topic</button>
            <p style={{ marginTop: 10, fontSize: 14, fontWeight: "bold", color: tMsg.color }}>{tMsg.text}</p>
          </form>

          <hr style={{ margin: "30px 0", borderColor: "#00abf0" }} />

          <h3 style={{ color: "white", marginBottom: 15 }}>নতুন প্রশ্ন যোগ করো</h3>
          <form onSubmit={handleAddQuestion}>
            <label style={label} htmlFor="q-key">Topic / Chapter Code:</label>
            <input id="q-key" required list="topic-keys" style={{ marginBottom: 10 }} value={qForm.quizKey} onChange={(e) => setQForm({ ...qForm, quizKey: e.target.value })} />
            <datalist id="topic-keys">
              {topics.map((t) => <option key={t.quizKey} value={t.quizKey} />)}
            </datalist>

            <label style={label} htmlFor="q-text">প্রশ্ন:</label>
            <input id="q-text" required style={{ marginBottom: 10 }} value={qForm.question} onChange={(e) => setQForm({ ...qForm, question: e.target.value })} />

            {[1, 2, 3, 4].map((n) => (
              <div key={n}>
                <label style={label} htmlFor={`q-opt${n}`}>Option {n}:</label>
                <input id={`q-opt${n}`} required style={{ marginBottom: 10 }} value={qForm[`option${n}`]} onChange={(e) => setQForm({ ...qForm, [`option${n}`]: e.target.value })} />
              </div>
            ))}

            <label style={label} htmlFor="q-correct">সঠিক Answer (উপরের ৪টার একটা হুবহু কপি করো):</label>
            <input id="q-correct" required style={{ marginBottom: 10 }} value={qForm.correctAnswer} onChange={(e) => setQForm({ ...qForm, correctAnswer: e.target.value })} />

            <button type="submit">প্রশ্ন যোগ করো</button>
            <p role="status" style={{ marginTop: 10, fontSize: 14, fontWeight: "bold", color: qMsg.color }}>{qMsg.text}</p>
          </form>

          <hr style={{ margin: "30px 0", borderColor: "#00abf0" }} />

          <h3 style={{ color: "white", marginBottom: 15 }}>সব প্রশ্ন (Topic অনুযায়ী)</h3>
          <div style={{ textAlign: "left", maxHeight: 400, overflowY: "auto" }}>
            {Object.entries(grouped).map(([key, qs]) => (
              <div key={key}>
                <h4 style={{ color: "#00abf0", marginTop: 15 }}>{key}</h4>
                {qs.map((q) => (
                  <div key={q._id} style={{ background: "#081b29", padding: 10, borderRadius: 8, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ color: "#ddd", fontSize: 14 }}>
                      {q.question}
                      <br /><small style={{ color: "#0f0" }}>সঠিক: {q.correctAnswer}</small>
                    </span>
                    <button type="button" style={{ background: "#e74c3c", color: "white", padding: "6px 12px", fontSize: 12 }} onClick={() => handleDelete(q._id)}>
                      মুছো
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}