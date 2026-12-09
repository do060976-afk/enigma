import { useEffect, useMemo, useState } from 'react'
import { Activity, Archive, ArrowDownToLine, ArrowUpFromLine, BookOpen, CheckCircle2, ChevronRight, CircleHelp, FilePlus2, FlaskConical, FolderOpen, Lightbulb, Menu, MessageSquare, Plus, Search, Send, ShieldCheck, Sparkles, Trash2, WandSparkles, X } from 'lucide-react'
import { analyze, methods, type Finding } from './engine'
import { getCases, removeCase, saveCase, type CaseFile } from './storage'

type Tab = 'lab' | 'cases' | 'tools' | 'library'
export default function App() {
  const [tab,setTab] = useState<Tab>('lab')
  const [input,setInput] = useState('')
  const [title,setTitle] = useState('Nouvelle enquête')
  const [findings,setFindings] = useState<Finding[]>([])
  const [observations,setObservations] = useState<string[]>([])
  const [cases,setCases] = useState<CaseFile[]>([])
  const [activeId,setActiveId] = useState<string | null>(null)
  const [busy,setBusy] = useState(false)
  const [notice,setNotice] = useState('Moteur local prêt · aucune donnée envoyée')
  useEffect(() => { getCases().then(setCases) }, [])
  const grouped = useMemo(() => methods.reduce<Record<string, typeof methods[number][]>>((acc,m) => { (acc[m[1]] ||= []).push(m); return acc },{}),[])
  const run = () => {
    setBusy(true)
    const result = analyze(input)
    setFindings(result.findings)
    setObservations(result.observations)
    setNotice(result.findings.length ? `${result.findings.length} pistes générées · à vérifier` : 'Analyse terminée · aucune piste automatique concluante')
    setBusy(false)
  }
  const persist = async () => {
    if (!input.trim()) { setNotice('Ajoute d’abord les éléments de ton énigme.'); return }
    const now = new Date().toISOString()
    const item: CaseFile = { id: activeId || crypto.randomUUID(), title: title.trim() || 'Enquête sans titre', content: input, createdAt: cases.find(c=>c.id===activeId)?.createdAt || now, updatedAt: now }
    await saveCase(item); setCases(await getCases()); setActiveId(item.id); setNotice('Enquête enregistrée sur cet appareil.')
  }
  const openCase = (item: CaseFile) => { setActiveId(item.id); setTitle(item.title); setInput(item.content); setFindings([]); setObservations([]); setTab('lab'); setNotice('Enquête chargée.') }
  const newCase = () => { setActiveId(null); setTitle('Nouvelle enquête'); setInput(''); setFindings([]); setObservations([]); setTab('lab') }
  const exportData = () => {
    const blob = new Blob([JSON.stringify({ app:'ENIGMA', version:1, exportedAt:new Date().toISOString(), cases },null,2)],{type:'application/json'})
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download='enigma-sauvegarde.json'; a.click(); URL.revokeObjectURL(url)
  }
  const importData = async (file?: File) => {
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      if (!Array.isArray(parsed.cases)) throw new Error('Format invalide')
      for (const item of parsed.cases) await saveCase(item as CaseFile)
      setCases(await getCases()); setNotice('Sauvegarde importée.')
    } catch { setNotice('Import impossible : fichier JSON invalide.') }
  }
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">✳</div><div><strong>ÉNIGMA</strong><small>LABORATOIRE D’ENQUÊTE</small></div></div>
      <button className={tab==='lab'?'nav active':'nav'} onClick={()=>setTab('lab')}><FlaskConical size={18}/> Laboratoire</button>
      <button className={tab==='cases'?'nav active':'nav'} onClick={()=>setTab('cases')}><FolderOpen size={18}/> Mes enquêtes <span>{cases.length}</span></button>
      <button className={tab==='tools'?'nav active':'nav'} onClick={()=>setTab('tools')}><WandSparkles size={18}/> Boîte à outils</button>
      <button className={tab==='library'?'nav active':'nav'} onClick={()=>setTab('library')}><BookOpen size={18}/> Méthodes</button>
      <div className="sidebar-bottom"><div className="privacy"><ShieldCheck size={17}/><div><b>Traitement local</b><small>Les textes restent sur cet appareil.</small></div></div><small className="version">ÉNIGMA V1.0 · BÊTA</small></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="eyebrow">LABORATOIRE DE RÉSOLUTION</span><h1>{tab==='lab'?'Nouvelle investigation':tab==='cases'?'Mes enquêtes':tab==='tools'?'Boîte à outils':'Bibliothèque des méthodes'}</h1></div><div className="top-actions"><span className="local-pill"><span/> Hors ligne compatible</span><button className="icon-btn" title="Nouvelle enquête" onClick={newCase}><Plus/></button></div></header>
      {tab==='lab' && <div className="workspace">
        <section className="intro"><div className="intro-icon"><Sparkles/></div><div><h2>Chaque indice compte.</h2><p>Présente ton énigme. ÉNIGMA explore des mécanismes classiques et propose des pistes vérifiables.</p></div></section>
        <div className="editor-card"><div className="card-heading"><div><span className="eyebrow">DOSSIER D’ENQUÊTE</span><input className="title-input" value={title} onChange={e=>setTitle(e.target.value)} aria-label="Titre de l'enquête"/></div><button className="subtle-btn" onClick={persist}><Archive size={16}/> Enregistrer</button></div><textarea value={input} onChange={e=>setInput(e.target.value)} placeholder="Colle ici le texte, les nombres, les indices ou les observations de ton énigme…" rows={8}/><div className="editor-footer"><span>{input.length} caractères · analyse exécutée localement</span><button className="primary-btn" disabled={!input.trim()||busy} onClick={run}><Sparkles size={16}/> Analyser les indices</button></div></div>
        {(findings.length>0 || observations.length>0) && <section className="results"><div className="section-title"><div><span className="eyebrow">RÉSULTATS DE L’EXPLORATION</span><h2>{findings.length} piste(s) à examiner</h2></div><span className="status"><Activity size={14}/> Analyse terminée</span></div>{observations.map((o,i)=><div className="observation" key={i}><Lightbulb size={16}/>{o}</div>)}{findings.map(f=><article className="finding" key={f.id}><div className="finding-top"><div><span className="category">{f.category}</span><h3>{f.method}</h3></div><span className="confidence">Pertinence indicative : {Math.round(f.score*100)}%</span></div><p>{f.explanation}</p><pre>{f.output}</pre><button className="subtle-btn" onClick={()=>setInput(f.output)}><ChevronRight size={15}/> Utiliser ce résultat comme nouvel indice</button></article>)}</section>}
        <div className="notice"><CircleHelp size={16}/>{notice}. Une piste proposée n’est pas une solution démontrée.</div>
      </div>}
      {tab==='cases' && <div className="page-content"><div className="page-tools"><p>Les enquêtes sont conservées dans le stockage de ce navigateur.</p><div><button className="subtle-btn" onClick={exportData}><ArrowDownToLine size={16}/> Exporter</button><label className="subtle-btn file-label"><ArrowUpFromLine size={16}/> Importer<input type="file" accept="application/json" hidden onChange={e=>importData(e.target.files?.[0])}/></label><button className="primary-btn" onClick={newCase}><FilePlus2 size={16}/> Nouvelle enquête</button></div></div>{cases.length===0?<div className="empty"><FolderOpen size={32}/><h2>Aucune enquête enregistrée</h2><p>Crée une enquête dans le laboratoire pour la retrouver ici.</p></div>:<div className="case-list">{cases.map(c=><article className="case-row" key={c.id}><button className="case-open" onClick={()=>openCase(c)}><FolderOpen/><span><b>{c.title}</b><small>Modifiée le {new Date(c.updatedAt).toLocaleString('fr-FR')} · {c.content.length} caractères</small></span><ChevronRight/></button><button className="icon-btn danger" title="Supprimer" onClick={async()=>{if(confirm('Supprimer cette enquête ?')){await removeCase(c.id);setCases(await getCases())}}}><Trash2 size={17}/></button></article>)}</div>}</div>}
      {tab==='tools' && <div className="page-content"><div className="intro"><div className="intro-icon"><WandSparkles/></div><div><h2>Décodeurs fondamentaux</h2><p>Les outils automatiques de la V1 sont accessibles depuis le laboratoire. Colle un contenu pour lancer les tests adaptés.</p></div></div><div className="tool-grid">{methods.slice(0,8).map(m=><article className="tool-card" key={m[0]}><span>{m[1]}</span><h3>{m[0]}</h3><p>{m[2]}</p><button className="subtle-btn" onClick={()=>setTab('lab')}>Ouvrir le laboratoire <ChevronRight size={15}/></button></article>)}</div></div>}
      {tab==='library' && <div className="page-content"><div className="intro"><div className="intro-icon"><BookOpen/></div><div><h2>Un répertoire évolutif</h2><p>Premières fiches méthodologiques intégrées. Les méthodes seront enrichies et testées au fil des enquêtes.</p></div></div>{Object.entries(grouped).map(([group,items])=><section className="method-group" key={group}><h2>{group}</h2>{items.map(m=><div className="method-row" key={m[0]}><div><b>{m[0]}</b><p>{m[2]}</p></div><CheckCircle2 size={17}/></div>)}</section>)}</div>}
      <footer className="footer">ÉNIGMA · Un laboratoire, pas une boîte noire. <span>V1.0 · fonctionnement local</span></footer>
    </main>
  </div>
}