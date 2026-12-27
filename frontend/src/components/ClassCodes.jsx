import { useEffect, useState } from "react";
import { THEMES } from "../gameLogic";
import { sfx } from "../sounds";
import { toast } from "sonner";
import { GraduationCap, Copy, Users } from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CLASS_CODES_ENABLED = false; // hidden until classroom safety is figured out (Round 31 change)

export function ClassCodes() {
  const [mine, setMine] = useState(null); // {code, class_name} teacher's own
  const [joined, setJoined] = useState(null); // {code, class_name, teacher_name, members}
  const [joinInput, setJoinInput] = useState("");
  const [className, setClassName] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => {
    fetch(`${API}/classcode/mine`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then(setMine)
      .catch(() => {});
    fetch(`${API}/classcode/members`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setJoined(d && d.code ? d : null))
      .catch(() => {});
  };

  useEffect(load, []);

  const createCode = async () => {
    if (!className.trim()) { toast.error("Give your class a name first!"); return; }
    setBusy(true);
    sfx.click();
    const res = await fetch(`${API}/classcode/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ teacher_name: "Teacher", class_name: className.trim() }),
    }).catch(() => null);
    setBusy(false);
    if (res && res.ok) {
      const d = await res.json();
      setMine(d);
      sfx.win();
      toast.success(`Class code ${d.code} created! Share it with your class.`);
    } else {
      toast.error("Could not create a class code — try again!");
    }
  };

  const joinCode = async () => {
    if (joinInput.trim().length < 6) { toast.error("Class codes have 6 letters/numbers"); return; }
    setBusy(true);
    sfx.click();
    const res = await fetch(`${API}/classcode/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ code: joinInput.trim() }),
    }).catch(() => null);
    setBusy(false);
    if (res && res.ok) {
      const d = await res.json();
      sfx.win();
      toast.success(`Welcome to ${d.class_name}! 🎒`);
      setJoinInput("");
      load();
    } else {
      const err = res ? await res.json().catch(() => ({})) : {};
      toast.error(err.detail || "That class code didn't work — check it with your teacher");
    }
  };

  if (!CLASS_CODES_ENABLED) return null;

  return (
    <div className="border-[3px] border-slate-900 rounded-3xl bg-white p-6 sm:p-8 shadow-[0_8px_0_0_rgba(15,23,42,0.9)] mb-8" data-testid="class-codes-card">
      <div className="flex items-center gap-3 mb-1">
        <GraduationCap size={24} className="text-emerald-600" />
        <h3 className="font-display font-bold text-xl">Class Codes</h3>
      </div>
      <p className="text-sm font-semibold text-slate-500 mb-4">Teachers create a code, kids join the class — then challenge classmates to play kids worldwide together!</p>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="border-[3px] border-slate-900 rounded-2xl bg-emerald-50 p-4" data-testid="teacher-code-panel">
          <div className="font-display font-bold mb-2">🏫 I'm a teacher</div>
          {mine?.code ? (
            <>
              <div className="flex items-center gap-2 bg-white border-[3px] border-slate-900 rounded-xl px-4 py-2.5">
                <span className="font-mono-micro font-extrabold text-2xl tracking-widest" data-testid="my-class-code">{mine.code}</span>
                <button
                  data-testid="copy-class-code"
                  onClick={() => { navigator.clipboard?.writeText(mine.code); toast.success("Class code copied!"); }}
                  className="toy-btn rounded-lg bg-emerald-400 p-2 ml-auto"
                >
                  <Copy size={14} />
                </button>
              </div>
              <p className="text-xs font-semibold text-slate-500 mt-2">{mine.class_name} · share this code with your class. Making a new code replaces this one.</p>
            </>
          ) : (
            <>
              <input
                data-testid="class-name-input"
                value={className}
                onChange={(e) => setClassName(e.target.value.slice(0, 40))}
                placeholder="Class name (e.g. Room 4 Eagles)"
                className="w-full border-[3px] border-slate-900 rounded-xl px-4 py-2.5 font-bold text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-emerald-300 mb-2"
              />
              <button data-testid="create-class-code-button" onClick={createCode} disabled={busy} className="toy-btn rounded-xl bg-emerald-400 px-5 py-2.5 font-display font-bold w-full hover:bg-slate-900 hover:text-white">
                {busy ? "Creating..." : "Create class code"}
              </button>
            </>
          )}
        </div>

        <div className="border-[3px] border-slate-900 rounded-2xl bg-sky-50 p-4" data-testid="join-class-panel">
          <div className="font-display font-bold mb-2">🎒 I'm a student</div>
          {joined ? (
            <>
              <div className="bg-white border-[3px] border-slate-900 rounded-xl px-4 py-2.5 font-display font-bold" data-testid="joined-class-name">
                {joined.class_name} <span className="text-xs font-semibold text-slate-500">· by {joined.teacher_name} · code {joined.code}</span>
              </div>
              <div className="flex items-center gap-2 mt-3 text-sm font-bold text-slate-600">
                <Users size={16} /> {joined.members?.length || 0} classmate{(joined.members?.length || 0) === 1 ? "" : "s"}
              </div>
              <div className="flex flex-wrap gap-2 mt-2" data-testid="class-members-list">
                {(joined.members || []).map((m) => (
                  <span key={m.user_id} className="inline-flex items-center gap-1.5 bg-white border-2 border-slate-900 rounded-xl px-2.5 py-1 text-xs font-bold" data-testid={`class-member-${m.user_id}`}>
                    <span className={`w-2 h-2 rounded-full ${m.online ? "bg-emerald-500" : "bg-slate-300"}`} />
                    {m.avatar} {m.name} {m.country}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <>
              <input
                data-testid="join-class-input"
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value.toUpperCase().slice(0, 6))}
                placeholder="Class code (e.g. A1B2C3)"
                className="w-full border-[3px] border-slate-900 rounded-xl px-4 py-2.5 font-mono-micro font-bold text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-sky-300 mb-2"
              />
              <button data-testid="join-class-button" onClick={joinCode} disabled={busy} className="toy-btn rounded-xl bg-sky-300 px-5 py-2.5 font-display font-bold w-full hover:bg-slate-900 hover:text-white">
                {busy ? "Joining..." : "Join my class"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
