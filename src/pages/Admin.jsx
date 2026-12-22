import AppSelect from '../components/AppSelect'
import { useEffect, useMemo, useState } from 'react'
import { Activity, Database, History, MessageSquare, Palette, Pencil, Plus, Search, Send, Trash2, UserRoundCheck, UserRoundX, Users } from 'lucide-react'
import { api, jsonBody } from '../lib/api'
import PasswordInput from '../components/PasswordInput'
import { useApp } from '../App'
import Modal from '../components/Modal'
import OperationsPanel from '../components/OperationsPanel'
import ResourcePolicyPanel from '../components/ResourcePolicyPanel'
import ExploreSettings from '../components/ExploreSettings'
import EmptyState from '../components/EmptyState'
import SettingsSection from '../components/SettingsSection'
import SettingsWorkspace from '../components/SettingsWorkspace'
import AssistantSettings from '../components/AssistantSettings'
import AdminAnnouncements from '../components/AdminAnnouncements'
import GoogleMark from '../components/GoogleMark'
import UserSignins from '../components/UserSignins'
import { signinTime } from '../lib/signinTime'

const fresh = () => ({ username: '', email: '', password: '', role: 'user', active: true })
import { CategoryIcon } from '../lib/categoryIcons'

const freshCategory = () => ({ name: '', kind: 'expense', icon: 'circle', color: '#0a4173' })
const sections = [
  { id:'health', title:'Service health', description:'Scheduler, backups and service checks', icon:Activity },
  { id:'database', title:'Database usage', description:'Resource controls and usage history', icon:Database },
  { id:'explore', title:'Explore', description:'Mini games and virtual reward availability', icon:Activity },
  { id:'assistant', title:'Ask Budgetly', description:'AI availability and usage limits', icon:MessageSquare },
  { id:'users', title:'User management', description:'Accounts, roles and sign-in history', icon:Users },
  { id:'announcements', title:'Send message', description:'Send an announcement in Budgetly', icon:Send },
]

export default function Admin() {
  const { user, notify ,confirm} = useApp()
  const [rows, setRows] = useState([])
  const [signinUser, setSigninUser] = useState(null)
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(fresh())
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [categoryUser, setCategoryUser] = useState(null)
  const [categories, setCategories] = useState([])
  const [categoryForm, setCategoryForm] = useState(freshCategory())
  const [editingCategory, setEditingCategory] = useState(null)
  const [categoryBusy, setCategoryBusy] = useState(false)
  const [categoryError, setCategoryError] = useState('')

  const load = (signal) => api('/api/admin/users', {signal}).then(value => { if (!signal?.aborted) { setRows(value); setError('') } })
  useEffect(() => { const controller = new window.AbortController(); load(controller.signal).catch(err => { if (!controller.signal.aborted) setError(err.message) }); return () => controller.abort() }, [])
  const visible = useMemo(() => rows.filter(row => `${row.username} ${row.email} ${row.role}`.toLowerCase().includes(search.toLowerCase())), [rows, search])

  const show = row => {
    setEditing(row || null)
    setForm(row ? { username: row.username, email: row.email, role: row.role, active: row.active, password: '' } : fresh())
    setError('')
    setOpen(true)
  }

  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('')
    const payload = { ...form, email: form.email.trim(), username: form.username.trim() }
    if (editing && !payload.password) delete payload.password
    try {
      await api(editing ? `/api/admin/users/${editing.id}` : '/api/admin/users', { method: editing ? 'PUT' : 'POST', ...jsonBody(payload) })
      await load()
      setOpen(false)
      notify(editing ? 'User updated' : 'User created')
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  const remove = async row => {
    if (!await confirm(`Delete ${row.username}? This removes their budget data too.`)) return
    try {
      await api(`/api/admin/users/${row.id}`, { method: 'DELETE' })
      await load()
      notify('User deleted')
    } catch (err) { notify(err.message, 'error') }
  }

  const openCategories = async row => {
    setCategoryUser(row); setCategoryError(''); setEditingCategory(null); setCategoryForm(freshCategory())
    try { setCategories(await api(`/api/admin/users/${row.id}/categories`)) }
    catch (err) { setCategoryError(err.message) }
  }
  const saveCategory = async e => {
    e.preventDefault(); setCategoryBusy(true); setCategoryError('')
    try {
      const path = editingCategory ? `/api/admin/users/${categoryUser.id}/categories/${editingCategory.id}` : `/api/admin/users/${categoryUser.id}/categories`
      await api(path, { method: editingCategory ? 'PUT' : 'POST', ...jsonBody(categoryForm) })
      setCategories(await api(`/api/admin/users/${categoryUser.id}/categories`)); setEditingCategory(null); setCategoryForm(freshCategory()); notify(editingCategory ? 'Category updated' : 'Category added')
    } catch (err) { setCategoryError(err.message) } finally { setCategoryBusy(false) }
  }
  const removeCategory = async category => {
    if (!await confirm(`Delete ${category.name} for ${categoryUser.username}?`)) return
    try { await api(`/api/admin/users/${categoryUser.id}/categories/${category.id}`, { method: 'DELETE' }); setCategories(await api(`/api/admin/users/${categoryUser.id}/categories`)); notify('Category deleted') }
    catch (err) { notify(err.message, 'error') }
  }

  return <div className="admin-settings"><SettingsWorkspace admin sections={sections}>
    <SettingsSection title="Service health" settingsId="health"><OperationsPanel standalone={false}/></SettingsSection>
    <SettingsSection title="Database usage" settingsId="database"><ResourcePolicyPanel/></SettingsSection>
    <SettingsSection title="Explore" settingsId="explore"><ExploreSettings/></SettingsSection>
    <SettingsSection title="Ask Budgetly" settingsId="assistant"><AssistantSettings/></SettingsSection>
    <SettingsSection title="Send message" settingsId="announcements"><AdminAnnouncements/></SettingsSection>
    <SettingsSection title="User management" settingsId="users">
    {error && !open && <div className="form-error" role="alert">{error}<button className="button ghost small" onClick={()=>load().catch(err=>setError(err.message))}>Retry</button></div>}

    <section className="toolbar admin-user-toolbar">
      <div className="search-box"><Search size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search users" aria-label="Search users"/></div>
      <button className="button primary" onClick={() => show(null)}><Plus/>Add user</button>
    </section>

    <section className="admin-user-directory" aria-label="User directory">
      {!visible.length ? <EmptyState title="No users found" text="Try a different search or create a teammate."/> : <div className="user-table">
        {visible.map(row => <article className="user-row" key={row.id}>
          <span className={`round-icon ${row.active ? '' : 'inactive'}`}>{row.active ? <UserRoundCheck/> : <UserRoundX/>}</span>
          <div className="tx-main"><strong>{row.username}</strong><small className="user-email">{row.email}{row.signup_provider === 'google' && <GoogleMark size={14}/>}</small><small>Last sign-in: {signinTime(row.last_signed_in_at)}</small></div>
          <span className={`role-pill ${row.role}`}>{row.role}</span>
          <span className={`status-pill ${row.active ? 'active' : 'inactive'}`}>{row.active ? 'Active' : 'Inactive'}</span>
          <div className="row-actions always"><button onClick={() => setSigninUser(row)} aria-label={`Sign-in history for ${row.username}`} title="Sign-in history"><History size={16}/></button><button onClick={() => openCategories(row)} aria-label={`Manage categories for ${row.username}`} title="Manage categories"><Palette size={16}/></button><button onClick={() => show(row)} aria-label="Edit"><Pencil size={16}/></button><button className="danger" disabled={row.id === user.id} onClick={() => remove(row)} aria-label="Delete"><Trash2 size={16}/></button></div>
        </article>)}
      </div>}
    </section>
    </SettingsSection>
    </SettingsWorkspace>

    {signinUser && <UserSignins key={signinUser.id} account={signinUser} onClose={() => setSigninUser(null)}/>}

    <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit user' : 'Create user'} subtitle={editing ? 'Users choose their own password through a reset link.' : 'New users receive their own starter workspace.'}>
      <form onSubmit={submit} className="stack gap-16">
        <label className="field"><span>Name</span><input required value={form.username} onChange={e => setForm({...form, username: e.target.value})}/></label>
        <label className="field"><span>Email</span><input required type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})}/></label>
        <div className="form-grid two">
          <label className="field"><span>Role</span><AppSelect value={form.role} onChange={e => setForm({...form, role: e.target.value})}><option value="user">User</option><option value="admin">Admin</option></AppSelect></label>
          {!editing&&<label className="field"><span>Initial password</span><PasswordInput required minLength="12" value={form.password} onChange={e => setForm({...form, password: e.target.value})}/></label>}{editing&&<button type="button" className="button ghost" disabled={busy} onClick={async()=>{setBusy(true);try{await api(`/api/admin/users/${editing.id}/password-reset`,{method:"POST"});notify("Password reset link sent")}catch(e){setError(e.message)}finally{setBusy(false)}}}>Send password reset</button>}
        </div>
        <label className="check-row"><input type="checkbox" checked={form.active} onChange={e => setForm({...form, active: e.target.checked})}/><span>Account is active</span></label>
        {error && <div className="form-error">{error}</div>}
        <div className="modal-actions"><button className="button ghost" type="button" onClick={() => setOpen(false)}>Cancel</button><button className="button primary" disabled={busy}>{busy ? 'Saving...' : 'Save user'}</button></div>
      </form>
    </Modal>
    <Modal open={!!categoryUser} onClose={() => setCategoryUser(null)} title={`Categories · ${categoryUser?.username || ''}`} subtitle="Manage this account's income and expense categories.">
      <div className="admin-category-list">{categories.map(category => <div className="admin-category-row" key={category.id}><CategoryIcon name={category.name} type={category.kind} size={16}/><span><strong>{category.name}</strong><small>{category.kind}</small></span><button className="row-icon" onClick={() => { setEditingCategory(category); setCategoryForm({ name: category.name, kind: category.kind, icon: category.icon || 'circle', color: category.color || '#0a4173' }) }} aria-label={`Edit ${category.name}`}><Pencil size={14}/></button><button className="row-icon danger" onClick={() => removeCategory(category)} aria-label={`Delete ${category.name}`}><Trash2 size={14}/></button></div>)}</div>
      <form onSubmit={saveCategory} className="stack gap-12 admin-category-form"><h4>{editingCategory ? 'Edit category' : 'Add category'}</h4><label className="field"><span>Name</span><input required maxLength="100" value={categoryForm.name} onChange={e => setCategoryForm({ ...categoryForm, name: e.target.value })}/></label><div className="form-grid two"><label className="field"><span>Type</span><AppSelect value={categoryForm.kind} onChange={e => setCategoryForm({ ...categoryForm, kind: e.target.value })}><option value="expense">Expense</option><option value="income">Income</option></AppSelect></label><label className="field"><span>Accent</span><input type="color" value={categoryForm.color} onChange={e => setCategoryForm({ ...categoryForm, color: e.target.value })}/></label></div>{categoryError && <div className="form-error">{categoryError}</div>}<div className="button-row"><button type="button" className="button ghost" onClick={() => { setEditingCategory(null); setCategoryForm(freshCategory()) }}>Clear</button><button className="button primary" disabled={categoryBusy || !categoryForm.name.trim()}>{categoryBusy ? 'Saving...' : editingCategory ? 'Save category' : 'Add category'}</button></div></form>
    </Modal>
  </div>
}
