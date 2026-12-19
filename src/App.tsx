import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { ArrowDown, ArrowUp, ShoppingBasket, Check, ChevronDown, Clipboard, ClipboardList, Coffee, Copy, ListPlus, Pencil, Plus, Refrigerator, Settings, Sunrise, X } from 'lucide-react'
import { bundleTitle, categories, emptyGrocery, group, importNames, itemText, locations, people, singleLine, templateKey, titleForTodoist } from './model'
import type { Grocery, GroceryBundle, PlannerData, ShoppingItem } from './model'
import { usePlanner } from './storage'
import { readBackup } from './backup'
import { groceryIcon, iconOptions } from './groceryIcons'

function Dialog({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { ref.current?.showModal() }, [])
  return <dialog ref={ref} onCancel={close} aria-label={title}>
    <div className="dialog-heading">
      <h2>{title}</h2>
      <button className="icon-button" onClick={close} aria-label="Close"><X size={20} /></button>
    </div>
    {children}
  </dialog>
}

function ItemIcon({ item }: { item: Pick<Grocery, 'name' | 'category' | 'icon'> }) {
  const { Icon, tone } = groceryIcon(item)
  return <span className="grocery-icon" data-tone={tone} aria-hidden="true"><Icon strokeWidth={1.9} /></span>
}

function EditGrocery({ grocery, save, close }: { grocery?: Grocery; save: (item: typeof emptyGrocery & Pick<Grocery, 'icon'>) => void; close: () => void }) {
  const [form, setForm] = useState(grocery ? { ...grocery, icon: grocery.icon ?? '' } : { ...emptyGrocery, icon: '' })
  return <Dialog title={grocery ? 'Edit grocery' : 'New usual grocery'} close={close}>
    <form className="dialog-form" onSubmit={event => {
      event.preventDefault()
      const name = singleLine(form.name)
      if (name) save({ ...form, name, category: singleLine(form.category) || 'Other', quantity: singleLine(form.quantity), unit: singleLine(form.unit) })
    }}>
      <label>Name<input value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} maxLength={120} required autoFocus /></label>
      <div className="form-grid">
        <label>Category<input list="categories" value={form.category} onChange={event => setForm({ ...form, category: event.target.value })} maxLength={40} /></label>
        <datalist id="categories">{categories.map(category => <option key={category} value={category} />)}</datalist>
        <label>Location<select value={form.location} onChange={event => setForm({ ...form, location: event.target.value as Grocery['location'] })}>{locations.map(location => <option key={location}>{location}</option>)}</select></label>
        <label>Quantity<input value={form.quantity} onChange={event => setForm({ ...form, quantity: event.target.value })} maxLength={24} placeholder="e.g. 2" /></label>
        <label>Unit<input value={form.unit} onChange={event => setForm({ ...form, unit: event.target.value })} maxLength={24} placeholder="e.g. L" /></label>
      </div>
      <label>Icon<span className="icon-select"><ItemIcon item={form} /><select value={form.icon} onChange={event => setForm({ ...form, icon: event.target.value })}>
        <option value="">Automatic · {groceryIcon({ ...form, icon: '' }).label}</option>
        {form.icon && !iconOptions.some(option => option.icon === form.icon) && <option value={form.icon}>Current · {groceryIcon(form).label}</option>}
        {iconOptions.map(({ icon, label }) => <option key={icon} value={icon}>{label}</option>)}
      </select></span></label>
      <label>Usually for<select value={form.usualUser} onChange={event => setForm({ ...form, usualUser: event.target.value as Grocery['usualUser'] })}><option value="">Unspecified</option><option>Refo</option><option>Hanna</option><option>Both</option></select></label>
      <label>Note<textarea value={form.note} onChange={event => setForm({ ...form, note: event.target.value })} maxLength={250} rows={2} /></label>
      <button className="primary" type="submit">Save grocery</button>
    </form>
  </Dialog>
}

function EditBundle({ bundle, template, save, remove, close }: {
  bundle?: GroceryBundle
  template: Grocery[]
  save: (bundle: Omit<GroceryBundle, 'id'>) => void
  remove?: () => void
  close: () => void
}) {
  const [name, setName] = useState(bundle?.name ?? '')
  const [person, setPerson] = useState<GroceryBundle['person']>(bundle?.person ?? 'Both')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(() => new Set(bundle?.groceryIds))
  const selectedGroceries = template.filter(item => selected.has(item.id))
  const available = template.filter(item => !selected.has(item.id)
    && item.name.toLowerCase().includes(search.trim().toLowerCase()))
  function addItem(id: string) {
    setSelected(current => new Set([...current, id]))
  }
  function removeItem(id: string) {
    setSelected(current => new Set([...current].filter(itemId => itemId !== id)))
  }
  return <Dialog title={bundle ? `Edit ${bundleTitle(bundle)}` : 'New bundle'} close={close}>
    <form className="dialog-form bundle-form" onSubmit={event => {
      event.preventDefault()
      if (singleLine(name) && (bundle || selectedGroceries.length)) {
        save({ name: singleLine(name), person, groceryIds: selectedGroceries.map(item => item.id) })
      }
    }}>
      <div className="form-grid">
        <label>Bundle name<input required value={name} onChange={event => setName(event.target.value)} placeholder="Breakfast" maxLength={50} /></label>
        <label>For<select value={person} onChange={event => setPerson(event.target.value as GroceryBundle['person'])}>
          {people.map(person => <option key={person}>{person}</option>)}
        </select></label>
      </div>
      <section className="bundle-picker" aria-labelledby="bundle-current">
        <h3 id="bundle-current">In this bundle · {selectedGroceries.length}</h3>
        {selectedGroceries.length ? <ul>
          {selectedGroceries.map(item => <li className="bundle-option" key={item.id}>
            <ItemIcon item={item} /><span>{item.name}</span>
            <button type="button" className="secondary" aria-label={`Remove ${item.name} from bundle`} onClick={() => removeItem(item.id)}>Remove</button>
          </li>)}
        </ul> : <p>Pick groceries from the list below.</p>}
      </section>
      <section className="bundle-picker" aria-labelledby="bundle-available">
        <h3 id="bundle-available">Add from usual groceries</h3>
        <label className="sr-only" htmlFor="bundle-search">Find usual groceries</label>
        <input id="bundle-search" type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search groceries" />
        <ul>{available.map(item => <li className="bundle-option" key={item.id}>
          <ItemIcon item={item} /><span>{item.name}</span>
          <button type="button" className="secondary" aria-label={`Add ${item.name} to bundle`} onClick={() => addItem(item.id)}>Add</button>
        </li>)}</ul>
        {!available.length && <p>{search.trim() ? 'No matching groceries to add.' : 'Add more items in Usual groceries to see them here.'}</p>}
      </section>
      <div className="bundle-footer">
        {remove && <button className="text-button bundle-delete" type="button" onClick={remove}>Delete bundle</button>}
        <button className="primary" type="submit" disabled={!singleLine(name) || (!bundle && !selectedGroceries.length)}>
          {bundle ? 'Save changes' : 'Save bundle'}
        </button>
      </div>
    </form>
  </Dialog>
}

function JoinHousehold({ join }: { join: (fullName: string, invite: string) => Promise<void> }) {
  const invite = new URLSearchParams(location.hash.slice(1)).get('invite')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const validInvite = Boolean(invite && /^[0-9a-f]{48}$/.test(invite))
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!invite || busy) return
    const fullName = singleLine(String(new FormData(event.currentTarget).get('fullName') ?? ''))
    if (fullName.length < 2) {
      setMessage('Enter your full name.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      await join(fullName, invite)
      history.replaceState(null, '', location.pathname + location.search)
    } catch (error) {
      setMessage(typeof error === 'object' && error && 'code' in error && error.code === 'permission-denied'
        ? 'This invite is invalid or has reached its device limit.'
        : 'Could not join the shared list. Check your connection and try again.')
    } finally {
      setBusy(false)
    }
  }
  return <main className="login">
    <div className="brand-icon"><ShoppingBasket size={25} /></div>
    <h1>Groceries Planner</h1>
    {validInvite ? <>
      <p>Enter your name to join the shared grocery list.</p>
      <form className="dialog-form" onSubmit={submit}>
        <label>Full name<input name="fullName" autoComplete="name" minLength={2} maxLength={100} required /></label>
        <button className="primary" disabled={busy}>{busy ? 'Joining…' : 'Join shared list'}</button>
        {message && <p role="status">{message}</p>}
      </form>
    </> : <p>Open your private household invite on this device to join the shared list.</p>}
  </main>
}

type Mode = 'quick' | 'check'
type CopyPart = 'title' | 'items'
type Notice = { text: string; undo?: () => void }

export default function App() {
  const planner = usePlanner()
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const [mode, setMode] = useState<Mode>('quick')
  const [checkBy, setCheckBy] = useState<'location' | 'category'>('location')
  const [have, setHave] = useState<Set<string>>(() => new Set())
  const [editing, setEditing] = useState(false)
  const [editor, setEditor] = useState<Grocery | 'new' | null>(null)
  const [bundleEditor, setBundleEditor] = useState<GroceryBundle | 'new' | null>(null)
  const [importText, setImportText] = useState<string | null>(null)
  const [settings, setSettings] = useState(false)
  const [backup, setBackup] = useState<PlannerData | null>(null)
  const [importing, setImporting] = useState(false)
  const [backupError, setBackupError] = useState('')
  const [copied, setCopied] = useState<CopyPart | null>(null)
  const [manualCopy, setManualCopy] = useState<{ heading: string; text: string } | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)
  const copyTimer = useRef<number | undefined>(undefined)
  const template = planner.data.template.filter(item => !item.deleted).sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
  const shopping = [...planner.data.shopping].sort((a, b) => a.added - b.added || a.id.localeCompare(b.id))
  const open = shopping.filter(item => item.status === 'open')
  const done = shopping.filter(item => item.status === 'done')
  const openGroups = group(open, item => item.category, categories)
  const groupedTemplate = mode === 'check' && !editing && checkBy === 'location'
    ? group(template, item => item.location, locations)
    : group(template, item => item.category, categories)
  const selected = new Set(open.flatMap(item => item.groceryId ? [item.groceryId] : []))
  const templateById = new Map(template.map(item => [item.id, item]))
  const bundles = planner.data.bundles.filter(bundle => !bundle.deleted)
  const openNames = new Set(open.filter(item => !item.groceryId).map(item => item.name.toLowerCase()))
  const importPreview = importText === null ? [] : importNames(importText, template)

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 6500)
    return () => window.clearTimeout(timer)
  }, [notice])
  useEffect(() => () => window.clearTimeout(copyTimer.current), [])

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = singleLine(input)
    if (!name) return
    const id = crypto.randomUUID()
    const fields: ShoppingItem = { id, name, category: 'Other', quantity: '', unit: '', status: 'open', added: Date.now() }
    planner.commit([{ key: 'shopping', id, fields }])
    setInput('')
    inputRef.current?.focus()
  }

  function addGroceries(groceries: Grocery[]) {
    const added = Date.now()
    const changes = groceries.map(grocery => {
      const { name, category, quantity, unit } = grocery
      const id = templateKey(grocery.id)
      const fields: ShoppingItem = { id, groceryId: grocery.id, name, category, quantity, unit, icon: grocery.icon ?? '', status: 'open', added }
      return { key: 'shopping' as const, id, fields }
    })
    planner.commit(changes)
    setHave(current => {
      const next = new Set(current)
      for (const grocery of groceries) next.delete(grocery.id)
      return next
    })
    return changes
  }

  function toggleGrocery(grocery: Grocery) {
    if (selected.has(grocery.id)) {
      planner.commit([{ key: 'shopping', id: templateKey(grocery.id), fields: { status: 'removed' } }])
    } else {
      addGroceries([grocery])
    }
  }

  function addBundle(items: Grocery[]) {
    const missing = items.filter(item => !selected.has(item.id) && !openNames.has(item.name.toLowerCase()))
    if (!missing.length) {
      setNotice({ text: 'All bundle items are already in your cart' })
      return
    }
    const changes = addGroceries(missing)
    const already = items.length - missing.length
    setNotice({
      text: `${missing.length} added${already ? ` · ${already} already on list` : ' to shopping list'}`,
      undo: () => planner.undoShoppingAdditions(changes.map(change => change.fields)),
    })
  }

  function toggleHave(grocery: Grocery) {
    if (selected.has(grocery.id)) toggleGrocery(grocery)
    setHave(current => {
      const next = new Set(current)
      if (next.has(grocery.id)) next.delete(grocery.id)
      else next.add(grocery.id)
      return next
    })
  }

  function clearChecked() {
    planner.commit(done.map(({ id }) => ({ key: 'shopping', id, fields: { status: 'removed' } })))
    setNotice({
      text: `Cleared ${done.length} picked up`,
      undo: () => planner.commit(done.map(({ id }) => ({ key: 'shopping', id, fields: { status: 'done' } }))),
    })
  }

  async function copy(part: CopyPart) {
    const text = part === 'title' ? titleForTodoist() : openGroups.flatMap(group => group.items.map(itemText)).join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(part)
      window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setCopied(null), 2200)
    } catch {
      setManualCopy({ heading: part === 'title' ? 'Copy title' : 'Copy items', text })
    }
  }

  function reorder(item: Grocery, neighbor: Grocery) {
    const ordered = [...template]
    const first = ordered.indexOf(item)
    const second = ordered.indexOf(neighbor)
    ordered[first] = neighbor
    ordered[second] = item
    planner.commit(ordered.flatMap((entry, order) => entry.order === order ? [] : [{ key: 'template', id: entry.id, fields: { order } }]))
  }

  function downloadBackup() {
    const file = new Blob([JSON.stringify({ version: 1, ...planner.data }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = 'groceries-backup.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  if (!planner.authReady) return <main className="login">Opening groceries…</main>
  const hasInvite = new URLSearchParams(location.hash.slice(1)).has('invite')
  if (planner.shared && (!planner.user || planner.accessDenied || (!planner.ready && hasInvite))) {
    return <JoinHousehold join={planner.joinHousehold} />
  }
  if (!planner.ready || planner.accessDenied) return <main className="login">
    <h1>Groceries Planner</h1><p role="status">{planner.error || 'Opening the shopping list…'}</p>
  </main>

  return <>
    <header className="site-header">
      <div className="site-inner">
        <div className="brand"><div className="brand-icon"><ShoppingBasket size={22} strokeWidth={2.2} /></div><span>Groceries<span className="brand-dot">.</span></span></div>
        <div className="header-actions">
          <span className="connection" role="status"><i className={!planner.online || planner.fromCache ? 'offline' : ''} />
            {!planner.online ? 'Offline' : planner.pending ? 'Syncing…' : planner.fromCache ? 'Connecting…' : planner.shared ? 'Shared list' : 'On this device'}
          </span>
          <button type="button" className="icon-button settings-button" aria-label="Settings" onClick={() => setSettings(true)}><Settings size={19} /></button>
        </div>
      </div>
    </header>
    <main className="spread">
      <section className="shopping" aria-labelledby="shopping-title">
        <div className="section-heading">
          <h1 id="shopping-title">Shopping list</h1>
          <span className="count">{open.length} left</span>
        </div>
        <form className="quick-add" onSubmit={add}>
          <input ref={inputRef} aria-label="Grocery to add" placeholder="Add a grocery…" value={input} onChange={event => setInput(event.target.value)} maxLength={120} />
          <button className="primary" type="submit"><Plus size={19} /> Add</button>
        </form>
        {planner.error && <p className="error" role="alert">{planner.error}</p>}
        <div className="list-body">
          {open.length ? openGroups.map(({ name, items }) => <section key={name} className="shopping-group">
            <h2 className="group-heading">{name === 'Other' ? 'Other groceries' : name}</h2>
            <ul>{items.map(item => <li key={item.id} className="shopping-row">
              <button className="grocery-check" type="button" onClick={() => planner.commit([{ key: 'shopping', id: item.id, fields: { status: 'done' } }])}>
                <span className="check-circle" aria-hidden="true" /><ItemIcon item={item} /><span className="item-name">{item.name}</span>
                {item.quantity && <span className="quantity">{item.quantity} {item.unit}</span>}
                <span className="sr-only">, mark picked up</span>
              </button>
              <button className="icon-button remove" aria-label={`Remove ${item.name}`} onClick={() => planner.commit([{ key: 'shopping', id: item.id, fields: { status: 'removed' } }])}><X size={17} /></button>
            </li>)}</ul>
          </section>) : <div className="empty">
            <div className="empty-icon"><ShoppingBasket size={31} strokeWidth={1.6} /></div>
            <h2>{done.length ? 'Everything picked up' : 'What do we need?'}</h2>
            <p>Type an item or pick from your usual groceries.</p>
          </div>}
          {done.length > 0 && <details className="done">
            <summary><ChevronDown size={17} /><span>Picked up · {done.length}</span></summary>
            <ul>{done.map(item => <li key={item.id}>
              <button className="grocery-check" onClick={() => planner.commit([{ key: 'shopping', id: item.id, fields: { status: 'open' } }])}>
                <span className="check-circle checked" aria-hidden="true"><Check size={14} /></span>
                <ItemIcon item={item} /><span className="picked">{itemText(item)}</span><span className="sr-only">, put back on shopping list</span>
              </button>
            </li>)}</ul>
            <button type="button" className="text-button clear" onClick={clearChecked}>Clear checked</button>
          </details>}
        </div>
        <section className="todoist" aria-labelledby="todoist-title">
          <div className="todo-icon"><ClipboardList size={21} /></div>
          <div className="todo-content">
            <h2 id="todoist-title">Copy to Todoist</h2>
            <p>Paste the title first, then paste the items under <strong>Add sub-task</strong>.</p>
            <div className="todo-buttons">
              {(['title', 'items'] as const).map(part => <button key={part} type="button" className="secondary" disabled={!open.length} onClick={() => void copy(part)}>
                {copied === part ? <Check size={16} /> : <Copy size={16} />}{copied === part ? 'Copied' : `Copy ${part}`}
              </button>)}
            </div>
            <span className="sr-only" aria-live="polite">{copied && `${copied} copied`}</span>
          </div>
        </section>
      </section>

      <section className="template" aria-labelledby="template-title">
        <div className="template-heading">
          <div><h2 id="template-title">Usual groceries</h2><p>{editing ? 'Customize your reusable grocery template.' : mode === 'quick' ? 'Tap what you need to add it to the list.' : 'Check what you have as you go.'}</p></div>
          <button className="secondary edit-button" onClick={() => setEditing(!editing)}><Pencil size={15} />{editing ? 'Done' : 'Edit'}</button>
        </div>
        {editing ? <div className="template-tools">
          <button className="secondary" onClick={() => setEditor('new')}><Plus size={17} /> New item</button>
          <button className="secondary" onClick={() => setImportText('')}><Clipboard size={16} /> Paste list</button>
        </div> : <div className="tabs" aria-label="Template mode">
          <button aria-pressed={mode === 'quick'} className={mode === 'quick' ? 'active' : ''} onClick={() => setMode('quick')}><ListPlus size={18} /> Quick add</button>
          <button aria-pressed={mode === 'check'} className={mode === 'check' ? 'active' : ''} onClick={() => setMode('check')}><Refrigerator size={17} /> Fridge check</button>
        </div>}
        {mode === 'quick' && !editing && <section className="bundles" aria-labelledby="bundles-title">
          <div className="bundles-heading">
            <h3 id="bundles-title">Our bundles</h3>
            <button type="button" className="text-button" onClick={() => setBundleEditor('new')}><Plus size={16} /> New bundle</button>
          </div>
          <div className="bundle-grid">
            {bundles.map(bundle => {
              const items = [...new Set(bundle.groceryIds)].flatMap(id => {
                const item = templateById.get(id)
                return item ? [item] : []
              })
              const title = bundleTitle(bundle)
              const itemCount = `${items.length} ${items.length === 1 ? 'item' : 'items'}`
              const Icon = bundle.person === 'Refo' ? Sunrise : bundle.person === 'Hanna' ? Coffee : ShoppingBasket
              return <article className={`bundle-card ${bundle.person === 'Refo' ? 'bundle-warm' : ''}`} key={bundle.id}>
                <button type="button" className="bundle-main" aria-label={items.length ? `Add ${title} to cart, ${itemCount}` : `Set up ${title}`}
                  onClick={() => items.length ? addBundle(items) : setBundleEditor(bundle)}>
                  <Icon size={24} aria-hidden="true" />
                  <strong>{title}</strong>
                  {items.length > 0 && <span className="bundle-preview" aria-hidden="true">
                    {items.slice(0, 3).map(item => <ItemIcon key={item.id} item={item} />)}
                    {items.length > 3 && <span>+{items.length - 3}</span>}
                  </span>}
                  <span className="bundle-action">{items.length ? <><Plus size={16} /> Add to cart · {itemCount}</> : 'Choose groceries'}</span>
                </button>
                <button type="button" className="icon-button bundle-edit" aria-label={`Edit ${title}`} onClick={() => setBundleEditor(bundle)}><Pencil size={15} /></button>
              </article>
            })}
          </div>
        </section>}
        {mode === 'check' && !editing && <div className="check-tools">
          <label>Group by <select value={checkBy} onChange={event => setCheckBy(event.target.value as typeof checkBy)}><option value="location">Location</option><option value="category">Category</option></select></label>
          {have.size > 0 && <button className="text-button" onClick={() => setHave(new Set())}>Reset checks</button>}
        </div>}
        <div className="template-groups">
          {!groupedTemplate.length && <p>No usual groceries yet. Open Edit to add some.</p>}
          {groupedTemplate.map(({ name, items }) => <section key={name} className="template-group">
            <h3 className="group-heading">{name}</h3>
            {editing ? <ul className="manage-list">{items.map((item, index) => <li key={item.id}>
              <button className="text-button manage-name" onClick={() => setEditor(item)}><ItemIcon item={item} /> {item.name}</button>
              <button className="icon-button" aria-label={`Move ${item.name} up`} disabled={index === 0} onClick={() => reorder(item, items[index - 1])}><ArrowUp size={15} /></button>
              <button className="icon-button" aria-label={`Move ${item.name} down`} disabled={index === items.length - 1} onClick={() => reorder(item, items[index + 1])}><ArrowDown size={15} /></button>
              <button className="icon-button" aria-label={`Delete ${item.name}`} onClick={() => {
                planner.commit([{ key: 'template', id: item.id, fields: { deleted: true } }])
                setNotice({ text: `Removed ${item.name} from the template`, undo: () => planner.commit([{ key: 'template', id: item.id, fields: { deleted: false } }]) })
              }}><X size={17} /></button>
            </li>)}</ul> : mode === 'quick' ? <div className="chips">{items.map(item => <button key={item.id} className={`chip ${selected.has(item.id) ? 'selected' : ''}`} type="button" aria-pressed={selected.has(item.id)} onClick={() => toggleGrocery(item)}>
              <ItemIcon item={item} />{item.name}{selected.has(item.id) && <Check size={15} aria-hidden="true" />}
            </button>)}</div> : <ul className="fridge-list">{items.map(item => <li key={item.id}>
              <div className="fridge-item"><ItemIcon item={item} /><div><strong>{item.name}</strong>{item.note && <small>{item.note}</small>}</div></div>
              <button className={`secondary ${selected.has(item.id) ? 'selected' : ''}`} aria-pressed={selected.has(item.id)} onClick={() => toggleGrocery(item)}>Missing</button>
              <button className={`secondary ${have.has(item.id) ? 'selected' : ''}`} aria-pressed={have.has(item.id)} onClick={() => toggleHave(item)}>Have it</button>
            </li>)}</ul>}
          </section>)}
        </div>
      </section>
    </main>
    {editor && <EditGrocery grocery={editor === 'new' ? undefined : editor} close={() => setEditor(null)} save={fields => {
      const id = editor === 'new' ? crypto.randomUUID() : editor.id
      const order = editor === 'new' ? (template.at(-1)?.order ?? -1) + 1 : editor.order
      planner.commit([{ key: 'template', id, fields: { ...fields, order } }])
      setEditor(null)
    }} />}
    {bundleEditor && <EditBundle bundle={bundleEditor === 'new' ? undefined : bundleEditor} template={template}
      close={() => setBundleEditor(null)}
      save={fields => {
        const id = bundleEditor === 'new' ? crypto.randomUUID() : bundleEditor.id
        planner.commit([{ key: 'bundles', id, fields }])
        setBundleEditor(null)
        setNotice({ text: 'Bundle saved' })
      }}
      remove={bundleEditor === 'new' ? undefined : () => {
        const { id } = bundleEditor
        planner.commit([{ key: 'bundles', id, fields: { deleted: true } }])
        setBundleEditor(null)
        setNotice({ text: 'Bundle deleted', undo: () => planner.commit([{ key: 'bundles', id, fields: { deleted: false } }]) })
      }} />}
    {importText !== null && <Dialog title="Paste usual groceries" close={() => setImportText(null)}>
      <div className="dialog-form">
        <label>One grocery per line<textarea rows={6} value={importText} onChange={event => setImportText(event.target.value)} autoFocus maxLength={12000} placeholder={'Apples\nOrange juice\nBread'} /></label>
        <p>{importPreview.length ? `${importPreview.length} new groceries · Existing names are skipped.` : 'New groceries will appear here before you add them.'}</p>
        {importPreview.length > 0 && <ul className="import-preview">{importPreview.slice(0, 100).map(name => <li key={name}>{name}</li>)}</ul>}
        <button className="primary" disabled={!importPreview.length || importPreview.length > 100} onClick={() => {
          const order = (template.at(-1)?.order ?? -1) + 1
          planner.commit(importPreview.map((name, index) => ({ key: 'template', id: crypto.randomUUID(), fields: { ...emptyGrocery, name, category: 'Other', location: 'Pantry', order: order + index } })))
          setImportText(null)
        }}>{importPreview.length > 100 ? 'Use 100 lines or fewer' : `Add ${importPreview.length || ''} groceries`.replace('  ', ' ')}</button>
      </div>
    </Dialog>}
    {manualCopy && <Dialog title={manualCopy.heading} close={() => setManualCopy(null)}>
      <div className="dialog-form"><p>Select and copy this text.</p><textarea value={manualCopy.text} rows={5} readOnly autoFocus onFocus={event => event.target.select()} /></div>
    </Dialog>}
    {settings && <Dialog title="Settings" close={() => { setSettings(false); setBackup(null); setBackupError('') }}>
      <div className="dialog-form">
        <p>{planner.user ? `Shared household${planner.fullName ? ` · ${planner.fullName}` : ''}` : 'This list is saved on this device.'}</p>
        <button className="secondary" onClick={downloadBackup}>Download backup</button>
        {planner.shared && <button className="secondary" disabled={importing} onClick={async () => {
          setBackup(null)
          setBackupError('')
          try {
            const saved = await planner.loadDeviceData()
            if (saved) setBackup(saved)
            else setBackupError('There are no groceries saved separately on this device.')
          } catch {
            setBackupError('Could not read the groceries saved on this device.')
          }
        }}>Use groceries from this device</button>}
        <label>Open a backup<input type="file" accept=".json,application/json" disabled={importing} onChange={async event => {
            const file = event.target.files?.[0]
            setBackup(null)
            setBackupError('')
            if (!file) return
            try {
              if (file.size > 2_000_000) throw new Error('File too large')
              setBackup(readBackup(await file.text()))
            } catch {
              setBackupError('Choose a valid Groceries Planner backup under 2 MB.')
            }
          }} /></label>
        {backupError && <p role="alert">{backupError}</p>}
        {backup && <>
          <p>Ready to import {backup.template.filter(item => !item.deleted).length} usual groceries, {backup.shopping.filter(item => item.status !== 'removed').length} shopping entries, and {backup.bundles.filter(bundle => !bundle.deleted).length} bundles. {planner.shared ? 'Existing shared records with the same ID will be kept.' : 'Restoring replaces the current data on this device.'}</p>
          <button className="primary" disabled={importing || (planner.shared && !planner.online)} onClick={async () => {
            if (!planner.shared) {
              planner.replaceLocal(backup)
              setNotice({ text: 'Backup restored' })
            } else {
              setImporting(true)
              setBackupError('')
              try {
                const added = await planner.importToHousehold(backup)
                setNotice({ text: added ? 'Groceries copied to the shared list' : 'These groceries are already shared' })
              } catch {
                setBackupError('Could not import these groceries. Reconnect and try a backup with at most 450 records.')
                return
              } finally {
                setImporting(false)
              }
            }
            setBackup(null)
            setSettings(false)
          }}>{importing ? 'Importing…' : planner.shared ? 'Import into shared groceries' : 'Restore this backup'}</button>
        </>}
          </div>
    </Dialog>}
    {notice && <div className="toast"><span role="status">{notice.text}</span>{notice.undo && <button onClick={() => { notice.undo?.(); setNotice(null) }}>Undo</button>}</div>}
  </>
}
