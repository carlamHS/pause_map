import { ArrowRight, HeartHandshake, LockKeyhole, ShieldAlert } from 'lucide-react'

export function About({ onRapid, onSettings }: { onRapid: () => void; onSettings: () => void }) {
  return <div className="page about-page">
    <div className="page-title"><span className="kicker"><span /> About Pause Map</span><h1>A little room<br />before an urgent choice.</h1><p>Pause Map is an early research prototype for reflecting on the moment between an emotionally urgent impulse and an action.</p></div>
    <div className="about-grid">
      <section><HeartHandshake size={20} /><h2>What it is for</h2><p>Use it when you feel pushed to buy, send, quit, post, change direction, or act before you have had time to choose deliberately.</p></section>
      <section><LockKeyhole size={20} /><h2>What stays local</h2><p>Your reflections are stored in this browser. There is no account, cloud database, hosted model, or reflection-content analytics in this demo.</p><button className="text-button" onClick={onSettings}>Privacy & data settings <ArrowRight size={15} /></button></section>
      <section><ShieldAlert size={20} /><h2>What it is not</h2><p>It is not therapy, diagnosis, medical advice, financial advice, crisis support, or an emergency service. If someone may be in immediate danger, contact local emergency services.</p></section>
    </div>
    <div className="about-actions"><button className="primary-button" onClick={onRapid}>Start a Rapid Pause <ArrowRight size={17} /></button></div>
  </div>
}
