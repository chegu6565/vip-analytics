import { useEffect, useMemo, useState } from 'react'
import {
  Activity, BarChart3, CircleHelp, ClipboardList, Crown, Gamepad2,
  LayoutDashboard, LogOut, Plus, ShieldCheck, Sparkles, TrendingUp, X
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from './supabase'

const demoRows = [
  { id: 1, game: 'Chick VIP', result: '2.40x', date: 'Bugün · 00:42', status: 'Kayıtlı örnek' },
  { id: 2, game: 'Crash', result: '1.85x', date: 'Bugün · 00:18', status: 'Kayıtlı örnek' },
  { id: 3, game: 'Chick VIP', result: '4.10x', date: 'Dün · 23:51', status: 'Kayıtlı örnek' },
]

function App() {
  const [session, setSession] = useState(null)
  const [authBusy, setAuthBusy] = useState(false)
  const [authError, setAuthError] = useState('')
  const [notice, setNotice] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authMode, setAuthMode] = useState('login')
  const [active, setActive] = useState('overview')
  const [game, setGame] = useState('Chick VIP')
  const [result, setResult] = useState('')
  const [records, setRecords] = useState(() => {
    try { return JSON.parse(localStorage.getItem('vip-analytics-records') || '[]') }
    catch { return [] }
  })

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    localStorage.setItem('vip-analytics-records', JSON.stringify(records))
  }, [records])

  const allRecords = useMemo(() => [...records, ...demoRows], [records])
  const stats = useMemo(() => {
    const own = records.length
    const vals = records.map(r => Number(r.result)).filter(Number.isFinite)
    const avg = vals.length ? (vals.reduce((a,b) => a+b, 0) / vals.length).toFixed(2) : '—'
    return { own, avg }
  }, [records])

  async function handleAuth(e) {
    e.preventDefault()
    setAuthError('')
    setNotice('')
    if (!supabase) return
    setAuthBusy(true)
    try {
      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        if (data.session) setNotice('Hesabın oluşturuldu ve oturum açıldı.')
        else setNotice('Kayıt başarılı. E-posta doğrulaması gerekiyorsa gelen kutunu kontrol et.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (err) {
      setAuthError(err.message || 'İşlem tamamlanamadı.')
    } finally {
      setAuthBusy(false)
    }
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) setAuthError(error.message)
  }

  function addRecord(e) {
    e.preventDefault()
    const n = Number(result)
    if (!Number.isFinite(n) || n <= 0) return
    setRecords(prev => [{ id: crypto.randomUUID(), game, result: n.toFixed(2) + 'x', date: new Date().toLocaleString('tr-TR'), status: 'Yerel kayıt' }, ...prev])
    setResult('')
    setNotice('Sonuç bu cihazda kaydedildi. Henüz bulut veritabanına yazılmıyor.')
  }

  function exportCsv() {
    const rows = [['Oyun', 'Sonuç', 'Tarih', 'Durum'], ...allRecords.map(r => [r.game, r.result, r.date, r.status])]
    const csv = '\uFEFF' + rows.map(row => row.map(v => `"${String(v).replaceAll('"', '""')}"`).join(';')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'vip-analytics-kayitlari.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  if (!isSupabaseConfigured) return <SetupScreen />

  if (!session) return (
    <div className="auth-shell">
      <div className="auth-card">
        <Brand />
        <div className="eyebrow">ÜYELİK MERKEZİ</div>
        <h1>{authMode === 'login' ? 'Tekrar hoş geldin.' : 'Hesabını oluştur.'}</h1>
        <p className="muted">VIP Analytics hesabına güvenli şekilde eriş.</p>
        <form onSubmit={handleAuth} className="auth-form">
          <label>E-posta<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="ornek@email.com" /></label>
          <label>Şifre<input type="password" minLength="6" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} required value={password} onChange={e=>setPassword(e.target.value)} placeholder="En az 6 karakter" /></label>
          {authError && <div className="alert error">{authError}</div>}
          {notice && <div className="alert success">{notice}</div>}
          <button className="primary full" disabled={authBusy}>{authBusy ? 'İşleniyor…' : authMode === 'login' ? 'Giriş yap' : 'Hesap oluştur'}</button>
        </form>
        <button className="text-button" onClick={()=>{setAuthMode(authMode === 'login' ? 'signup' : 'login');setAuthError('');setNotice('')}}>
          {authMode === 'login' ? 'Henüz hesabın yok mu? Kayıt ol' : 'Zaten hesabın var mı? Giriş yap'}
        </button>
        <div className="secure-note"><ShieldCheck size={15}/> Supabase Auth ile korunan oturum</div>
      </div>
    </div>
  )

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Brand />
        <div className="side-label">ÇALIŞMA ALANI</div>
        <nav>
          <button className={active==='overview'?'selected':''} onClick={()=>setActive('overview')}><LayoutDashboard/> Genel Bakış</button>
          <button className={active==='analysis'?'selected':''} onClick={()=>setActive('analysis')}><BarChart3/> Analiz</button>
          <button className={active==='history'?'selected':''} onClick={()=>setActive('history')}><ClipboardList/> Geçmiş</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="plan-card"><Crown size={17}/><div><b>VIP Alanı</b><small>Üyelik altyapısı hazır</small></div></div>
          <button className="logout" onClick={signOut}><LogOut/> Oturumu kapat</button>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div><div className="eyebrow">VIP ANALYTICS / PANEL</div><h2>{active==='overview'?'Genel Bakış':active==='analysis'?'Analiz Merkezi':'Sonuç Geçmişi'}</h2></div>
          <div className="user-pill"><span className="online-dot"/>{session.user.email}</div>
        </header>
        {notice && <div className="alert info"><span>{notice}</span><button onClick={()=>setNotice('')}><X size={16}/></button></div>}
        {authError && <div className="alert error">{authError}</div>}
        {active === 'overview' && <>
          <section className="welcome"><div><div className="eyebrow gold">ANALİZ, KAYIT, TAKİP</div><h1>Verini gör.<br/><span>Kararını kendin ver.</span></h1><p>Oyun sonuçlarını kaydet, geçmişini incele ve ölçülebilir istatistiklerini takip et.</p></div><div className="welcome-icon"><Sparkles size={48}/></div></section>
          <section className="stats-grid">
            <Stat icon={<ClipboardList/>} label="Kişisel kayıt" value={stats.own} sub="Bu cihazda eklenen sonuçlar"/>
            <Stat icon={<Activity/>} label="Kişisel ortalama" value={stats.avg} sub="Sayısal kayıtların ortalaması"/>
            <Stat icon={<TrendingUp/>} label="Takip edilen oyun" value="2" sub="Örnek arayüz kategorisi"/>
          </section>
          <section className="content-grid">
            <div className="panel"><div className="panel-head"><div><h3>Sonuç ekle</h3><p>Manuel kayıt oluştur</p></div><span className="panel-icon"><Plus/></span></div>
              <form className="record-form" onSubmit={addRecord}><label>Oyun<select value={game} onChange={e=>setGame(e.target.value)}><option>Chick VIP</option><option>Crash</option><option>Diğer</option></select></label><label>Sonuç çarpanı<input type="number" min="0.01" step="0.01" required value={result} onChange={e=>setResult(e.target.value)} placeholder="Örn. 2.50"/></label><button className="primary"><Plus size={17}/> Kaydet</button></form>
            </div>
            <div className="panel insight"><div className="panel-head"><div><h3>Veri notu</h3><p>Şeffaf analiz ilkesi</p></div><CircleHelp/></div><p>Geçmiş sonuçlar gelecekteki bağımsız oyun turlarını garanti etmez. Bu panel sonuçları kaydetmek ve betimsel istatistikleri incelemek içindir; kesin tahmin veya kazanç vaadi sunmaz.</p></div>
          </section>
          <Records rows={allRecords.slice(0,5)}/>
        </>}
        {active === 'analysis' && <><div className="panel"><h3>Analiz merkezi</h3><p className="muted">Şu an yalnızca bu cihazda kaydettiğin sonuçlar için temel betimsel özet sunuluyor.</p><div className="stats-grid compact"><Stat label="Kişisel kayıt" value={stats.own}/><Stat label="Kişisel ortalama" value={stats.avg}/></div><p className="small muted">Gerçek zamanlı oyun sağlayıcı verisi veya doğrulanmış geçmiş veri kaynağı bağlı değil.</p></div></>}
        {active === 'history' && <Records rows={allRecords} exportCsv={exportCsv}/>}
        <footer>VIP ANALYTICS <span>•</span> Veri odaklı takip paneli</footer>
      </main>
    </div>
  )
}

function Brand(){return <div className="brand"><div className="brand-mark"><Crown size={20}/></div><div><b>VIP ANALYTICS</b><small>PRECISION DASHBOARD</small></div></div>}
function Stat({icon,label,value,sub}){return <div className="stat-card">{icon&&<div className="stat-icon">{icon}</div>}<div className="stat-label">{label}</div><div className="stat-value">{value}</div>{sub&&<div className="stat-sub">{sub}</div>}</div>}
function Records({rows,exportCsv}){return <section className="panel records"><div className="panel-head"><div><h3>Son kayıtlar</h3><p>Örnek kayıtlar ve bu cihazdaki kayıtların</p></div>{exportCsv&&<button className="secondary" onClick={exportCsv}>CSV dışa aktar</button>}</div><div className="table-wrap"><table><thead><tr><th>OYUN</th><th>SONUÇ</th><th>TARİH</th><th>KAYIT TÜRÜ</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.game}</td><td className="result-cell">{r.result}</td><td>{r.date}</td><td><span className="tag">{r.status}</span></td></tr>)}</tbody></table></div><p className="small muted">“Kayıtlı örnek” satırları demo verisidir; gerçek oyun sağlayıcısından alınmamıştır.</p></section>}
function SetupScreen(){return <div className="auth-shell"><div className="auth-card"><Brand/><div className="eyebrow">İLK KURULUM</div><h1>Bağlantı ayarları eksik.</h1><p className="muted">Proje klasöründe <code>.env.local</code> dosyası oluştur ve aşağıdaki değişkenleri ekle:</p><pre>{`VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co\nVITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...`}</pre><p className="muted small">Ardından geliştirme sunucusunu yeniden başlat. Secret veya service_role anahtarını buraya yazma.</p></div></div>}

export default App