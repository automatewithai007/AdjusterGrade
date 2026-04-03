import { useState, useEffect } from "react";


/* ─── GPA System ─────────────────────────────────────────────────────────────
   100-point college scale: numeric scores 0–4.0 map to letter grades A–F
   Input scores are collected 0–4 (replacing old 1–5 stars)
   A = 3.7–4.0 | B = 3.0–3.69 | C = 2.0–2.99 | D = 1.0–1.99 | F = 0–0.99
──────────────────────────────────────────────────────────────────────────── */
function toGrade(score) {
  if (score >= 97) return "A+";
  if (score >= 93) return "A";
  if (score >= 90) return "A-";
  if (score >= 87) return "B+";
  if (score >= 83) return "B";
  if (score >= 80) return "B-";
  if (score >= 77) return "C+";
  if (score >= 73) return "C";
  if (score >= 70) return "C-";
  if (score >= 67) return "D+";
  if (score >= 63) return "D";
  if (score >= 60) return "D-";
  return "F";
}
function gradeColor(grade) {
  const g = grade[0];
  if (g === "A") return "#16A34A";
  if (g === "B") return "#2563EB";
  if (g === "C") return "#D97706";
  if (g === "D") return "#EA580C";
  return "#DC2626";
}
function gradeDesc(grade) {
  const g = grade[0];
  if (g === "A") return "Excellent";
  if (g === "B") return "Good";
  if (g === "C") return "Average";
  if (g === "D") return "Below Average";
  return "Failing";
}
// Convert old 1-5 star to 0-4 GPA
// Mean of array
const mean = arr => arr.length ? arr.reduce((a,b)=>a+b,0)/arr.length : 0;

/* ─── Static Data ────────────────────────────────────────────────────────── */
const COMPANIES = [
  "State Farm","Allstate","Progressive","GEICO","Liberty Mutual","USAA",
  "Farmers","Nationwide","Travelers","American Family","Chubb","Hartford",
  "Auto-Owners","Erie Insurance","MetLife",
];
const STATES = [
  "Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut",
  "Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa",
  "Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan",
  "Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada",
  "New Hampshire","New Jersey","New Mexico","New York","North Carolina",
  "North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island",
  "South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont",
  "Virginia","Washington","West Virginia","Wisconsin","Wyoming",
];
const CLAIM_TYPES = ["Home","Auto","Commercial","Flood","Total Loss","Life","Disability","Workers Comp"];
const CAT_LABELS = ["Communication","Fairness","Timeliness","Settlement Accuracy","Professionalism"];
const CAT_KEYS   = ["communication","fairness","timeliness","settlement","professionalism"];

// Seed data: overall stored as GPA 0-4
const SEED = [
  {
    id:"a1", name:"Marcus Webb", company:"State Farm",
    states:["Texas","Oklahoma","Louisiana"],
    claimTypes:["Home","Auto"], score:23, totalReviews:47,
    dateAdded:"2023-06-12", flagged:true,
    reviews:[
      { id:"r1", author:"T. Johnson", date:"2024-11-03",
        overall:0.5, communication:0.5, fairness:0.5, timeliness:1.0, settlement:0.5, professionalism:1.0,
        text:"Absolute nightmare. Denied my claim within 48 hours with zero site inspection. Refused to answer calls for three weeks. When he finally responded, he offered 40% of my contractor's estimate with no explanation whatsoever. I had to hire a public adjuster just to get a response.",
        helpful:22, verified:true },
      { id:"r2", author:"Priya M.", date:"2024-09-15",
        overall:1.0, communication:1.0, fairness:0.5, timeliness:0.5, settlement:1.0, professionalism:1.0,
        text:"Delayed my home claim for four months. Every time I called, I got voicemail. My roof damage spread to the interior walls because of the delay. Would not recommend to anyone dealing with a serious claim.",
        helpful:18, verified:true },
      { id:"r3", author:"D. Crawford", date:"2024-07-20",
        overall:0.5, communication:0.5, fairness:0.5, timeliness:0.5, settlement:0.5, professionalism:0.5,
        text:"Worst experience of my life during an already terrible time. Lost everything in a flood and this adjuster low-balled every single line item. Eventually had to go to formal appraisal to get a fair settlement.",
        helpful:31, verified:true },
    ],
  },
  {
    id:"a2", name:"Sandra Ortega", company:"USAA",
    states:["Virginia","Maryland","North Carolina"],
    claimTypes:["Auto","Home","Commercial"], score:96, totalReviews:89,
    dateAdded:"2022-03-08", flagged:false,
    reviews:[
      { id:"r4", author:"Lt. Kevin R.", date:"2024-12-01",
        overall:4.0, communication:4.0, fairness:4.0, timeliness:4.0, settlement:4.0, professionalism:4.0,
        text:"Sandra was exceptional from start to finish. I was deployed overseas when my car was totaled — she coordinated everything with my spouse, kept us informed at every step, and settled the claim quickly and fairly. This is exactly how the process should work.",
        helpful:45, verified:true },
      { id:"r5", author:"M. Peterson", date:"2024-10-22",
        overall:3.0, communication:4.0, fairness:3.0, timeliness:4.0, settlement:3.0, professionalism:4.0,
        text:"Very professional and responsive. Settled my claim in under two weeks. The initial estimate was slightly low, but she adjusted it promptly once I provided contractor quotes. Great experience overall.",
        helpful:12, verified:true },
    ],
  },
  {
    id:"a3", name:"Derek Holloway", company:"Allstate",
    states:["Florida","Georgia","South Carolina"],
    claimTypes:["Home","Flood","Total Loss"], score:38, totalReviews:63,
    dateAdded:"2023-01-19", flagged:true,
    reviews:[
      { id:"r6", author:"Rosa L.", date:"2024-08-14",
        overall:1.0, communication:1.0, fairness:1.0, timeliness:2.0, settlement:1.0, professionalism:2.0,
        text:"Took weeks to get a response after Hurricane Ian damage. When he finally came out, he rushed through the inspection in under 20 minutes for a house with major structural issues. His estimate was completely disconnected from what three licensed contractors quoted.",
        helpful:29, verified:true },
    ],
  },
  {
    id:"a4", name:"Christine Park", company:"Progressive",
    states:["California","Nevada","Oregon","Washington"],
    claimTypes:["Auto","Total Loss"], score:87, totalReviews:112,
    dateAdded:"2021-11-04", flagged:false,
    reviews:[
      { id:"r7", author:"A. Nguyen", date:"2024-11-28",
        overall:3.0, communication:3.0, fairness:3.0, timeliness:4.0, settlement:3.0, professionalism:3.0,
        text:"Christine handled my total loss claim quickly and fairly. She walked me through the ACV calculation clearly and was genuinely open to discussing the comparable vehicles I found. Fully settled within 10 days — I was impressed.",
        helpful:33, verified:true },
    ],
  },
  {
    id:"a5", name:"Brian Tate", company:"Liberty Mutual",
    states:["Ohio","Michigan","Indiana","Kentucky"],
    claimTypes:["Home","Commercial"], score:74, totalReviews:34,
    dateAdded:"2023-08-27", flagged:false,
    reviews:[
      { id:"r8", author:"J. Williams", date:"2024-10-05",
        overall:2.0, communication:2.0, fairness:2.0, timeliness:1.0, settlement:2.0, professionalism:3.0,
        text:"An average experience overall. Brian was polite enough, but the process was painfully slow — six weeks to close a straightforward water damage claim. By the time it was settled, mold had developed in areas that weren't included in the original scope.",
        helpful:8, verified:true },
    ],
  },
];

function riskInfo(score, flagged) {
  if (flagged || score < 60) return { label:"⚠  High Risk",  color:"#DC2626" };
  if (score < 73)            return { label:"⚡  Moderate",   color:"#D97706" };
  return                            { label:"✓  Low Risk",   color:"#16A34A" };
}

/* ─── Theme ──────────────────────────────────────────────────────────────── */
function makeTheme(dark) {
  return {
    dark,
    bg:      dark ? "#060C18" : "#F2F5F9",
    surface: dark ? "#0D1524" : "#FFFFFF",
    card:    dark ? "#111D2E" : "#FFFFFF",
    border:  dark ? "#1C2D42" : "#DDE4EE",
    text:    dark ? "#EDF1F7" : "#0F1A2E",
    sub:     dark ? "#7A93AE" : "#5A6E88",
    muted:   dark ? "#3D5268" : "#9EB0C4",
    inp:     dark ? "#0D1524" : "#F7F9FC",
    accent:  "#1E4DB7",   // blue from logo
    green:   "#2E7D32",   // green from logo
    gold:    "#F59E0B",
  };
}

/* ─── Reusable UI ────────────────────────────────────────────────────────── */
function PrimaryBtn({ onClick, children, style, color }) {
  const bg = color || "linear-gradient(135deg,#1E4DB7,#1338A0)";
  return (
    <button onClick={onClick} style={{ background:bg, color:"#fff", border:"none", borderRadius:8, padding:"10px 22px", fontSize:14, fontWeight:600, cursor:"pointer", fontFamily:"inherit", lineHeight:1.5, letterSpacing:".01em", transition:"opacity .2s, transform .15s", ...style }}
      onMouseEnter={e=>{ e.currentTarget.style.opacity=".88"; e.currentTarget.style.transform="translateY(-1px)"; }}
      onMouseLeave={e=>{ e.currentTarget.style.opacity="1";   e.currentTarget.style.transform=""; }}>
      {children}
    </button>
  );
}
function GhostBtn({ th, onClick, children, style }) {
  return (
    <button onClick={onClick} style={{ background:"transparent", border:`1.5px solid ${th.border}`, color:th.sub, borderRadius:8, padding:"10px 20px", fontSize:14, fontWeight:500, cursor:"pointer", fontFamily:"inherit", lineHeight:1.5, transition:"border-color .2s, color .2s", ...style }}
      onMouseEnter={e=>{ e.currentTarget.style.borderColor=th.accent; e.currentTarget.style.color=th.accent; }}
      onMouseLeave={e=>{ e.currentTarget.style.borderColor=th.border; e.currentTarget.style.color=th.sub; }}>
      {children}
    </button>
  );
}
function Badge({ color, children }) {
  return <span style={{ display:"inline-flex", alignItems:"center", background:`${color}18`, color, border:`1px solid ${color}38`, borderRadius:20, padding:"3px 12px", fontSize:11, fontWeight:700, letterSpacing:".05em", whiteSpace:"nowrap" }}>{children}</span>;
}
function Tag({ accent, children }) {
  return <span style={{ display:"inline-block", background:`${accent}15`, color:accent, borderRadius:6, padding:"3px 10px", fontSize:12, fontWeight:600 }}>{children}</span>;
}
function Chip({ th, active, onClick, children }) {
  return (
    <button onClick={onClick} style={{ padding:"5px 13px", borderRadius:6, fontSize:12, fontWeight:500, border:`1.5px solid ${active?th.accent:th.border}`, background:active?th.accent+"20":"transparent", color:active?th.accent:th.sub, cursor:"pointer", fontFamily:"inherit", transition:"all .15s" }}>
      {children}
    </button>
  );
}
function Label({ th, children }) {
  return <p style={{ fontSize:11, fontWeight:700, color:th.muted, letterSpacing:".08em", textTransform:"uppercase", marginBottom:8 }}>{children}</p>;
}
function Overlay({ children, onClose }) {
  return (
    <div onClick={onClose} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.72)", backdropFilter:"blur(6px)", zIndex:1000, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }}>
      <div onClick={e=>e.stopPropagation()}>{children}</div>
    </div>
  );
}
function ModalBox({ th, children, style }) {
  return <div style={{ background:th.card, border:`1.5px solid ${th.border}`, borderRadius:16, padding:36, width:"100%", boxShadow:"0 32px 80px rgba(0,0,0,.32)", ...style }}>{children}</div>;
}
function ModalHead({ th, title, sub, onClose }) {
  return (
    <div style={{ marginBottom:24 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <h2 style={{ fontSize:22, fontWeight:700, color:th.text, letterSpacing:"-.3px", lineHeight:1.2 }}>{title}</h2>
        <button onClick={onClose} style={{ background:"none", border:"none", fontSize:22, cursor:"pointer", color:th.muted, lineHeight:1, padding:"2px 4px", marginLeft:12 }}>×</button>
      </div>
      {sub && <p style={{ fontSize:14, color:th.sub, lineHeight:1.7, marginTop:8 }}>{sub}</p>}
    </div>
  );
}

/* ─── GPA Display ────────────────────────────────────────────────────────── */
function GPABadge({ gpa, size }) {
  const grade = toGrade(gpa);
  const color = gradeColor(grade);
  const big = size === "lg";
  const med = size === "md";
  return (
    <div style={{ textAlign:"center" }}>
      <div style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:big?56:med?36:24, color, lineHeight:1, letterSpacing:"-2px" }}>{grade}</div>
      <div style={{ fontSize:big?13:11, color, fontWeight:600, letterSpacing:".04em", marginTop:4, opacity:.85 }}>{gpa}</div>
    </div>
  );
}
// 5-button emoji picker — score maps to college grade
const EMOJI_OPTS = [
  { emoji:"😞", label:"Poor",      score:30 },
  { emoji:"😐", label:"Fair",      score:68 },
  { emoji:"🙂", label:"Good",      score:80 },
  { emoji:"😊", label:"Great",     score:91 },
  { emoji:"🌟", label:"Excellent", score:99 },
];
function EmojiPicker({ value, onChange, label, th }) {
  return (
    <div style={{ marginBottom:20 }}>
      <p style={{ fontSize:14, fontWeight:600, color:th.text, marginBottom:10, lineHeight:1.4 }}>{label}</p>
      <div style={{ display:"flex", gap:8 }}>
        {EMOJI_OPTS.map(({ emoji, label:lbl, score }) => {
          const active = value === score;
          const col = gradeColor(toGrade(score));
          return (
            <button key={score} onClick={()=>onChange(score)}
              style={{ flex:1, padding:"11px 4px", borderRadius:10, cursor:"pointer",
                border:"2px solid "+(active ? col : "#1C2D42"),
                background: active ? col+"1E" : "transparent",
                display:"flex", flexDirection:"column", alignItems:"center", gap:4,
                transition:"all .15s", fontFamily:"inherit" }}
              onMouseEnter={e=>{ if(!active){ e.currentTarget.style.borderColor=col+"66"; }}}
              onMouseLeave={e=>{ if(!active){ e.currentTarget.style.borderColor="#1C2D42"; }}}>
              <span style={{ fontSize:24, lineHeight:1 }}>{emoji}</span>
              <span style={{ fontSize:11, fontWeight:700, color:active?col:"#506070", letterSpacing:".02em" }}>{lbl}</span>
              {active && <span style={{ fontSize:12, fontWeight:800, color:col }}>{toGrade(score)}</span>}
              {active && <span style={{ fontSize:10, color:col, opacity:.8 }}>{score}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}


/* ─── Modals ─────────────────────────────────────────────────────────────── */
// Simple email format validator
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function LoginModal({ th, onClose, onLogin }) {
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({ name:"", email:"", password:"" });
  const [step, setStep] = useState("form"); // "form" | "verify"
  const [code, setCode] = useState("");
  const [generatedCode] = useState(() => String(Math.floor(100000 + Math.random() * 900000)));
  const [emailError, setEmailError] = useState("");
  const inp = { display:"block", width:"100%", background:th.inp, border:"1.5px solid "+th.border, color:th.text, borderRadius:8, padding:"12px 14px", fontSize:14, lineHeight:1.5, outline:"none", fontFamily:"inherit", marginBottom:14, transition:"border-color .2s" };

  const handleSubmit = () => {
    if (!form.email || !form.password) return;
    if (!isValidEmail(form.email)) { setEmailError("Please enter a valid email address."); return; }
    setEmailError("");
    if (tab === "register") {
      // In production this would send a real email. Here we show the code in UI for demo.
      setStep("verify");
    } else {
      onLogin({ name:form.email.split("@")[0], email:form.email, emailVerified:true, reviewedAdjusters:[] }, "login");
    }
  };

  if (step === "verify") {
    return (
      <Overlay onClose={onClose}>
        <ModalBox th={th} style={{ maxWidth:420 }}>
          <ModalHead th={th} title="Verify your email" sub={"We sent a 6-digit code to "+form.email+". Enter it below to confirm your email is real."} onClose={onClose}/>
          <div style={{ background:th.inp, borderRadius:10, padding:"12px 16px", marginBottom:20, textAlign:"center" }}>
            <p style={{ fontSize:12, color:th.muted, marginBottom:4 }}>Demo verification code (would be emailed in production):</p>
            <p style={{ fontFamily:"monospace", fontSize:28, fontWeight:800, color:th.accent, letterSpacing:"6px" }}>{generatedCode}</p>
          </div>
          <input style={{...inp, textAlign:"center", fontSize:24, letterSpacing:"8px", fontFamily:"monospace"}}
            placeholder="------" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,""))}/>
          <PrimaryBtn onClick={()=>{
            if (code === generatedCode) {
              onLogin({ name:form.name||form.email.split("@")[0], email:form.email, emailVerified:true, reviewedAdjusters:[] }, "register");
            }
          }} style={{ width:"100%", padding:"13px", fontSize:15, marginBottom:12 }}>
            Confirm Email
          </PrimaryBtn>
          {code.length===6 && code!==generatedCode && (
            <p style={{ fontSize:13, color:"#EF4444", textAlign:"center" }}>Incorrect code. Please try again.</p>
          )}
          <button onClick={()=>setStep("form")} style={{ display:"block", width:"100%", textAlign:"center", background:"none", border:"none", color:th.muted, fontSize:13, cursor:"pointer", marginTop:8 }}>
            ← Back
          </button>
        </ModalBox>
      </Overlay>
    );
  }

  return (
    <Overlay onClose={onClose}>
      <ModalBox th={th} style={{ maxWidth:420 }}>
        <ModalHead th={th} title={tab==="login"?"Welcome back":"Create an account"} sub={tab==="login"?"Sign in to leave reviews and track adjusters.":"Join AdjusterGrade to protect your claim."} onClose={onClose}/>
        <div style={{ display:"flex", gap:8, marginBottom:24 }}>
          {["login","register"].map(t=>(
            <button key={t} onClick={()=>{ setTab(t); setEmailError(""); }} style={{ flex:1, padding:"10px", borderRadius:8, border:"1.5px solid "+(t===tab?th.accent:th.border), background:t===tab?th.accent+"20":"transparent", color:t===tab?th.accent:th.sub, fontWeight:600, fontSize:14, cursor:"pointer", fontFamily:"inherit" }}>
              {t==="login"?"Sign In":"Register"}
            </button>
          ))}
        </div>
        {tab==="register" && <input style={inp} placeholder="Full name" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>}
        <input style={{...inp, borderColor: emailError?"#EF4444":th.border}} type="email" placeholder="Email address" value={form.email} onChange={e=>{ setForm(f=>({...f,email:e.target.value})); setEmailError(""); }}/>
        {emailError && <p style={{ fontSize:12, color:"#EF4444", marginTop:-10, marginBottom:14 }}>{emailError}</p>}
        <input style={{...inp, marginBottom: tab==="register"?8:22}} type="password" placeholder="Password" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))}/>
        {tab==="register" && <p style={{ fontSize:13, color:th.muted, lineHeight:1.7, marginBottom:20 }}>A verification code will be sent to confirm your email before you can submit reviews.</p>}
        <PrimaryBtn onClick={handleSubmit} style={{ width:"100%", padding:"13px", fontSize:15 }}>
          {tab==="login"?"Sign In":"Continue"}
        </PrimaryBtn>
      </ModalBox>
    </Overlay>
  );
}

function AddModal({ th, companies, onClose, onAdd }) {
  const [form, setForm] = useState({ name:"", company:"", states:[], claimTypes:[] });
  const toggle = (field,val) => setForm(f=>({...f,[field]:f[field].includes(val)?f[field].filter(x=>x!==val):[...f[field],val]}));
  const inp = { display:"block", width:"100%", background:th.inp, border:`1.5px solid ${th.border}`, color:th.text, borderRadius:8, padding:"12px 14px", fontSize:14, lineHeight:1.5, outline:"none", fontFamily:"inherit", marginBottom:20 };
  return (
    <Overlay onClose={onClose}>
      <ModalBox th={th} style={{ maxWidth:540, maxHeight:"90vh", overflowY:"auto" }}>
        <ModalHead th={th} title="Add a New Adjuster" sub="Can't find an adjuster? Add their profile so the community can review them." onClose={onClose}/>
        <Label th={th}>Full Name *</Label>
        <input style={inp} placeholder="e.g. Jane Smith" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
        <Label th={th}>Insurance Company *</Label>
        <select style={inp} value={form.company} onChange={e=>setForm(f=>({...f,company:e.target.value}))}>
          <option value="">Select a company</option>
          {companies.map(c=><option key={c} value={c}>{c}</option>)}
        </select>
        <Label th={th}>States Active</Label>
        <div style={{ display:"flex", flexWrap:"wrap", gap:6, maxHeight:154, overflowY:"auto", marginBottom:20 }}>
          {STATES.map(s=><Chip key={s} th={th} active={form.states.includes(s)} onClick={()=>toggle("states",s)}>{s}</Chip>)}
        </div>
        <Label th={th}>Claim Types</Label>
        <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:28 }}>
          {CLAIM_TYPES.map(t=><Chip key={t} th={th} active={form.claimTypes.includes(t)} onClick={()=>toggle("claimTypes",t)}>{t}</Chip>)}
        </div>
        <div style={{ display:"flex", gap:12 }}>
          <GhostBtn th={th} onClick={onClose} style={{ flex:1 }}>Cancel</GhostBtn>
          <PrimaryBtn onClick={()=>{ if(!form.name.trim()||!form.company) return; onAdd({id:"a"+Date.now(),name:form.name.trim(),company:form.company,states:form.states.length?form.states:["Unknown"],claimTypes:form.claimTypes.length?form.claimTypes:["Auto"],score:0,totalReviews:0,dateAdded:new Date().toISOString().split("T")[0],flagged:false,reviews:[]}); }} style={{ flex:2 }}>Add Adjuster</PrimaryBtn>
        </div>
      </ModalBox>
    </Overlay>
  );
}

function ReviewModal({ th, adj, onClose, onSubmit }) {
  const init = { overall:null, communication:null, fairness:null, timeliness:null, settlement:null, professionalism:null, text:"" };
  const [rev, setRev] = useState(init);
  const setG = (k,v) => setRev(r=>({...r,[k]:v}));
  const allDone = CAT_KEYS.every(k=>rev[k]!==null) && rev.overall!==null;
  const finalScore = allDone ? Math.round(mean([rev.overall,...CAT_KEYS.map(k=>rev[k])])) : null;
  const finalGrade = finalScore!==null ? toGrade(finalScore) : null;
  const finalColor = finalGrade ? gradeColor(finalGrade) : null;
  return (
    <Overlay onClose={onClose}>
      <ModalBox th={th} style={{ maxWidth:520, maxHeight:"92vh", overflowY:"auto" }}>
        <ModalHead th={th} title="Write a Review" sub={"Reviewing "+adj.name+" — "+adj.company} onClose={onClose}/>

        {CAT_LABELS.map((label,i) => (
          <EmojiPicker key={CAT_KEYS[i]} value={rev[CAT_KEYS[i]]} onChange={v=>setG(CAT_KEYS[i],v)} label={label} th={th}/>
        ))}
        <EmojiPicker value={rev.overall} onChange={v=>setG("overall",v)} label="Overall Experience *" th={th}/>

        {finalScore!==null && (
          <div style={{ background:finalColor+"14", border:"1.5px solid "+finalColor+"30", borderRadius:10, padding:"14px 20px", marginBottom:20, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <div>
              <p style={{ fontSize:11, fontWeight:700, color:th.muted, letterSpacing:".06em", textTransform:"uppercase", marginBottom:4 }}>Final Grade</p>
              <p style={{ fontSize:13, color:th.sub }}>{finalScore} — {gradeDesc(finalGrade)}</p>
            </div>
            <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:44, color:finalColor, lineHeight:1, letterSpacing:"-2px" }}>{finalGrade}</p>
          </div>
        )}

        <Label th={th}>Your Experience</Label>
        <textarea value={rev.text} maxLength={2000} onChange={e=>setRev(r=>({...r,text:e.target.value}))}
          placeholder="Share the details of your claim experience. What went well or poorly? How did the adjuster communicate? Was the settlement fair?"
          style={{ width:"100%", minHeight:110, background:th.inp, border:"1.5px solid "+th.border, color:th.text, borderRadius:8, padding:"13px 15px", fontSize:14, lineHeight:1.8, outline:"none", resize:"vertical", fontFamily:"inherit", marginBottom:6 }}/>
        <p style={{ fontSize:12, color:th.muted, textAlign:"right", marginBottom:20 }}>{rev.text.length} / 2,000</p>

        <div style={{ background:th.inp, borderRadius:8, padding:"11px 15px", marginBottom:20 }}>
          <p style={{ fontSize:12, color:th.muted, lineHeight:1.7 }}>By submitting you agree to our Terms of Service. Reviews reflect your personal experience and are subject to moderation.</p>
        </div>
        <div style={{ display:"flex", gap:12 }}>
          <GhostBtn th={th} onClick={onClose} style={{ flex:1 }}>Cancel</GhostBtn>
          <PrimaryBtn onClick={()=>onSubmit(rev)} style={{ flex:2 }}>Submit Review</PrimaryBtn>
        </div>
      </ModalBox>
    </Overlay>
  );
}


function ReportModal({ th, rev, onClose, onSubmit }) {
  const REASONS = [
    "Fake or fraudulent review",
    "Harassment or hate speech",
    "Defamatory content",
    "Spam or advertising",
    "Conflict of interest",
    "Other",
  ];
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState("");
  return (
    <Overlay onClose={onClose}>
      <ModalBox th={th} style={{ maxWidth:440 }}>
        <ModalHead th={th} title="Report Review" sub="Help us keep AdjusterGrade accurate and trustworthy." onClose={onClose}/>
        <p style={{ fontSize:13, fontWeight:600, color:th.muted, letterSpacing:".04em", textTransform:"uppercase", marginBottom:10 }}>Reason for reporting</p>
        <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:20 }}>
          {REASONS.map(r => (
            <button key={r} onClick={()=>setSelected(r)}
              style={{ textAlign:"left", padding:"11px 14px", borderRadius:9, border:"1.5px solid "+(selected===r?"#EF4444":th.border), background:selected===r?"#EF444412":"transparent", color:selected===r?"#EF4444":th.text, fontSize:14, cursor:"pointer", fontFamily:"inherit", transition:"all .15s" }}>
              {selected===r ? "✓ " : ""}{r}
            </button>
          ))}
        </div>
        <p style={{ fontSize:13, fontWeight:600, color:th.muted, letterSpacing:".04em", textTransform:"uppercase", marginBottom:8 }}>Additional details (optional)</p>
        <textarea value={note} onChange={e=>setNote(e.target.value)} maxLength={500}
          placeholder="Any additional context that may help our review team..."
          style={{ width:"100%", minHeight:80, background:th.inp, border:"1.5px solid "+th.border, color:th.text, borderRadius:8, padding:"11px 14px", fontSize:14, lineHeight:1.7, outline:"none", resize:"vertical", fontFamily:"inherit", marginBottom:6 }}/>
        <p style={{ fontSize:11, color:th.muted, textAlign:"right", marginBottom:20 }}>{note.length}/500</p>
        <div style={{ display:"flex", gap:12 }}>
          <GhostBtn th={th} onClick={onClose} style={{ flex:1 }}>Cancel</GhostBtn>
          <button onClick={()=>{ if(!selected) return; onSubmit(selected); }}
            style={{ flex:2, padding:"11px", background:selected?"linear-gradient(135deg,#EF4444,#DC2626)":"#374151", color:"#fff", border:"none", borderRadius:8, fontWeight:700, fontSize:14, cursor:selected?"pointer":"not-allowed", fontFamily:"inherit", opacity:selected?1:.6, transition:"all .2s" }}>
            Submit Report
          </button>
        </div>
      </ModalBox>
    </Overlay>
  );
}

/* ─── Main App ───────────────────────────────────────────────────────────── */
export default function App() {
  const [dark,        setDark]        = useState(true);
  const [page,        setPage]        = useState("home");
  const [adjusters,   setAdjusters]   = useState(SEED);
  const [companies]                   = useState(COMPANIES);
  const [selected,    setSelected]    = useState(null);
  const [user,        setUser]        = useState(null);
  const [premium,     setPremium]     = useState(false);
  const [searchQ,     setSearchQ]     = useState("");
  const [fCompany,    setFCompany]    = useState("");
  const [fState,      setFState]      = useState("");
  const [fType,       setFType]       = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [showReview,  setShowReview]  = useState(false);
  const [showLogin,   setShowLogin]   = useState(false);
  const [showAdd,     setShowAdd]     = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [reportRev,    setReportRev]    = useState(null);
  const [toast,       setToast]       = useState(null);

  const th = makeTheme(dark);
  const fire = (msg,err) => { setToast({msg,err:!!err}); setTimeout(()=>setToast(null),3200); };
  const openProfile = adj => { setSelected(adj); setPage("profile"); setShowSuggest(false); };

  useEffect(()=>{
    if (!searchQ.trim()) { setSuggestions([]); return; }
    const q = searchQ.toLowerCase();
    setSuggestions(adjusters.filter(a=>
      a.name.toLowerCase().includes(q)||a.company.toLowerCase().includes(q)||a.states.some(s=>s.toLowerCase().includes(q))
    ).slice(0,6));
  },[searchQ,adjusters]);

  const filtered = adjusters.filter(a=>{
    const q=searchQ.toLowerCase();
    return (!q||a.name.toLowerCase().includes(q)||a.company.toLowerCase().includes(q)||a.states.some(s=>s.toLowerCase().includes(q)))
      &&(!fCompany||a.company===fCompany)&&(!fState||a.states.includes(fState))&&(!fType||a.claimTypes.includes(fType));
  });

  /* ── Search bar ────────────────────────────────────────────────────────── */
  function SearchBar({ hero }) {
    const h = hero ? 48 : 46;
    const base = { background:th.inp, border:`1.5px solid ${th.border}`, color:th.text, borderRadius:8, padding:"0 14px", fontSize:15, height:h, outline:"none", fontFamily:"inherit" };
    return (
      <div>
        <div style={{ display:"flex", gap:10, flexWrap:"wrap", justifyContent:hero?"center":"flex-start" }}>
          {!hero && (
            <div style={{ flex:"1 1 240px", position:"relative" }}>
              <span style={{ position:"absolute", left:13, top:"50%", transform:"translateY(-50%)", fontSize:16, color:th.muted, pointerEvents:"none" }}>🔍</span>
              <input style={{ ...base, paddingLeft:42, width:"100%" }}
                placeholder="Search by adjuster name, company, or state…"
                value={searchQ} onChange={e=>{ setSearchQ(e.target.value); setShowSuggest(true); }}
                onFocus={()=>setShowSuggest(true)} onBlur={()=>setTimeout(()=>setShowSuggest(false),180)}/>
            </div>
          )}
          <select style={{ ...base, flex:hero?"0 1 180px":"0 1 155px" }} value={fCompany} onChange={e=>setFCompany(e.target.value)}>
            <option value="">All Companies</option>
            {companies.map(c=><option key={c}>{c}</option>)}
          </select>
          <select style={{ ...base, flex:hero?"0 1 160px":"0 1 148px" }} value={fState} onChange={e=>setFState(e.target.value)}>
            <option value="">All States</option>
            {STATES.map(s=><option key={s}>{s}</option>)}
          </select>
          <select style={{ ...base, flex:hero?"0 1 160px":"0 1 148px" }} value={fType} onChange={e=>setFType(e.target.value)}>
            <option value="">All Types</option>
            {CLAIM_TYPES.map(t=><option key={t}>{t}</option>)}
          </select>
          <PrimaryBtn onClick={()=>setPage("search")} style={{ height:h, paddingInline:24, fontSize:15 }}>Search</PrimaryBtn>
        </div>
      </div>
    );
  }

  /* ── Adjuster Card ─────────────────────────────────────────────────────── */
  function AdjCard({ adj, delay }) {
    const hasReviews = adj.totalReviews > 0;
    const r = riskInfo(adj.score, adj.flagged);
    const grade = hasReviews ? toGrade(adj.score) : null;
    const gc = hasReviews ? gradeColor(grade) : th.muted;
    return (
      <div onClick={()=>openProfile(adj)}
        style={{ background:th.card, border:`1.5px solid ${th.border}`, borderLeft:`4px solid ${hasReviews?r.color:th.border}`, borderRadius:14, padding:24, cursor:"pointer", transition:"transform .2s, box-shadow .2s", animation:`fadeUp .4s ${delay||0}s both` }}
        onMouseEnter={e=>{ e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.boxShadow=`0 16px 48px rgba(30,77,183,.14)`; }}
        onMouseLeave={e=>{ e.currentTarget.style.transform=""; e.currentTarget.style.boxShadow=""; }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
          <div style={{ flex:1, minWidth:0 }}>
            <p style={{ fontWeight:700, fontSize:18, color:th.text, lineHeight:1.3, marginBottom:5, letterSpacing:"-.2px" }}>{adj.name}</p>
            <p style={{ fontSize:14, color:th.sub, lineHeight:1.4 }}>{adj.company}</p>
          </div>
          <div style={{ background:gc+"14", border:`1.5px solid ${gc}30`, borderRadius:10, padding:"10px 16px", textAlign:"center", marginLeft:16, flexShrink:0 }}>
            {hasReviews ? (
              <>
                <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:28, color:gc, lineHeight:1, letterSpacing:"-1px" }}>{grade}</p>
                <p style={{ fontSize:10, color:gc, fontWeight:600, marginTop:3, opacity:.85 }}>{adj.score}</p>
              </>
            ) : (
              <p style={{ fontSize:11, fontWeight:700, color:th.muted, lineHeight:1.4 }}>Not<br/>Rated</p>
            )}
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
          <Badge color={r.color}>{r.label}</Badge>
          <span style={{ fontSize:13, color:th.muted }}>·</span>
          <span style={{ fontSize:13, color:th.muted }}>{adj.totalReviews} review{adj.totalReviews!==1?"s":""}</span>
        </div>
        <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:12 }}>
          {adj.claimTypes.map(t=><Tag key={t} accent={th.accent}>{t}</Tag>)}
        </div>
        <p style={{ fontSize:13, color:th.muted, lineHeight:1.5 }}>
          {adj.states.slice(0,3).join(" · ")}{adj.states.length>3?` +${adj.states.length-3} more`:""}
        </p>
      </div>
    );
  }

  /* ── Pages ─────────────────────────────────────────────────────────────── */
  function HomePage() {
    return (
      <div>
        {/* Hero */}
        <section style={{ background:dark?"linear-gradient(160deg,#060C18 0%,#0D1828 60%,#060C18 100%)":"linear-gradient(160deg,#EEF3FB,#DDEAFF)", padding:"80px 24px 72px", textAlign:"center", position:"relative", overflow:"hidden" }}>
          <div style={{ position:"absolute", inset:0, backgroundImage:"radial-gradient(ellipse at 22% 60%, #1E4DB714 0%,transparent 52%), radial-gradient(ellipse at 80% 18%, #2E7D3210 0%,transparent 52%)", pointerEvents:"none" }}/>
          <div style={{ position:"relative", maxWidth:760, margin:"0 auto" }}>
            <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:dark?"#1C2D4266":"#DDEAFF", border:"1px solid #1E4DB740", borderRadius:24, padding:"7px 18px", marginBottom:28 }}>
              <span style={{ width:8, height:8, borderRadius:"50%", background:"#16A34A", display:"inline-block", animation:"pulse 2s infinite" }}/>
              <span style={{ fontSize:13, fontWeight:600, color:th.accent, letterSpacing:".02em" }}>Protecting Policyholders Nationwide</span>
            </div>
            <h1 style={{ fontWeight:800, fontSize:"clamp(28px,5vw,58px)", lineHeight:1.08, letterSpacing:"-2px", color:th.text, marginBottom:20 }}>
              Know Your Adjuster<br/>
              <span style={{ background:"linear-gradient(135deg,#1E4DB7,#2E7D32)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
                Before It's Too Late.
              </span>
            </h1>
            <p style={{ fontSize:18, color:th.sub, lineHeight:1.8, maxWidth:520, margin:"0 auto 36px" }}>
              Data-driven insights into adjuster performance and real claim experiences. Spot red flags and protect your claim before the process begins.
            </p>
            <div style={{ maxWidth:720, margin:"0 auto" }}><SearchBar hero/></div>
            <button onClick={()=>setShowAdd(true)} style={{ marginTop:16, background:"none", border:"none", color:th.muted, fontSize:14, cursor:"pointer", textDecoration:"underline", fontFamily:"inherit", lineHeight:2 }}>
              Adjuster not listed? Add them →
            </button>
          </div>
        </section>

        {/* Stats */}
        <div style={{ background:dark?"#0D1828":"#EEF3FB", borderTop:`1px solid ${th.border}`, borderBottom:`1px solid ${th.border}`, padding:"22px 24px" }}>
          <div style={{ maxWidth:860, margin:"0 auto", display:"flex", justifyContent:"space-around", flexWrap:"wrap", gap:20 }}>
            {[["⚖","Adjuster Profiles",adjusters.length],["📋","Total Reviews",adjusters.reduce((s,a)=>s+a.totalReviews,0)],["🏢","Insurance Companies",companies.length],["⚠","Flagged Adjusters",adjusters.filter(a=>a.flagged).length]].map(([icon,label,val])=>(
              <div key={label} style={{ textAlign:"center" }}>
                <div style={{ fontSize:22, marginBottom:5 }}>{icon}</div>
                <div style={{ fontWeight:800, fontSize:28, color:th.accent, lineHeight:1.1 }}>{val}</div>
                <div style={{ fontSize:13, color:th.muted, marginTop:5 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ maxWidth:1080, margin:"0 auto", padding:"56px 24px" }}>
          <SectionHeader th={th} title="✓  Top-Graded Adjusters"/>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:20, marginBottom:52 }}>
            {[...adjusters].sort((a,b)=>b.score-a.score).slice(0,3).map((a,i)=><AdjCard key={a.id} adj={a} delay={i*.07}/>)}
          </div>
          <SectionHeader th={th} title="⚠  High-Risk Adjusters" onViewAll={()=>setPage("search")}/>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:20, marginBottom:52 }}>
            {adjusters.filter(a=>a.flagged||a.score<1.5).slice(0,3).map((a,i)=><AdjCard key={a.id} adj={a} delay={i*.07}/>)}
          </div>
          <h2 style={{ fontWeight:700, fontSize:22, color:th.text, letterSpacing:"-.3px", marginBottom:20 }}>Browse by Company</h2>
          <div style={{ display:"flex", flexWrap:"wrap", gap:10 }}>
            {companies.map(c=>{
              const count=adjusters.filter(a=>a.company===c).length;
              return (
                <button key={c} onClick={()=>{ setFCompany(c); setPage("search"); }}
                  style={{ background:th.card, border:`1.5px solid ${th.border}`, borderRadius:8, padding:"10px 18px", cursor:"pointer", color:th.text, fontSize:14, fontWeight:500, fontFamily:"inherit", transition:"all .2s", lineHeight:1.4 }}
                  onMouseEnter={e=>{ e.currentTarget.style.borderColor=th.accent; e.currentTarget.style.color=th.accent; }}
                  onMouseLeave={e=>{ e.currentTarget.style.borderColor=th.border; e.currentTarget.style.color=th.text; }}>
                  {c}{count>0&&<span style={{ color:th.muted, fontSize:12, marginLeft:6 }}>({count})</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ background:dark?"#0D1828":"#F0F5FB", borderTop:`1px solid ${th.border}`, padding:"22px 24px" }}>
          <p style={{ fontSize:13, color:th.muted, maxWidth:680, margin:"0 auto", lineHeight:1.8, textAlign:"center" }}>
            <strong>Disclaimer:</strong> Reviews reflect individual user experiences and opinions only. AdjusterGrade is not affiliated with any insurance company. All content is subject to our{" "}
            <span style={{ color:th.accent, cursor:"pointer" }} onClick={()=>setPage("tos")}>Terms of Service</span>.
          </p>
        </div>
      </div>
    );
  }

  function SectionHeader({ th, title, onViewAll }) {
    return (
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <h2 style={{ fontWeight:700, fontSize:22, color:th.text, letterSpacing:"-.3px" }}>{title}</h2>
        {onViewAll && <GhostBtn th={th} onClick={onViewAll} style={{ padding:"8px 16px", fontSize:13 }}>View All →</GhostBtn>}
      </div>
    );
  }

  function SearchPage() {
    return (
      <div style={{ maxWidth:1080, margin:"0 auto", padding:"44px 24px" }}>
        <h1 style={{ fontWeight:800, fontSize:30, color:th.text, letterSpacing:"-.5px", marginBottom:8 }}>Search Adjusters</h1>
        <p style={{ color:th.sub, fontSize:15, lineHeight:1.7, marginBottom:28 }}>Search by name, company, state, or claim type. Add an adjuster if they're not yet listed.</p>
        <div style={{ marginBottom:28 }}><SearchBar/></div>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
          <p style={{ color:th.sub, fontSize:14 }}>{filtered.length} adjuster{filtered.length!==1?"s":""} found</p>
          <PrimaryBtn onClick={()=>setShowAdd(true)} style={{ fontSize:13, padding:"9px 18px" }}>+ Add Adjuster</PrimaryBtn>
        </div>
        {filtered.length===0 ? (
          <div style={{ textAlign:"center", padding:"72px 0" }}>
            <div style={{ fontSize:48, marginBottom:16 }}>🔍</div>
            <h3 style={{ fontWeight:700, fontSize:20, color:th.text, marginBottom:10 }}>No adjusters found</h3>
            <p style={{ fontSize:15, color:th.sub, lineHeight:1.7, marginBottom:24 }}>Try different search terms, or add this adjuster to the platform.</p>
            <PrimaryBtn onClick={()=>setShowAdd(true)}>+ Add Adjuster</PrimaryBtn>
          </div>
        ) : (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:20 }}>
            {filtered.map((a,i)=><AdjCard key={a.id} adj={a} delay={i*.04}/>)}
          </div>
        )}
      </div>
    );
  }

  function ProfilePage() {
    if (!selected) return null;
    const adj = adjusters.find(a=>a.id===selected.id)||selected;
    const hasReviews = adj.totalReviews > 0;
    const r   = hasReviews ? riskInfo(adj.score, adj.flagged) : { label:"—  No Reviews", color:th.muted };
    const grade = hasReviews ? toGrade(adj.score) : null;
    const gc    = hasReviews ? gradeColor(grade) : th.muted;
    const catScores = {
      communication:   mean(adj.reviews.map(r=>r.communication)),
      fairness:        mean(adj.reviews.map(r=>r.fairness)),
      timeliness:      mean(adj.reviews.map(r=>r.timeliness)),
      settlement:      mean(adj.reviews.map(r=>r.settlement)),
      professionalism: mean(adj.reviews.map(r=>r.professionalism)),
    };

    function CatBar({ label, val }) {
      const g = toGrade(val);
      const c = gradeColor(g);
      return (
        <div style={{ marginBottom:16 }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6, alignItems:"center" }}>
            <span style={{ fontSize:14, color:th.sub, lineHeight:1.4 }}>{label}</span>
            <div style={{ display:"flex", alignItems:"center", gap:8 }}>
              <span style={{ fontWeight:800, fontSize:16, color:c, fontFamily:"'Plus Jakarta Sans',sans-serif" }}>{g}</span>
              <span style={{ fontSize:12, color:th.muted }}>({val.toFixed(1)})</span>
            </div>
          </div>
          <div style={{ height:8, background:dark?"#1C2D42":"#E5EBF4", borderRadius:4, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${(val/4)*100}%`, background:c, borderRadius:4, transition:"width .55s" }}/>
          </div>
        </div>
      );
    }

    const visible = premium ? adj.reviews : adj.reviews.slice(0,2);

    return (
      <div style={{ maxWidth:960, margin:"0 auto", padding:"40px 24px" }}>
        <button onClick={()=>setPage("search")} style={{ background:"none", border:"none", color:th.accent, cursor:"pointer", fontSize:14, fontWeight:600, marginBottom:24, display:"inline-flex", alignItems:"center", gap:6, fontFamily:"inherit", lineHeight:1.5 }}>
          ← Back to Search
        </button>

        {/* Header card */}
        <div style={{ background:th.card, border:`1.5px solid ${th.border}`, borderLeft:`5px solid ${r.color}`, borderRadius:16, padding:32, marginBottom:20 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:24 }}>
            <div style={{ flex:1, minWidth:220 }}>
              <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:16 }}>
                <div style={{ width:52, height:52, borderRadius:14, background:"linear-gradient(135deg,#1E4DB7,#1338A0)", display:"flex", alignItems:"center", justifyContent:"center", fontWeight:800, fontSize:20, color:"#fff", flexShrink:0 }}>
                  {adj.name.split(" ").map(w=>w[0]).join("").slice(0,2)}
                </div>
                <div>
                  <h1 style={{ fontWeight:800, fontSize:26, color:th.text, letterSpacing:"-.5px", lineHeight:1.2, marginBottom:4 }}>{adj.name}</h1>
                  <p style={{ fontSize:14, color:th.sub, lineHeight:1.5 }}>{adj.company} · Added {adj.dateAdded}</p>
                </div>
              </div>
              <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:10 }}>
                {adj.claimTypes.map(t=><Tag key={t} accent={th.accent}>{t}</Tag>)}
              </div>
              <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginTop:8 }}>
                {adj.states.map(s=><span key={s} style={{ fontSize:12, color:th.muted, background:dark?"#1C2D42":"#EEF3FB", borderRadius:6, padding:"3px 10px" }}>{s}</span>)}
              </div>
            </div>

            <div style={{ textAlign:"center", flexShrink:0 }}>
              <div style={{ background:gc+"12", border:"2px solid "+gc+"30", borderRadius:14, padding:"22px 28px", marginBottom:16 }}>
                <p style={{ fontSize:11, fontWeight:700, color:th.muted, letterSpacing:".08em", textTransform:"uppercase", marginBottom:8 }}>Final Grade</p>
                {hasReviews ? (
                  <>
                    <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:64, color:gc, lineHeight:1, letterSpacing:"-3px" }}>{grade}</p>
                    <p style={{ fontSize:16, fontWeight:700, color:gc, marginTop:6, opacity:.9 }}>{adj.score}</p>
                    <p style={{ fontSize:13, color:th.muted, marginTop:4 }}>{gradeDesc(grade)}</p>
                    <div style={{ marginTop:10 }}><Badge color={r.color}>{r.label}</Badge></div>
                  </>
                ) : (
                  <>
                    <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:700, fontSize:22, color:th.muted, marginTop:8, marginBottom:6 }}>Not Available</p>
                    <p style={{ fontSize:13, color:th.muted, lineHeight:1.6 }}>No reviews yet.</p>
                  </>
                )}
              </div>
              <p style={{ fontSize:13, color:th.muted, marginBottom:14 }}>{adj.totalReviews} review{adj.totalReviews!==1?"s":""}</p>
              <PrimaryBtn onClick={()=>{
                if (!user) { setShowLogin(true); return; }
                if (!user.emailVerified) { fire("Please verify your email before leaving a review.", true); return; }
                if (user.reviewedAdjusters && user.reviewedAdjusters.includes(adj.id)) { fire("You have already reviewed this adjuster.", true); return; }
                setShowReview(true);
              }}>✍ Write a Review</PrimaryBtn>
            </div>
          </div>
        </div>

        {/* Category breakdown + Index */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))", gap:20, marginBottom:20 }}>
          <div style={{ background:th.card, border:`1.5px solid ${th.border}`, borderRadius:14, padding:28 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
              <h3 style={{ fontWeight:700, fontSize:16, color:th.text, letterSpacing:"-.1px" }}>Category Grades</h3>
              {!premium && <Badge color="#D97706" onClick={()=>setPage("premium")} style={{cursor:"pointer"}}>⭐ Premium</Badge>}
            </div>
            <div style={{ filter:premium?"none":"blur(5px)", pointerEvents:premium?"all":"none", userSelect:premium?"auto":"none" }}>
              {CAT_LABELS.map((label,i)=>(
                <CatBar key={CAT_KEYS[i]} label={label} val={premium?catScores[CAT_KEYS[i]]:2.5-i*.2}/>
              ))}
            </div>
            {!premium && (
              <PrimaryBtn onClick={()=>setPage("premium")} style={{ width:"100%", marginTop:16, background:"linear-gradient(135deg,#D97706,#B45309)" }}>
                Unlock for $3.99 / month
              </PrimaryBtn>
            )}
          </div>

          <div style={{ background:th.card, border:`1.5px solid ${th.border}`, borderRadius:14, padding:28 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
              <h3 style={{ fontWeight:700, fontSize:16, color:th.text, letterSpacing:"-.1px" }}>⚡ AdjusterGrade Index</h3>
              {!premium && <Badge color="#D97706">⭐ Premium</Badge>}
            </div>
            {premium ? (
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                {[
                  ["F / D Rate", `${Math.round((adj.reviews.filter(r=>r.overall<1.5).length/Math.max(adj.reviews.length,1))*100)}%`, "#DC2626"],
                  ["Dispute Freq", adj.reviews.length>2?"High":"Low", "#D97706"],
                  ["Avg. Closure", "~28 days", "#6366F1"],
                  ["State Rank", "Top 20%", th.accent],
                ].map(([label,val,color])=>(
                  <div key={label} style={{ background:dark?"#0D1524":"#F5F8FD", borderRadius:10, padding:"14px 16px" }}>
                    <p style={{ fontSize:12, color:th.muted, marginBottom:6, letterSpacing:".02em" }}>{label}</p>
                    <p style={{ fontWeight:700, fontSize:20, color, lineHeight:1.2 }}>{val}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ textAlign:"center", padding:"24px 0" }}>
                <div style={{ fontSize:36, marginBottom:14 }}>🔒</div>
                <p style={{ color:th.sub, fontSize:15, lineHeight:1.7, marginBottom:18 }}>Unlock risk metrics, trend analysis, complaint themes, and more.</p>
                <PrimaryBtn onClick={()=>setPage("premium")} style={{ background:"linear-gradient(135deg,#D97706,#B45309)" }}>Upgrade — $3.99/mo</PrimaryBtn>
              </div>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div style={{ background:th.card, border:`1.5px solid ${th.border}`, borderRadius:14, padding:32 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:28 }}>
            <div>
              <h3 style={{ fontWeight:800, fontSize:20, color:th.text, letterSpacing:"-.3px", marginBottom:4 }}>Community Reviews</h3>
              <p style={{ fontSize:13, color:th.muted, lineHeight:1.5 }}>{adj.totalReviews} verified review{adj.totalReviews!==1?"s":""}</p>
            </div>
            <PrimaryBtn onClick={()=>{
                if (!user) { setShowLogin(true); return; }
                if (!user.emailVerified) { fire("Please verify your email before leaving a review.", true); return; }
                if (user.reviewedAdjusters && user.reviewedAdjusters.includes(adj.id)) { fire("You have already reviewed this adjuster.", true); return; }
                setShowReview(true);
              }} style={{ fontSize:13, padding:"10px 20px" }}>+ Write Review</PrimaryBtn>
          </div>

          {adj.reviews.length===0 && <p style={{ color:th.muted, textAlign:"center", padding:"40px 0", fontSize:15, lineHeight:1.7 }}>No reviews yet. Be the first to share your experience.</p>}

          {visible.map(rev=>{
            const rGrade = toGrade(rev.overall);
            const rGC    = gradeColor(rGrade);
            return (
              <div key={rev.id} style={{ borderBottom:`1px solid ${th.border}`, paddingBottom:24, marginBottom:24 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:14 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                    <div style={{ width:38, height:38, borderRadius:"50%", background:"linear-gradient(135deg,#6366F1,#1E4DB7)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, fontWeight:700, color:"#fff", flexShrink:0 }}>
                      {rev.author[0]}
                    </div>
                    <div>
                      <p style={{ fontWeight:600, fontSize:15, color:th.text, lineHeight:1.3, marginBottom:3 }}>{rev.author}</p>
                      <p style={{ fontSize:12, color:th.muted, lineHeight:1.4 }}>
                        {rev.date}
                        {rev.verified && <span style={{ color:"#16A34A", marginLeft:8, fontWeight:600 }}>✓ Verified</span>}
                      </p>
                    </div>
                  </div>
                  <div style={{ background:`${rGC}12`, border:`1.5px solid ${rGC}28`, borderRadius:10, padding:"8px 14px", textAlign:"center", flexShrink:0 }}>
                    <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:24, color:rGC, lineHeight:1, letterSpacing:"-1px" }}>{rGrade}</p>
                    <p style={{ fontSize:10, color:rGC, fontWeight:600, marginTop:2, opacity:.85 }}>{Math.round(rev.overall)}</p>
                  </div>
                </div>

                <p style={{ fontSize:15, color:th.text, lineHeight:1.85, marginBottom:16 }}>{rev.text}</p>

                {premium && (
                  <div style={{ display:"flex", gap:14, flexWrap:"wrap", marginBottom:14, paddingTop:12, borderTop:`1px solid ${th.border}` }}>
                    {CAT_LABELS.map((label,i)=>{
                      const g = toGrade(rev[CAT_KEYS[i]]);
                      return <span key={label} style={{ fontSize:12, fontWeight:700, color:gradeColor(g) }}>{label}: {g}</span>;
                    })}
                  </div>
                )}

                <div style={{ display:"flex", gap:10 }}>
                  <button onClick={()=>{
                    const u=adjusters.map(a=>a.id===adj.id?{...a,reviews:a.reviews.map(rv=>rv.id===rev.id?{...rv,helpful:rv.helpful+1}:rv)}:a);
                    setAdjusters(u); setSelected(u.find(a=>a.id===adj.id));
                  }} style={{ background:"none", border:`1px solid ${th.border}`, borderRadius:7, padding:"6px 14px", fontSize:13, cursor:"pointer", color:th.sub, fontFamily:"inherit", transition:"border-color .15s" }}
                    onMouseEnter={e=>e.currentTarget.style.borderColor=th.accent}
                    onMouseLeave={e=>e.currentTarget.style.borderColor=th.border}>
                    👍 Helpful ({rev.helpful})
                  </button>
                  <button onClick={()=>setReportRev(rev)} style={{ background:"none", border:`1px solid ${th.border}`, borderRadius:7, padding:"6px 14px", fontSize:13, cursor:"pointer", color:th.sub, fontFamily:"inherit", transition:"border-color .15s" }} onMouseEnter={e=>e.currentTarget.style.borderColor="#EF4444"} onMouseLeave={e=>e.currentTarget.style.borderColor=th.border}>🚩 Report</button>
                </div>
              </div>
            );
          })}

          {!premium && adj.reviews.length>2 && (
            <div style={{ textAlign:"center", padding:"28px 24px", background:dark?"#0D152488":"#F5F8FD", borderRadius:12, border:`1.5px dashed ${th.border}` }}>
              <p style={{ fontSize:15, color:th.sub, lineHeight:1.7, marginBottom:18 }}>
                🔒 {adj.reviews.length-2} more review{adj.reviews.length-2!==1?"s":""} available — Premium members see the full history.
              </p>
              <PrimaryBtn onClick={()=>setPage("premium")} style={{ background:"linear-gradient(135deg,#D97706,#B45309)" }}>Unlock Full Review History</PrimaryBtn>
            </div>
          )}
        </div>
      </div>
    );
  }

  function PremiumPage() {
    return (
      <div style={{ maxWidth:800, margin:"0 auto", padding:"56px 24px" }}>
        <div style={{ textAlign:"center", background:dark?"linear-gradient(160deg,#0D1828,#060C18)":"linear-gradient(160deg,#EEF3FB,#DDEAFF)", border:`1.5px solid ${th.border}`, borderRadius:20, padding:"52px 36px", marginBottom:24 }}>
          <div style={{ fontSize:48, marginBottom:18 }}>⭐</div>
          <h1 style={{ fontWeight:800, fontSize:34, color:th.text, letterSpacing:"-1px", marginBottom:10 }}>Claim Protection Premium</h1>
          <div style={{ fontWeight:800, fontSize:52, color:th.accent, lineHeight:1.1, marginBottom:4 }}>$3.99 <span style={{ fontSize:20, color:th.muted, fontWeight:400 }}>/ month</span></div>
          <p style={{ color:th.sub, fontSize:16, lineHeight:1.7, maxWidth:480, margin:"12px auto 36px" }}>Full transparency, every detail. Everything you need to protect yourself before and during a claim.</p>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:12, textAlign:"left", marginBottom:36, maxWidth:540, margin:"0 auto 36px" }}>
            {["Full review history","Category grade breakdowns","AdjusterGrade Risk Indicator","F & D review percentage","Common complaint themes","State ranking comparison","Avg. claim closure time","Settlement dispute frequency","Grade trend over time","Downloadable PDF reports"].map(f=>(
              <div key={f} style={{ display:"flex", alignItems:"flex-start", gap:10, fontSize:14, color:th.text, lineHeight:1.6 }}>
                <span style={{ color:"#16A34A", fontWeight:700, marginTop:1 }}>✓</span>{f}
              </div>
            ))}
          </div>
          <PrimaryBtn onClick={()=>{ setPremium(true); fire("Welcome to Premium! 🎉"); setPage("home"); }} style={{ padding:"14px 40px", fontSize:16 }}>Upgrade Now — $3.99 / month</PrimaryBtn>
        </div>
      </div>
    );
  }

  function TosPage() {
    return (
      <div style={{ maxWidth:740, margin:"0 auto", padding:"52px 24px" }}>
        <h1 style={{ fontWeight:800, fontSize:32, color:th.text, letterSpacing:"-1px", marginBottom:8 }}>Terms of Service</h1>
        <p style={{ color:th.muted, fontSize:14, lineHeight:1.7, marginBottom:36 }}>Last updated {new Date().toLocaleDateString()}</p>
        {[["1. Disclaimer","Reviews on AdjusterGrade reflect individual user experiences and opinions only. AdjusterGrade is not affiliated with, endorsed by, or sponsored by any insurance company. We serve policyholders and claimants exclusively."],["2. User Conduct","Users must provide truthful, first-hand accounts of claim experiences. Fabricated, defamatory, or malicious reviews are strictly prohibited and subject to removal without notice. Users who submit false reviews may be permanently banned."],["3. Content Moderation","All submitted reviews are subject to AI-assisted moderation and human review. We reserve the right to remove any content that is defamatory, harassing, unlawful, or in violation of these terms."],["4. Anti-Defamation","Users agree not to make false statements of fact about any individual. All reviews must be based on genuine personal experience and should represent opinions or factual accounts rather than false statements presented as truth."],["5. Arbitration","Any disputes arising from use of this platform shall be resolved through binding arbitration rather than court litigation, except where prohibited by applicable law."],["6. IP Tracking","We track IP addresses and account activity to prevent fraudulent reviews and platform abuse. This data is used solely for moderation and fraud prevention purposes."],["7. Limitation of Liability","AdjusterGrade is not liable for any decisions made based on content posted on this platform. Always consult a licensed public adjuster or attorney for professional advice."],["8. Modifications","We reserve the right to modify these terms at any time. Continued use constitutes acceptance of the updated terms."]].map(([title,body])=>(
          <div key={title} style={{ marginBottom:16, background:th.card, border:`1px solid ${th.border}`, borderRadius:12, padding:"22px 24px" }}>
            <h3 style={{ fontWeight:700, fontSize:15, color:th.accent, marginBottom:10 }}>{title}</h3>
            <p style={{ fontSize:14, color:th.text, lineHeight:1.9 }}>{body}</p>
          </div>
        ))}
      </div>
    );
  }

  /* ── Render ──────────────────────────────────────────────────────────────── */
  return (
    <div style={{ minHeight:"100vh", background:th.bg, color:th.text, fontFamily:"'Plus Jakarta Sans',sans-serif", transition:"background .3s, color .3s" }} onClick={()=>setShowUserMenu(false)}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
        body { -webkit-font-smoothing:antialiased; -moz-osx-font-smoothing:grayscale; }
        @keyframes fadeUp  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse   { 0%,100%{opacity:1} 50%{opacity:.4} }
        select option { background:${dark?"#111D2E":"#fff"}; color:${th.text}; }
        ::-webkit-scrollbar{width:5px} ::-webkit-scrollbar-thumb{background:#1E4DB7;border-radius:3px}
        input::placeholder, textarea::placeholder { color:${th.muted}; }
      `}</style>

      {/* ── Nav ─────────────────────────────────────────────────────────── */}
      <nav style={{ position:"sticky", top:0, zIndex:100, background:dark?"rgba(6,12,24,.97)":"rgba(242,245,249,.97)", backdropFilter:"blur(18px)", borderBottom:"1px solid "+th.border, padding:"0 20px", height:68, display:"flex", alignItems:"center", gap:14 }}>

        {/* Logo — SVG, no white background */}
        <div onClick={()=>setPage("home")} style={{ cursor:"pointer", flexShrink:0, display:"flex", alignItems:"center", gap:10 }}>
          <svg width="38" height="42" viewBox="0 0 38 42" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M19 1L2 8V20C2 29.5 9.5 38.1 19 41C28.5 38.1 36 29.5 36 20V8L19 1Z" fill="url(#navSG)"/>
            <path d="M19 1L2 8V20C2 29.5 9.5 38.1 19 41C28.5 38.1 36 29.5 36 20V8L19 1Z" fill="url(#navSGG)" clipPath="url(#navRH)"/>
            <rect x="10" y="22" width="3.5" height="9"  rx="1" fill="white" opacity="0.9"/>
            <rect x="15" y="17" width="3.5" height="14" rx="1" fill="white" opacity="0.9"/>
            <rect x="21" y="20" width="3.5" height="11" rx="1" fill="white" opacity="0.9"/>
            <path d="M10 19L15.5 25L28 12" stroke="#2E7D32" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            <defs>
              <linearGradient id="navSG" x1="2" y1="1" x2="36" y2="41" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#2563EB"/><stop offset="100%" stopColor="#1338A0"/>
              </linearGradient>
              <linearGradient id="navSGG" x1="19" y1="1" x2="36" y2="41" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#6B7280"/><stop offset="100%" stopColor="#4B5563"/>
              </linearGradient>
              <clipPath id="navRH"><rect x="19" y="0" width="20" height="42"/></clipPath>
            </defs>
          </svg>
          <div style={{ display:"flex", alignItems:"baseline", gap:0 }}>
            <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:22, color:"#1E4DB7", letterSpacing:"-.5px" }}>Adjuster</span>
            <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:22, color:"#2E7D32", letterSpacing:"-.5px" }}>Grade</span>
          </div>
        </div>



        {/* Search bar */}
        <div style={{ flex:1, position:"relative", minWidth:0, maxWidth:"calc(100% - 300px)" }}>
          <div style={{ display:"flex", alignItems:"center", background:th.inp, border:"1.5px solid "+th.border, borderRadius:10, height:40, overflow:"hidden", padding:"0 4px 0 0" }}>
            <div style={{ flex:1, position:"relative" }}>
              <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", fontSize:14, color:th.muted, pointerEvents:"none" }}>🔍</span>
              <input
                style={{ width:"100%", height:38, background:"transparent", border:"none", color:th.text, paddingLeft:34, paddingRight:8, fontSize:14, outline:"none", fontFamily:"inherit" }}
                placeholder="Search adjuster, company, or state..."
                value={searchQ}
                onChange={e=>{ setSearchQ(e.target.value); setShowSuggest(true); }}
                onFocus={()=>setShowSuggest(true)}
                onBlur={()=>setTimeout(()=>setShowSuggest(false),180)}
                onKeyDown={e=>{ if(e.key==="Enter") setPage("search"); }}
              />
            </div>
            <button onClick={()=>setPage("search")}
              style={{ height:30, paddingInline:14, background:"linear-gradient(135deg,#1E4DB7,#1338A0)", color:"#fff", border:"none", borderRadius:7, fontSize:13, fontWeight:700, cursor:"pointer", fontFamily:"inherit", flexShrink:0, marginLeft:4 }}>
              Search
            </button>
          </div>
          {showSuggest && (suggestions.length>0||searchQ.length>1) && (
            <div style={{ position:"absolute", top:"calc(100% + 6px)", left:0, right:0, background:th.card, border:"1.5px solid "+th.border, borderRadius:12, overflow:"hidden", zIndex:300, boxShadow:"0 20px 50px rgba(0,0,0,.28)" }}>
              {suggestions.map(a=>{ const grade=toGrade(a.score); const gc=gradeColor(grade); return (
                <div key={a.id} onMouseDown={()=>openProfile(a)}
                  style={{ padding:"11px 16px", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"space-between", borderBottom:"1px solid "+th.border }}
                  onMouseEnter={e=>e.currentTarget.style.background=dark?"#192436":"#F0F5FB"}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <div>
                    <p style={{ fontWeight:600, fontSize:15, color:th.text, lineHeight:1.4, marginBottom:2 }}>{a.name}</p>
                    <p style={{ fontSize:12, color:th.sub }}>{a.company} &middot; {a.states.slice(0,2).join(", ")}</p>
                  </div>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginLeft:14 }}>
                    <div style={{ textAlign:"center" }}>
                      <p style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:20, color:gc, lineHeight:1 }}>{grade}</p>
                      <p style={{ fontSize:10, color:gc, fontWeight:600 }}>{a.score}</p>
                    </div>
                    {a.flagged && <Badge color="#DC2626">&#9888;</Badge>}
                  </div>
                </div>
              );})}
              <div onMouseDown={()=>{ setShowAdd(true); setShowSuggest(false); }}
                style={{ padding:"11px 16px", cursor:"pointer", textAlign:"center", background:dark?"#0D1524":"#F7F9FC", fontSize:13, fontWeight:600, color:th.accent }}
                onMouseEnter={e=>e.currentTarget.style.background=dark?"#111D2E":"#EDF2FA"}
                onMouseLeave={e=>e.currentTarget.style.background=dark?"#0D1524":"#F7F9FC"}>
                + Can't find this adjuster? Add them
              </div>
            </div>
          )}
        </div>


        {/* Right controls */}
        <div style={{ display:"flex", gap:8, alignItems:"center", flexShrink:0, position:"relative", zIndex:600 }}>
          {!premium
            ? <PrimaryBtn onClick={()=>setPage("premium")} style={{ background:"linear-gradient(135deg,#D97706,#B45309)", padding:"7px 14px", fontSize:13 }}>⭐ Premium</PrimaryBtn>
            : <span style={{ fontSize:13, color:"#D97706", fontWeight:700 }}>⭐ Premium</span>
          }
          {user
            ? <div style={{ position:"relative" }}>
                <div onClick={e=>{ e.stopPropagation(); setShowUserMenu(m=>!m); }}
                  style={{ width:32, height:32, borderRadius:"50%", background:"linear-gradient(135deg,#1E4DB7,#1338A0)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#fff", cursor:"pointer", userSelect:"none" }}>
                  {user.name[0]}
                </div>
                {showUserMenu && (
                  <div style={{ position:"absolute", top:"calc(100% + 8px)", right:0, background:th.card, border:"1.5px solid "+th.border, borderRadius:12, boxShadow:"0 16px 40px rgba(0,0,0,.28)", minWidth:180, zIndex:500, overflow:"hidden" }}>
                    <div style={{ padding:"14px 16px", borderBottom:"1px solid "+th.border }}>
                      <p style={{ fontWeight:700, fontSize:14, color:th.text, lineHeight:1.3 }}>{user.name}</p>
                      <p style={{ fontSize:12, color:th.sub, marginTop:3 }}>{user.email}</p>
                    </div>
                    <div style={{ padding:"6px 0" }}>
                      <button onClick={()=>{ setShowUserMenu(false); setPage("premium"); }}
                        style={{ display:"block", width:"100%", textAlign:"left", padding:"10px 16px", background:"transparent", border:"none", color:th.text, fontSize:14, cursor:"pointer", fontFamily:"inherit" }}
                        onMouseEnter={e=>e.currentTarget.style.background=dark?"#1C2D42":"#F0F5FB"}
                        onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                        ⭐ {premium ? "Premium Active" : "Upgrade to Premium"}
                      </button>
                      <button onClick={()=>{ setShowUserMenu(false); setUser(null); setPremium(false); fire("Signed out successfully"); }}
                        style={{ display:"block", width:"100%", textAlign:"left", padding:"10px 16px", background:"transparent", border:"none", color:"#EF4444", fontSize:14, cursor:"pointer", fontFamily:"inherit" }}
                        onMouseEnter={e=>e.currentTarget.style.background=dark?"#1C2D42":"#F0F5FB"}
                        onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            : <PrimaryBtn onClick={()=>setShowLogin(true)} style={{ padding:"7px 16px", fontSize:13 }}>Sign In</PrimaryBtn>
          }
          <button onClick={()=>setDark(!dark)} style={{ background:"none", border:"1.5px solid "+th.border, borderRadius:8, width:34, height:34, cursor:"pointer", fontSize:14, color:th.sub, fontFamily:"inherit" }}>{dark?"☀":"🌙"}</button>
        </div>
      </nav>

      {page==="home"    && <HomePage/>}
      {page==="search"  && <SearchPage/>}
      {page==="profile" && <ProfilePage/>}
      {page==="premium" && <PremiumPage/>}
      {page==="tos"     && <TosPage/>}

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      {page!=="profile" && (
        <footer style={{ background:dark?"#04080F":"#1E293B", borderTop:`1px solid ${th.border}`, padding:"40px 28px", marginTop:48 }}>
          <div style={{ maxWidth:960, margin:"0 auto", display:"flex", justifyContent:"space-between", flexWrap:"wrap", gap:28 }}>
            <div>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:14 }}>
              <svg width="28" height="32" viewBox="0 0 38 42" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 1L2 8V20C2 29.5 9.5 38.1 19 41C28.5 38.1 36 29.5 36 20V8L19 1Z" fill="url(#ftSG)"/>
                <path d="M19 1L2 8V20C2 29.5 9.5 38.1 19 41C28.5 38.1 36 29.5 36 20V8L19 1Z" fill="url(#ftSGG)" clipPath="url(#ftRH)"/>
                <rect x="10" y="22" width="3.5" height="9"  rx="1" fill="white" opacity="0.9"/>
                <rect x="15" y="17" width="3.5" height="14" rx="1" fill="white" opacity="0.9"/>
                <rect x="21" y="20" width="3.5" height="11" rx="1" fill="white" opacity="0.9"/>
                <path d="M10 19L15.5 25L28 12" stroke="#2E7D32" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <defs>
                  <linearGradient id="ftSG" x1="2" y1="1" x2="36" y2="41" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#2563EB"/><stop offset="100%" stopColor="#1338A0"/>
                  </linearGradient>
                  <linearGradient id="ftSGG" x1="19" y1="1" x2="36" y2="41" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#6B7280"/><stop offset="100%" stopColor="#4B5563"/>
                  </linearGradient>
                  <clipPath id="ftRH"><rect x="19" y="0" width="20" height="42"/></clipPath>
                </defs>
              </svg>
                <div style={{ display:"flex", alignItems:"baseline" }}>
                  <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:17, color:"#3B82F6" }}>Adjuster</span>
                  <span style={{ fontFamily:"'Plus Jakarta Sans',sans-serif", fontWeight:800, fontSize:17, color:"#4CAF50" }}>Grade</span>
                </div>
              </div>
              <p style={{ fontSize:13, color:th.muted, maxWidth:260, lineHeight:1.8 }}>Protecting policyholders through transparency and accountability. Not affiliated with any insurance company.</p>
            </div>
            <div style={{ display:"flex", gap:32, flexWrap:"wrap" }}>
              {[["Platform",[["Search",()=>setPage("search")],["Add Adjuster",()=>setShowAdd(true)],["Premium",()=>setPage("premium")]]],["Legal",[["Terms of Service",()=>setPage("tos")],["Privacy Policy",()=>{}],["Content Policy",()=>{}]]]].map(([title,links])=>(
                <div key={title}>
                  <p style={{ fontWeight:700, fontSize:11, letterSpacing:".08em", textTransform:"uppercase", color:th.sub, marginBottom:14 }}>{title}</p>
                  {links.map(([label,fn])=>(
                    <p key={label} onClick={fn} style={{ fontSize:13, color:th.muted, marginBottom:10, cursor:"pointer", lineHeight:1.5 }}
                      onMouseEnter={e=>e.currentTarget.style.color=th.accent}
                      onMouseLeave={e=>e.currentTarget.style.color=th.muted}>{label}</p>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div style={{ maxWidth:960, margin:"22px auto 0", paddingTop:20, borderTop:`1px solid ${th.border}`, fontSize:12, color:th.muted, textAlign:"center", lineHeight:1.7 }}>
            © {new Date().getFullYear()} AdjusterGrade · Reviews reflect individual user experiences and opinions only.
          </div>
        </footer>
      )}

      {reportRev && (
        <ReportModal th={th} rev={reportRev} onClose={()=>setReportRev(null)} onSubmit={(reason)=>{
          setReportRev(null);
          fire("Report submitted. Thank you — our team will review it shortly.");
        }}/>
      )}
            {showLogin   && <LoginModal  th={th} onClose={()=>setShowLogin(false)}  onLogin={(u,tab)=>{ setUser({...u, reviewedAdjusters: u.reviewedAdjusters||[]}); setShowLogin(false); fire(`Welcome${tab==="register"?" to AdjusterGrade":""}!`); }}/>}
      {showAdd     && <AddModal    th={th} companies={companies} onClose={()=>setShowAdd(false)} onAdd={adj=>{ setAdjusters(a=>[...a,adj]); setShowAdd(false); setSelected(adj); setPage("profile"); fire(`${adj.name} added to AdjusterGrade!`); }}/>}
      {showReview && selected && (
        <ReviewModal th={th} adj={adjusters.find(a=>a.id===selected.id)||selected} onClose={()=>setShowReview(false)}
          onSubmit={rev=>{
            if (rev.overall===null){ fire("Please select an overall grade.",true); return; }
            const allVals = [rev.overall, ...CAT_KEYS.map(k=>rev[k]||0)];
            const newScore = Math.round(mean(allVals));
            const newRev  = { id:"r"+Date.now(), author:user.name, date:new Date().toISOString().split("T")[0], ...rev, overall:newScore, helpful:0, verified:true };
            const updated = adjusters.map(a=>a.id===selected.id?{
              ...a, reviews:[newRev,...a.reviews], totalReviews:a.totalReviews+1,
              score: Math.round(mean([...a.reviews.map(r=>r.overall), newScore])),
            }:a);
            setAdjusters(updated); setSelected(updated.find(a=>a.id===selected.id));
            setUser(u=>({...u, reviewedAdjusters:[...(u.reviewedAdjusters||[]), selected.id]}));
            setShowReview(false); fire("Your review has been submitted. Thank you!");
          }}/>
      )}

      {toast && (
        <div style={{ position:"fixed", bottom:24, right:24, background:toast.err?"#DC2626":"#16A34A", color:"#fff", padding:"13px 20px", borderRadius:10, fontSize:14, fontWeight:600, zIndex:2000, boxShadow:"0 8px 32px rgba(0,0,0,.28)", animation:"fadeUp .3s ease", lineHeight:1.5, maxWidth:320 }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
