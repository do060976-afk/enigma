import { useEffect, useMemo, useState } from 'react'
import { Activity, Archive, ArrowDownToLine, ArrowUpFromLine, BookOpen, CheckCircle2, ChevronRight, CircleHelp, FilePlus2, FlaskConical, FolderOpen, Lightbulb, Plus, ShieldCheck, Sparkles, Trash2, WandSparkles, ImagePlus, X, ZoomIn, Eye } from 'lucide-react'
import { analyze, methods, type Finding } from './engine'
import { getCases, removeCase, saveCase, type CaseFile } from './storage'

type Tab = 'lab' | 'cases' | 'tools' | 'library'
export default function App() {
  const [tab,setTab] = useState<Tab>('lab')
  const [input,setInput] = useState('')
  const [title,setTitle] = useState('Nouvelle enquête')
  const [findings,setFindings] = useState<Finding[]>([])
  const [observations,setObservations] = useState<string[]>([])
  const [imageDataUrl,setImageDataUrl] = useState<string>('')
  const [imageName,setImageName] = useState('')
  const [visualNotes,setVisualNotes] = useState('')
  const [hypotheses,setHypotheses] = useState('')
  const [hintLevel,setHintLevel] = useState(0)
  const [zoomOpen,setZoomOpen] = useState(false)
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
    if (!input.trim() && !imageDataUrl && !visualNotes.trim()) { setNotice('Ajoute un texte, une image ou des observations avant d’enregistrer.'); return }
    const now = new Date().toISOString()
    const item: CaseFile = { id: activeId || crypto.randomUUID(), title: title.trim() || 'Enquête sans titre', content: input, imageDataUrl: imageDataUrl || undefined, imageName: imageName || undefined, visualNotes, hypotheses, createdAt: cases.find(c=>c.id===activeId)?.createdAt || now, updatedAt: now }
    try { await saveCase(item); setCases(await getCases()); setActiveId(item.id); setNotice('Enquête enregistrée sur cet appareil.') } catch { setNotice('Enregistrement impossible. Vérifie que le navigateur autorise le stockage local et que l’espace disponible est suffisant.') }
  }
  const openCase = (item: CaseFile) => { setActiveId(item.id); setTitle(item.title); setInput(item.content); setImageDataUrl(item.imageDataUrl || ''); setImageName(item.imageName || ''); setVisualNotes(item.visualNotes || ''); setHypotheses(item.hypotheses || ''); setHintLevel(0); setFindings([]); setObservations([]); setTab('lab'); setNotice('Enquête chargée.') }
  const newCase = () => { setActiveId(null); setTitle('Nouvelle enquête'); setInput(''); setImageDataUrl(''); setImageName(''); setVisualNotes(''); setHypotheses(''); setHintLevel(0); setFindings([]); setObservations([]); setTab('lab') }
  const loadImage = (file?: File) => { if (!file) return; if (!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type)) { setNotice('Format non reconnu : choisis une image JPG, PNG, WEBP ou GIF.'); return }; if (file.size > 12 * 1024 * 1024) { setNotice('Image trop volumineuse (maximum 12 Mo).'); return }; const reader = new FileReader(); reader.onload = () => { setImageDataUrl(String(reader.result || '')); setImageName(file.name); setNotice('Image chargée localement. Elle sera conservée avec cette enquête.') }; reader.onerror = () => setNotice('Impossible de lire cette image.'); reader.readAsDataURL(file) }
  const hints = ['Commence par séparer les éléments certains (objets, cases, couleurs) des interprétations.','Repère précisément la structure : nombre de lignes, colonnes, cases occupées et cases vides.','Traduis chaque règle en contrainte vérifiable. Pour un équilibre, précise les directions et ce qui doit être égal ou compensé.','Teste une hypothèse à la fois, note ce qu’elle explique et ce qu’elle contredit. Ne conclus que si toutes les contraintes sont satisfaites.']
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
      <div className="sidebar-bottom"><div className="privacy"><ShieldCheck size={17}/><div><b>Traitement local</b><small>Textes et images restent sur cet appareil.</small></div></div><small className="version">ÉNIGMA V1.1 · BÊTA</small></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><span className="eyebrow">LABORATOIRE DE RÉSOLUTION</span><h1>{tab==='lab'?'Nouvelle investigation':tab==='cases'?'Mes enquêtes':tab==='tools'?'Boîte à outils':'Bibliothèque des méthodes'}</h1></div><div className="top-actions"><span className="local-pill"><span/> Hors ligne compatible</span><button className="icon-btn" title="Nouvelle enquête" onClick={newCase}><Plus/></button></div></header>
      {tab==='lab' && <div className="workspace">
        <section className="intro"><div className="intro-icon"><Sparkles/></div><div><h2>Chaque indice compte.</h2><p>Présente ton énigme. ÉNIGMA explore des mécanismes classiques et propose des pistes vérifiables.</p></div></section>
        <section className="image-lab editor-card">
          <div className="card-heading"><div><span className="eyebrow">ANALYSE VISUELLE · MODE LOCAL</span><h2 className="panel-title">Importer une énigme en image</h2></div><label className="primary-btn upload-btn"><ImagePlus size={16}/> Choisir une image<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={e=>loadImage(e.target.files?.[0])}/></label></div>
          {!imageDataUrl ? <label className="drop-zone" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();loadImage(e.dataTransfer.files?.[0])}}><ImagePlus size={28}/><b>Dépose ton image ici ou clique pour la choisir</b><span>JPG, PNG, WEBP ou GIF · 12 Mo maximum · conservée sur cet appareil</span><input type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={e=>loadImage(e.target.files?.[0])}/></label> : <div className="image-preview-wrap"><div className="image-preview-head"><span><Eye size={15}/> {imageName}</span><div><button className="subtle-btn" onClick={()=>setZoomOpen(true)}><ZoomIn size={15}/> Agrandir</button><button className="icon-btn danger" title="Retirer l’image" onClick={()=>{setImageDataUrl('');setImageName('')}}><X size={16}/></button></div></div><img className="image-preview" src={imageDataUrl} alt="Énigme importée"/></div>}
          <div className="visual-fields"><label><span>Observations visuelles</span><textarea rows={4} value={visualNotes} onChange={e=>setVisualNotes(e.target.value)} placeholder="Ex. : grille de 4 lignes et 4 colonnes ; 10 cases occupées ; boules de couleurs et motifs différents ; cases vides encadrées…"/></label><label><span>Hypothèses et déductions</span><textarea rows={3} value={hypotheses} onChange={e=>setHypotheses(e.target.value)} placeholder="Note ici les hypothèses, les essais et les contradictions."/></label></div>
          <div className="hint-panel"><div><span className="eyebrow">AIDE À L’INVESTIGATION</span><b>Une étape à la fois</b><p>{hintLevel===0?'Aucune aide affichée : observe librement, ou demande un premier indice méthodologique.':hints[hintLevel-1]}</p></div><button className="subtle-btn" onClick={()=>setHintLevel(v=>Math.min(4,v+1))} disabled={hintLevel>=4}>Indice {hintLevel>=4?'terminé':`${hintLevel+1}/4`} <ChevronRight size={15}/></button></div>
        </section>
        {zoomOpen && imageDataUrl && <div className="image-modal" role="dialog" aria-modal="true" aria-label="Image agrandie" onClick={()=>setZoomOpen(false)}><button className="icon-btn modal-close" onClick={()=>setZoomOpen(false)}><X/></button><img src={imageDataUrl} alt="Énigme agrandie"/></div>}
        <div className="editor-card"><div className="card-heading"><div><span className="eyebrow">DOSSIER D’ENQUÊTE</span><input className="title-input" value={title} onChange={e=>setTitle(e.target.value)} aria-label="Titre de l'enquête"/></div><button className="subtle-btn" onClick={persist}><Archive size={16}/> Enregistrer</button></div><textarea value={input} onChange={e=>setInput(e.target.value)} placeholder="Colle ici le texte, les nombres, les indices ou les observations de ton énigme…" rows={8}/><div className="editor-footer"><span>{input.length} caractères · analyse exécutée localement</span><button className="primary-btn" disabled={!input.trim()||busy} onClick={run}><Sparkles size={16}/> Analyser les indices</button></div></div>
        {(findings.length>0 || observations.length>0) && <section className="results"><div className="section-title"><div><span className="eyebrow">RÉSULTATS DE L’EXPLORATION</span><h2>{findings.length} piste(s) à examiner</h2></div><span className="status"><Activity size={14}/> Analyse terminée</span></div>{observations.map((o,i)=><div className="observation" key={i}><Lightbulb size={16}/>{o}</div>)}{findings.map(f=><article className="finding" key={f.id}><div className="finding-top"><div><span className="category">{f.category}</span><h3>{f.method}</h3></div><span className="confidence">Pertinence indicative : {Math.round(f.score*100)}%</span></div><p>{f.explanation}</p><pre>{f.output}</pre><button className="subtle-btn" onClick={()=>setInput(f.output)}><ChevronRight size={15}/> Utiliser ce résultat comme nouvel indice</button></article>)}</section>}
        <div className="notice"><CircleHelp size={16}/>{notice}. Une piste proposée n’est pas une solution démontrée. L’image n’est pas analysée automatiquement : les observations sont saisies par l’enquêteur.</div>
      </div>}
      {tab==='cases' && <div className="page-content"><div className="page-tools"><p>Les enquêtes sont conservées dans le stockage de ce navigateur.</p><div><button className="subtle-btn" onClick={exportData}><ArrowDownToLine size={16}/> Exporter</button><label className="subtle-btn file-label"><ArrowUpFromLine size={16}/> Importer<input type="file" accept="application/json" hidden onChange={e=>importData(e.target.files?.[0])}/></label><button className="primary-btn" onClick={newCase}><FilePlus2 size={16}/> Nouvelle enquête</button></div></div>{cases.length===0?<div className="empty"><FolderOpen size={32}/><h2>Aucune enquête enregistrée</h2><p>Crée une enquête dans le laboratoire pour la retrouver ici.</p></div>:<div className="case-list">{cases.map(c=><article className="case-row" key={c.id}><button className="case-open" onClick={()=>openCase(c)}><FolderOpen/><span><b>{c.title}</b><small>Modifiée le {new Date(c.updatedAt).toLocaleString('fr-FR')} · {c.content.length} caractères</small></span><ChevronRight/></button><button className="icon-btn danger" title="Supprimer" onClick={async()=>{if(confirm('Supprimer cette enquête ?')){await removeCase(c.id);setCases(await getCases())}}}><Trash2 size={17}/></button></article>)}</div>}</div>}
      {tab==='tools' && <div className="page-content"><div className="intro"><div className="intro-icon"><WandSparkles/></div><div><h2>Décodeurs fondamentaux</h2><p>Les outils automatiques de la V1 sont accessibles depuis le laboratoire. Colle un contenu pour lancer les tests adaptés.</p></div></div><div className="tool-grid">{methods.slice(0,8).map(m=><article className="tool-card" key={m[0]}><span>{m[1]}</span><h3>{m[0]}</h3><p>{m[2]}</p><button className="subtle-btn" onClick={()=>setTab('lab')}>Ouvrir le laboratoire <ChevronRight size={15}/></button></article>)}</div></div>}
      {tab==='library' && <div className="page-content"><div className="intro"><div className="intro-icon"><BookOpen/></div><div><h2>Un répertoire évolutif</h2><p>Premières fiches méthodologiques intégrées. Les méthodes seront enrichies et testées au fil des enquêtes.</p></div></div>{Object.entries(grouped).map(([group,items])=><section className="method-group" key={group}><h2>{group}</h2>{items.map(m=><div className="method-row" key={m[0]}><div><b>{m[0]}</b><p>{m[2]}</p></div><CheckCircle2 size={17}/></div>)}</section>)}</div>}
      <footer className="footer">ÉNIGMA · Un laboratoire, pas une boîte noire. <span>V1.1 · fonctionnement local</span></footer>
    </main>
  </div>
}