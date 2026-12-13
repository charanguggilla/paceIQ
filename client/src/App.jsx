import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity, CalendarDays, CircleUserRound, LogOut, Plus,
  Target, TrendingUp, Trophy, Trash2, Pencil, X, LoaderCircle
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip
} from "recharts";
import { apiRequest } from "./api.js";

const blankForm = () => ({
  date: new Date().toISOString().slice(0, 10),
  sessionType: "Practice",
  oversCompleted: 4,
  ballsInOver: 0,
  runsConceded: 20,
  wickets: 1,
  intensity: "Medium",
  fatigue: 5,
  notes: ""
});

function ballsOf(session) {
  return Number(session.oversCompleted) * 6 + Number(session.ballsInOver);
}
function oversText(balls) {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}
function StatCard({ icon: Icon, label, value, detail }) {
  return (
    <article className="stat-card">
      <div className="stat-top"><span>{label}</span><Icon size={18} /></div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", bowlingStyle: "Right-arm fast" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const result = await apiRequest(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(form)
      });
      localStorage.setItem("paceiq_token", result.token);
      localStorage.setItem("paceiq_user", JSON.stringify(result.user));
      onAuth(result.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="brand-mark">P<span>IQ</span></div>
        <p className="eyebrow">CRICKET PERFORMANCE INTELLIGENCE</p>
        <h1>{mode === "login" ? "Welcome back." : "Create your player account."}</h1>
        <p className="muted">Track every spell. Understand your workload. Improve with purpose.</p>
        {error && <div className="alert">{error}</div>}
        <form onSubmit={submit} className="form-stack">
          {mode === "register" && <>
            <label>Full name<input name="name" value={form.name} onChange={update} minLength="2" required /></label>
            <label>Bowling style
              <select name="bowlingStyle" value={form.bowlingStyle} onChange={update}>
                <option>Right-arm fast</option><option>Left-arm fast</option>
                <option>Right-arm medium</option><option>Left-arm medium</option><option>Other</option>
              </select>
            </label>
          </>}
          <label>Email address<input type="email" name="email" value={form.email} onChange={update} required /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={update} minLength="8" required /></label>
          <button className="primary-btn" disabled={busy}>
            {busy ? <LoaderCircle className="spin" size={17} /> : null}
            {mode === "login" ? "Sign in" : "Create account"}
          </button>
        </form>
        <p className="auth-switch">
          {mode === "login" ? "New to PaceIQ?" : "Already registered?"}
          <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
            {mode === "login" ? "Create account" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("paceiq_user") || "null"); }
    catch { return null; }
  });
  const [sessions, setSessions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [sessionData, summaryData] = await Promise.all([
        apiRequest("/sessions"),
        apiRequest("/analytics/summary")
      ]);
      setSessions(sessionData);
      setSummary(summaryData);
    } catch (err) {
      setError(err.message);
      if (err.message.toLowerCase().includes("token") || err.message.toLowerCase().includes("authentication")) {
        logout();
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  function logout() {
    localStorage.removeItem("paceiq_token");
    localStorage.removeItem("paceiq_user");
    setUser(null);
    setSessions([]);
    setSummary(null);
  }

  function updateForm(e) {
    const { name, value } = e.target;
    setForm((old) => ({
      ...old,
      [name]: ["oversCompleted", "ballsInOver", "runsConceded", "wickets", "fatigue"].includes(name)
        ? Number(value) : value
    }));
  }

  function startEdit(session) {
    setEditingId(session._id);
    setForm({
      date: new Date(session.date).toISOString().slice(0, 10),
      sessionType: session.sessionType,
      oversCompleted: session.oversCompleted,
      ballsInOver: session.ballsInOver,
      runsConceded: session.runsConceded,
      wickets: session.wickets,
      intensity: session.intensity,
      fatigue: session.fatigue,
      notes: session.notes || ""
    });
    setShowForm(true);
  }

  async function submitSession(e) {
    e.preventDefault();
    setError("");
    try {
      const path = editingId ? `/sessions/${editingId}` : "/sessions";
      await apiRequest(path, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(form)
      });
      setShowForm(false);
      setEditingId(null);
      setForm(blankForm());
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteSession(id) {
    if (!window.confirm("Delete this bowling session?")) return;
    try {
      await apiRequest(`/sessions/${id}`, { method: "DELETE" });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  const chartData = useMemo(() => [...sessions].slice(0, 10).reverse().map((s) => ({
    date: new Date(s.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    overs: ballsOf(s) / 6,
    wickets: s.wickets,
    economy: ballsOf(s) ? Number((s.runsConceded * 6 / ballsOf(s)).toFixed(2)) : 0
  })), [sessions]);

  if (!user) return <AuthScreen onAuth={setUser} />;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-mark">P<span>IQ</span></div>
        <div className="side-label">WORKSPACE</div>
        <div className="nav-item active"><Activity size={18} /> Overview</div>
        <div className="nav-item"><Target size={18} /> Bowling sessions</div>
        <div className="side-bottom">
          <div className="user-mini"><CircleUserRound size={20} /><span>{user.name}</span></div>
          <button className="logout-btn" onClick={logout}><LogOut size={17} /> Sign out</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div><p className="eyebrow">PLAYER WORKSPACE</p><h1>Bowling overview</h1></div>
          <div className="profile-chip"><span className="online-dot" /> {user.bowlingStyle || "Fast bowler"}</div>
        </header>

        {error && <div className="alert">{error}</div>}

        <section className="welcome-row">
          <div><h2>Keep building, {user.name.split(" ")[0]}.</h2><p>Consistency is built one session at a time.</p></div>
          <button className="primary-btn add-btn" onClick={() => { setEditingId(null); setForm(blankForm()); setShowForm(true); }}>
            <Plus size={18} /> Log session
          </button>
        </section>

        <section className="stats-grid">
          <StatCard icon={Activity} label="Bowling workload" value={summary?.oversDisplay ?? "0.0"} detail="Total overs recorded" />
          <StatCard icon={Trophy} label="Wickets" value={summary?.totalWickets ?? 0} detail="Across recorded sessions" />
          <StatCard icon={TrendingUp} label="Economy rate" value={Number(summary?.economy ?? 0).toFixed(2)} detail="Runs per six legal balls" />
          <StatCard icon={Target} label="Bowling average" value={summary?.bowlingAverage ?? "—"} detail="Runs per wicket" />
        </section>

        <section className="dashboard-grid">
          <article className="panel chart-panel">
            <div className="panel-heading"><div><h3>Session trends</h3><p>Overs bowled across recent sessions</p></div><span className="panel-icon"><TrendingUp size={18}/></span></div>
            <div className="chart-area">
              {chartData.length ? <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs><linearGradient id="oversFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#48d6a2" stopOpacity={0.35}/><stop offset="100%" stopColor="#48d6a2" stopOpacity={0}/></linearGradient></defs>
                  <CartesianGrid stroke="#26364b" vertical={false}/>
                  <XAxis dataKey="date" stroke="#8293a7" tickLine={false} axisLine={false}/>
                  <YAxis stroke="#8293a7" tickLine={false} axisLine={false}/>
                  <Tooltip contentStyle={{ background: "#121e2e", border: "1px solid #34465d", borderRadius: 10 }}/>
                  <Area type="monotone" dataKey="overs" name="Overs" stroke="#48d6a2" fill="url(#oversFill)" strokeWidth={2.5}/>
                </AreaChart>
              </ResponsiveContainer> : <div className="empty-chart"><TrendingUp size={30}/><span>Your session trends will appear here.</span></div>}
            </div>
          </article>

          <article className="panel insight-panel">
            <div className="panel-heading"><div><h3>Workload snapshot</h3><p>Based on your recorded sessions</p></div><Activity size={18}/></div>
            <div className="insight-number">{summary?.averageFatigue ?? "—"}<small>/ 10</small></div>
            <p className="muted">Average self-reported fatigue</p>
            <div className="insight-row"><span>Total sessions</span><strong>{summary?.sessionCount ?? 0}</strong></div>
            <div className="insight-row"><span>Runs conceded</span><strong>{summary?.totalRuns ?? 0}</strong></div>
            <div className="insight-row"><span>Bowling strike rate</span><strong>{summary?.bowlingStrikeRate ?? "—"}</strong></div>
            <p className="disclaimer">Tracking information only; not a medical assessment or injury prediction.</p>
          </article>
        </section>

        <section className="panel sessions-panel">
          <div className="panel-heading"><div><h3>Recent sessions</h3><p>Your latest bowling records</p></div><CalendarDays size={19}/></div>
          {loading ? <div className="empty-state">Loading your sessions…</div> :
            sessions.length === 0 ? <div className="empty-state">No sessions recorded yet. Log your first bowling session.</div> :
            <div className="table-wrap"><table><thead><tr><th>Date</th><th>Type</th><th>Overs</th><th>Runs</th><th>Wickets</th><th>Intensity</th><th>Actions</th></tr></thead>
              <tbody>{sessions.map((s) => <tr key={s._id}>
                <td>{new Date(s.date).toLocaleDateString()}</td><td>{s.sessionType}</td>
                <td>{oversText(ballsOf(s))}</td><td>{s.runsConceded}</td><td>{s.wickets}</td>
                <td><span className={`pill ${s.intensity.toLowerCase()}`}>{s.intensity}</span></td>
                <td className="actions"><button title="Edit" onClick={() => startEdit(s)}><Pencil size={15}/></button><button title="Delete" onClick={() => deleteSession(s._id)}><Trash2 size={15}/></button></td>
              </tr>)}</tbody></table></div>}
        </section>
        <footer className="footer">PACEIQ <span>·</span> TRAIN SMART. BOWL BETTER.</footer>
      </main>

      {showForm && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
        <div className="modal">
          <div className="modal-title"><div><p className="eyebrow">PLAYER LOG</p><h2>{editingId ? "Edit bowling session" : "Record a session"}</h2></div><button className="icon-btn" onClick={() => setShowForm(false)}><X/></button></div>
          <form onSubmit={submitSession} className="form-grid">
            <label>Date<input type="date" name="date" value={form.date} onChange={updateForm} required/></label>
            <label>Session type<select name="sessionType" value={form.sessionType} onChange={updateForm}><option>Practice</option><option>Match</option><option>Gym</option><option>Other</option></select></label>
            <label>Completed overs<input type="number" name="oversCompleted" min="0" max="100" value={form.oversCompleted} onChange={updateForm} required/></label>
            <label>Additional legal balls<input type="number" name="ballsInOver" min="0" max="5" value={form.ballsInOver} onChange={updateForm} required/></label>
            <label>Runs conceded<input type="number" name="runsConceded" min="0" max="1000" value={form.runsConceded} onChange={updateForm} required/></label>
            <label>Wickets<input type="number" name="wickets" min="0" max="10" value={form.wickets} onChange={updateForm} required/></label>
            <label>Intensity<select name="intensity" value={form.intensity} onChange={updateForm}><option>Low</option><option>Medium</option><option>High</option></select></label>
            <label>Fatigue (1–10)<input type="number" name="fatigue" min="1" max="10" value={form.fatigue} onChange={updateForm} required/></label>
            <label className="full-field">Notes<textarea name="notes" maxLength="500" value={form.notes} onChange={updateForm} placeholder="Line, length, conditions, how you felt…"/></label>
            <div className="modal-actions full-field"><button type="button" className="secondary-btn" onClick={() => setShowForm(false)}>Cancel</button><button className="primary-btn">{editingId ? "Save changes" : "Save session"}</button></div>
          </form>
        </div>
      </div>}
    </div>
  );
}
