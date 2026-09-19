// @ts-nocheck
import { useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

type Page = "home" | "find" | "tables" | "you" | "inbox" | "studio";
type Scenario = "dense" | "sparse" | "empty";
const sampleTables = [
  { id: "wingspan", game: "Wingspan", place: "Northstar Games Cafe", time: "Thu · 7:00 PM", seats: "3 of 4 seats", fit: "Great fit", score: 94, copy: "Gentle strategy, happy to teach.", tone: "sage" },
  { id: "azul", game: "Azul", place: "The Green Room", time: "Thu · 7:30 PM", seats: "2 of 4 seats", fit: "Good fit", score: 81, copy: "Relaxed table within your radius.", tone: "coral" },
  { id: "crew", game: "The Crew", place: "Mission Meeple", time: "Tue · 6:30 PM", seats: "Waitlist", fit: "Stretch", score: 68, copy: "Smaller cooperative table.", tone: "violet" },
];

function App() {
  const [page, setPage] = useState<Page>("home");
  const [scenario, setScenario] = useState<Scenario>("dense");
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const tables = scenario === "empty" ? [] : scenario === "sparse" ? sampleTables.slice(0, 1) : sampleTables;
  const say = (text: string) => { setToast(text); window.setTimeout(() => setToast(""), 2500); };
  const toggleSaved = (id: string) => setSaved(saved.includes(id) ? saved.filter((item) => item !== id) : saved.concat(id));
  return <div className="app">
    <header className="topbar"><button className="brand" onClick={() => setPage("home")}><span className="brand-mark">✦</span>tablemate <span className="demo-pill">DEMO</span></button>
      <nav className="desktop-nav">{[["home","Home"],["find","Find a table"],["tables","My tables"],["you","You"]].map((item) => <button key={item[0]} onClick={() => setPage(item[0] as Page)} className={page === item[0] ? "nav-link active" : "nav-link"}>{item[1]}</button>)}</nav>
      <div className="top-actions"><button className="icon-button" onClick={() => setPage("inbox")} aria-label="Inbox">◌<i /></button><button className="avatar" onClick={() => setPage("you")}>AJ</button></div>
    </header>
    <main className="content">
      {page === "home" && <Home ready={ready} start={() => setReady(true)} find={() => setPage("find")} studio={() => setPage("studio")} />}
      {page === "find" && <Find tables={tables} scenario={scenario} saved={saved} save={toggleSaved} join={(game) => say("Demo join request for " + game + ". No one receives it.")} />}
      {page === "tables" && <Tables find={() => setPage("find")} />}
      {page === "you" && <You ready={ready} reset={() => { setReady(false); setSaved([]); say("Demo data reset on this device."); }} />}
      {page === "inbox" && <Inbox />}
      {page === "studio" && <Studio scenario={scenario} choose={setScenario} back={() => setPage("home")} />}
    </main>
    <footer className="footer"><span>Local-only prototype · nothing leaves this device</span><button onClick={() => setPage("studio")}>Reality ledger ↗</button></footer>
    {toast && <div className="toast" role="status">{toast}</div>}
  </div>;
}

function Home({ ready, start, find, studio }: { ready: boolean; start: () => void; find: () => void; studio: () => void }) {
  const features = [["01","Tell us what you like","Games, pace, nights free.","preferences"],["02","See your fit","A transparent match explanation.","match"],["03","Show up curious","A public venue and three new people.","showup"]];
  return <section className="home-page"><div className="hero"><div className="eyebrow">A better way to find your people</div><h1>Good games.<br /><em>Good company.</em></h1><p className="hero-copy">Tablemate makes it easier to join a board-game night near you, with people who play at your pace.</p><div className="hero-actions"><button className="primary-button" onClick={ready ? find : start}>{ready ? "Find my next table" : "Set up my player card"} <span>→</span></button><button className="text-button" onClick={studio}>Tour the demo ↗</button></div><div className="trust-row">✦ Fictional data · local-only · no accounts</div></div>
    <div className="hero-art"><div className="sun-disc" /><div className="orbit" /><div className="game-table"><span>♟</span><b>✦</b><span>♟</span></div><small className="art-note note-a">Thursday nights<br /><b>feel different here.</b></small><small className="art-note note-b">4 seats<br /><b>one good table.</b></small></div>
    <div className="section-heading"><div><span className="eyebrow">Your next move</span><h2>Start with a small yes.</h2></div><span className="section-count">01 / 03</span></div>
    <div className="feature-grid">{features.map((item) => <article className={"feature-card " + item[3]} key={item[0]}><span className="feature-number">{item[0]}</span><h3>{item[1]}</h3><p>{item[2]}</p><span className="feature-arrow">↗</span></article>)}</div>
    <div className="callout"><span className="callout-icon">◎</span><div><b>Built to be honest.</b><p>Sample people and fictional venues. Reports and notifications stay here.</p></div><button onClick={studio}>See what is simulated →</button></div>
  </section>;
}

function Find({ tables, scenario, saved, save, join }: { tables: typeof sampleTables; scenario: Scenario; saved: string[]; save: (id: string) => void; join: (game: string) => void }) {
  return <section className="page"><div className="page-heading"><div><span className="eyebrow">Find</span><h1>Tables that fit.</h1><p>San Francisco · Thursday evening · public venues only</p></div><button className="outline-button">＋ Host a table</button></div><div className="filter-row"><div className="tabs"><button className="tab active">Recommended</button><button className="tab">Browse</button><button className="tab">Saved</button></div><button className="filter-button">☷ Filters <span>3</span></button></div>
    {scenario !== "dense" && <div className={"scenario-banner " + (scenario === "empty" ? "empty" : "")}><span>◌</span><div><b>{scenario === "empty" ? "A quieter night in this demo" : "A sparse night in this demo"}</b><p>{scenario === "empty" ? "No exact match. Try another slot or widen your radius." : "One table fits your settings. We never invent urgency."}</p></div></div>}
    <div className="result-meta"><b>{tables.length ? tables.length + " tables for you" : "No exact matches"}</b><span>Updated just now · <button>refresh</button></span></div>
    {tables.length ? <div className="table-list">{tables.map((table) => <article className={"table-card " + table.tone} key={table.id}><div className="table-card-top"><span className="game-tag">{table.game}</span><button className="save" onClick={() => save(table.id)}>{saved.includes(table.id) ? "♥" : "♡"}</button></div><h2>{table.place}</h2><p className="table-time">{table.time} <span>·</span> {table.seats}</p><div className="fit-row"><span className="fit-badge">{table.fit}</span><strong>{table.score} <small>/ 100</small></strong></div><p className="reason">✦ {table.copy}</p><div className="card-actions"><button className="primary-small" onClick={() => join(table.game)}>See details →</button><span className="mini-avatars">AJ · MK · +1</span></div></article>)}</div> : <div className="empty-state"><div className="empty-orbit">✦</div><h2>Nothing forced.</h2><p>Your preferences are not a problem to solve. Try a nearby slot or save a watch for later.</p><button className="primary-small" onClick={() => join("city watch")}>Create a local-only watch</button></div>}
    <div className="privacy-note">ⓘ Demo heuristics are unvalidated. Accessibility needs never rank people lower.</div></section>;
}

function Tables({ find }: { find: () => void }) { return <section className="page"><div className="page-heading"><div><span className="eyebrow">Your rhythm</span><h1>My tables.</h1><p>Everything you are joining, saving, or making happen.</p></div></div><div className="next-card"><div className="next-label">UP NEXT · DEMO</div><h2>Wingspan at Northstar Games Cafe</h2><p>Thursday, September 24 · 7:00 PM · Mission</p><button className="primary-small">Open session details →</button></div><div className="split-grid"><div className="panel"><b>Saved tables</b><p className="muted">Your shortlist stays on this device.</p><button className="text-button" onClick={find}>Browse more →</button></div><div className="panel"><b>Past games</b><p className="muted">Reliability is a gentle tier, never a public score.</p><span className="reliability">Steady player</span></div></div></section>; }
function You({ ready, reset }: { ready: boolean; reset: () => void }) { return <section className="page"><div className="page-heading"><div><span className="eyebrow">You</span><h1>Your player card.</h1><p>Private preferences shape matches. Only your nickname is shared.</p></div><button className="outline-button" onClick={reset}>Reset demo</button></div><div className="profile-card"><div className="profile-avatar">AJ</div><div><h2>{ready ? "Alex · ready to play" : "Alex · setup incomplete"}</h2><p>Mission, San Francisco · within 20 minutes</p><div className="chip-row"><span>Strategy</span><span>Happy to teach</span><span>Thursday nights</span></div></div></div><div className="settings-list">{[["♧","Game shelf","Wingspan · Azul · The Crew"],["◷","Availability","Thu evenings · occasional Tue"],["⌁","Privacy & safety","Blocks, reports, data export"],["◌","Notifications","In-app only · nothing is sent"]].map((item) => <button className="setting-row" key={item[1]}><span className="setting-icon">{item[0]}</span><span><b>{item[1]}</b><small>{item[2]}</small></span><span>→</span></button>)}</div></section>; }
function Inbox() { return <section className="page"><div className="page-heading"><div><span className="eyebrow">Inbox</span><h1>Good to know.</h1><p>Simulated notifications live here. No messages are sent.</p></div></div><div className="inbox-list">{[["Your table is looking good","Wingspan · Thursday at 7:00 PM","2m","sage"],["One seat opened nearby","Azul · The Green Room · Thursday","1d","coral"],["Welcome to Tablemate","Your player card is ready when you are.","2d","violet"]].map((item) => <div className={"inbox-item " + item[3]} key={item[0]}><span className="inbox-dot" /><div><b>{item[0]}</b><p>{item[1]}</p></div><time>{item[2]}</time></div>)}</div><div className="privacy-note">ⓘ Simulated inbox · nobody else receives these messages.</div></section>; }
function Studio({ scenario, choose, back }: { scenario: Scenario; choose: (s: Scenario) => void; back: () => void }) { return <section className="page studio"><button className="back-button" onClick={back}>← Back to home</button><div className="page-heading"><div><span className="eyebrow">Demo studio</span><h1>See the whole system.</h1><p>Explore what is built versus simulated.</p></div></div><div className="studio-grid"><div className="studio-panel"><span className="eyebrow">Market scenario</span><h2>How much community is in the room?</h2><div className="scenario-buttons">{(["dense","sparse","empty"] as Scenario[]).map((item) => <button className={scenario === item ? "scenario-choice active" : "scenario-choice"} onClick={() => choose(item)} key={item}><b>{item[0].toUpperCase() + item.slice(1)}</b><small>{item === "dense" ? "3 recommended tables" : item === "sparse" ? "1 recommended table" : "No exact matches"}</small></button>)}</div></div><div className="studio-panel ledger"><span className="eyebrow">Reality ledger</span><h2>Nothing is hidden behind the shine.</h2>{[["Built","Matching, persistence, safety flows"],["Simulated","Notifications, venues, reports, analytics"],["Not built","Live SMS, auth, payment or booking APIs"]].map((item) => <div className="ledger-row" key={item[0]}><span className={"ledger-dot " + item[0].toLowerCase().replace(" ","-")} /><div><b>{item[0]}</b><p>{item[1]}</p></div></div>)}</div></div></section>; }
createRoot(document.getElementById("root")!).render(<App />);