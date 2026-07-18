import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  fetchWorkbooks,
  fetchWorkbookDetail,
  createWorkbook,
  updateWorkbook,
  createEntry,
  updateEntry,
  deleteEntry,
} from '../api/workbookApi'

const EMPTY_HEADER_FORM = {
  title: '',
  openingBalance: '',
  targetExpense: '',
  closingBalance: '',
  closingTarget: '',
}

const EMPTY_ENTRY_FORM = {
  category: '',
  amount: '',
  remarks: '',
  nature: 'debit',
  date: new Date().toISOString().slice(0, 10),
}

function toHeaderForm(workbook) {
  if (!workbook) return EMPTY_HEADER_FORM
  return {
    title: workbook.title ?? '',
    openingBalance: workbook.opening_balance ?? '',
    targetExpense: workbook.target_expense ?? '',
    closingBalance: workbook.closing_balance ?? '',
    closingTarget: workbook.closing_target ?? '',
  }
}

function toHeaderPayload(form) {
  const num = (v) => (v === '' || v === null || v === undefined ? null : Number(v))
  return {
    title: form.title.trim(),
    opening_balance: num(form.openingBalance),
    target_expense: num(form.targetExpense),
    closing_balance: num(form.closingBalance),
    closing_target: num(form.closingTarget),
  }
}

function toEntryPayload(form) {
  return {
    category: form.category.trim(),
    amount: form.amount === '' ? null : parseInt(form.amount, 10),
    remarks: form.remarks.trim(),
    nature: form.nature,
    date: form.date,
  }
}

function formatDate(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleString()
}

function formatNumber(value) {
  const n = Number(value) || 0
  return n.toLocaleString(undefined, { maximumFractionDigits: 2 })
}

/* ------------------------------------------------------------------ */
/* Ledger-inspired styling for the tile layout. Scoped with a          */
/* "wbf-" prefix so it never collides with the app's existing classes  */
/* (btn, field-input, entries-table, badge, etc. are all reused as-is  */
/* so the table/behavior stays exactly as originally coded).           */
/* ------------------------------------------------------------------ */
const TILE_STYLES = `
.wbf-page {
  --wbf-ink: #101827;
  --wbf-paper: #ffffff;
  --wbf-canvas: #eef1f6;
  --wbf-line: #dfe4ee;
  --wbf-credit: #157a4a;
  --wbf-credit-soft: #e5f5ec;
  --wbf-debit: #b83b2e;
  --wbf-debit-soft: #fbeae8;
  --wbf-warn: #b8860b;
  --wbf-warn-soft: #fbf1dc;
  --wbf-accent: #2d4ea3;
  max-width: 880px;
  margin: 0 auto;
  padding: 32px 20px 64px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
  color: var(--wbf-ink);
}

.wbf-topbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.wbf-title {
  font-family: Georgia, "Times New Roman", serif;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.01em;
  margin: 0;
}

.wbf-subtitle {
  margin: 4px 0 0;
  font-size: 13.5px;
  color: var(--text-muted, #6b7280);
}

.wbf-create-panel {
  background: var(--wbf-paper);
  border: 1px solid var(--wbf-line);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
  box-shadow: 0 1px 2px rgba(16, 24, 39, 0.04);
  animation: wbf-fade-in 0.18s ease;
}

.wbf-create-panel h2 {
  margin: 0 0 12px;
  font-size: 16px;
  font-weight: 700;
}

.wbf-empty-list {
  color: var(--text-muted, #6b7280);
  font-size: 14px;
  padding: 24px;
  text-align: center;
  border: 1px dashed var(--wbf-line);
  border-radius: 12px;
}

.wbf-tile-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.wbf-tile {
  background: var(--wbf-paper);
  border: 1px solid var(--wbf-line);
  border-radius: 12px;
  overflow: hidden;
  transition: box-shadow 0.15s ease, border-color 0.15s ease;
}

.wbf-tile-expanded {
  border-color: #cdd6e6;
  box-shadow: 0 4px 16px rgba(16, 24, 39, 0.06);
}

.wbf-tile-header {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  background: none;
  border: none;
  cursor: pointer;
  text-align: left;
  font: inherit;
  color: inherit;
}

.wbf-toggle-btn {
  flex: 0 0 auto;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 600;
  line-height: 1;
  background: var(--wbf-canvas);
  color: var(--wbf-accent);
  border: 1px solid var(--wbf-line);
}

.wbf-toggle-btn.is-open {
  background: var(--wbf-accent);
  color: #fff;
  border-color: var(--wbf-accent);
}

.wbf-tile-heading {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.wbf-tile-name {
  font-weight: 700;
  font-size: 15.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wbf-tile-meta {
  font-size: 12px;
  color: var(--text-muted, #6b7280);
  margin-top: 2px;
}

.wbf-tile-quickstats {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.wbf-chip {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 999px;
  white-space: nowrap;
}

.wbf-chip-credit { background: var(--wbf-credit-soft); color: var(--wbf-credit); }
.wbf-chip-debit { background: var(--wbf-debit-soft); color: var(--wbf-debit); }
.wbf-chip-balance { background: #e8ecf7; color: var(--wbf-accent); }
.wbf-chip-warn { background: var(--wbf-warn-soft); color: var(--wbf-warn); }

.wbf-balance-bar {
  width: 46px;
  height: 6px;
  border-radius: 999px;
  background: var(--wbf-debit-soft);
  overflow: hidden;
  display: inline-block;
}

.wbf-balance-bar-credit {
  display: block;
  height: 100%;
  background: var(--wbf-credit);
}

.wbf-tile-body {
  padding: 4px 18px 20px;
  border-top: 1px solid var(--wbf-line);
  animation: wbf-fade-in 0.18s ease;
}

.wbf-stats-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 10px;
  margin: 16px 0 18px;
}

.wbf-stat-card {
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  background: var(--wbf-canvas);
}

.wbf-stat-credit { background: var(--wbf-credit-soft); }
.wbf-stat-debit { background: var(--wbf-debit-soft); }
.wbf-stat-balance { background: #e8ecf7; }
.wbf-stat-warn { background: var(--wbf-warn-soft); }

.wbf-stat-label {
  font-size: 11.5px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted, #6b7280);
  font-weight: 600;
}

.wbf-stat-value {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 19px;
  font-weight: 700;
}

.wbf-stat-credit .wbf-stat-value { color: var(--wbf-credit); }
.wbf-stat-debit .wbf-stat-value { color: var(--wbf-debit); }
.wbf-stat-balance .wbf-stat-value { color: var(--wbf-accent); }
.wbf-stat-warn .wbf-stat-value { color: var(--wbf-warn); }

.wbf-empty-entries {
  padding: 20px;
  text-align: center;
  border: 1px dashed var(--wbf-line);
  border-radius: 10px;
  color: var(--text-muted, #6b7280);
  font-size: 13.5px;
  margin-bottom: 14px;
  background: var(--wbf-canvas);
}

@keyframes wbf-fade-in {
  from { opacity: 0; transform: translateY(-2px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 560px) {
  .wbf-tile-header { flex-wrap: wrap; }
  .wbf-tile-quickstats { width: 100%; padding-left: 42px; flex-wrap: wrap; }
}
`

export default function WorkbooksPage() {
  const [workbooks, setWorkbooks] = useState([])
  const [loadingList, setLoadingList] = useState(true)
  const [listError, setListError] = useState('')

  const [isCreating, setIsCreating] = useState(false)
  const [headerForm, setHeaderForm] = useState(EMPTY_HEADER_FORM)
  const [savingHeader, setSavingHeader] = useState(false)
  const [headerNotice, setHeaderNotice] = useState('')

  const [lastCreatedId, setLastCreatedId] = useState(null)

  const loadWorkbooks = useCallback(async () => {
    setLoadingList(true)
    setListError('')
    try {
      const data = await fetchWorkbooks()
      // Extract the user_workbooks array from the response object
      setWorkbooks(data?.user_workbooks || [])
    } catch (err) {
      setListError(err.message)
      setWorkbooks([])
    } finally {
      setLoadingList(false)
    }
  }, [])

  useEffect(() => {
    loadWorkbooks()
  }, [loadWorkbooks])

  const startCreate = () => {
    setIsCreating((v) => !v)
    setHeaderNotice('')
    setHeaderForm(EMPTY_HEADER_FORM)
  }

  const handleHeaderChange = (field) => (e) => {
    setHeaderForm((f) => ({ ...f, [field]: e.target.value }))
  }

  const handleCreateSubmit = async (e) => {
    e.preventDefault()
    if (!headerForm.title.trim()) {
      setHeaderNotice('Workbook title is required.')
      return
    }
    setSavingHeader(true)
    setHeaderNotice('')
    try {
      const payload = toHeaderPayload(headerForm)
      const created = await createWorkbook(payload)
      await loadWorkbooks()
      const newId = created?.id ?? created?.title ?? payload.title
      setLastCreatedId(newId)
      setIsCreating(false)
      setHeaderForm(EMPTY_HEADER_FORM)
    } catch (err) {
      setHeaderNotice(err.message)
    } finally {
      setSavingHeader(false)
    }
  }

  return (
    <div className="wbf-page">
      <style>{TILE_STYLES}</style>

      <div className="wbf-topbar">
        <div>
          <h1 className="wbf-title">Workbooks</h1>
          <p className="wbf-subtitle">Tap a workbook to open its ledger.</p>
        </div>
        <button className="btn btn-primary" onClick={startCreate}>
          {isCreating ? 'Cancel' : '+ New Workbook'}
        </button>
      </div>

      {isCreating && (
        <div className="wbf-create-panel">
          <h2>New Workbook</h2>
          <WorkbookHeaderForm
            form={headerForm}
            onChange={handleHeaderChange}
            onSubmit={handleCreateSubmit}
            saving={savingHeader}
            notice={headerNotice}
            submitLabel="Create Workbook"
          />
        </div>
      )}

      {loadingList && <div className="loading">Loading workbooks...</div>}
      {listError && <div id="errorBanner">Error: {listError}</div>}
      {!loadingList && !listError && workbooks.length === 0 && (
        <p className="wbf-empty-list">No workbooks yet — create your first one.</p>
      )}

      <div className="wbf-tile-list">
        {workbooks.map((wb) => {
          const id = wb.id ?? wb.title
          return (
            <WorkbookTile
              key={id}
              workbook={wb}
              initiallyExpanded={id === lastCreatedId}
              onChanged={loadWorkbooks}
            />
          )
        })}
      </div>
    </div>
  )
}

function WorkbookTile({ workbook, initiallyExpanded, onChanged }) {
  const workbookId = workbook.id ?? workbook.title

  const [expanded, setExpanded] = useState(!!initiallyExpanded)
  const [detail, setDetail] = useState(null)
  const [hasLoaded, setHasLoaded] = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [detailError, setDetailError] = useState('')

  const [headerForm, setHeaderForm] = useState(toHeaderForm(workbook))
  const [savingHeader, setSavingHeader] = useState(false)
  const [headerNotice, setHeaderNotice] = useState('')

  const [entryForm, setEntryForm] = useState(EMPTY_ENTRY_FORM)
  const [savingEntry, setSavingEntry] = useState(false)
  const [editingEntryId, setEditingEntryId] = useState(null)
  const [editingEntryForm, setEditingEntryForm] = useState(EMPTY_ENTRY_FORM)

  const loadDetail = useCallback(async () => {
    setLoadingDetail(true)
    setDetailError('')
    try {
      const responseData = await fetchWorkbookDetail(workbookId)

      let transactions = []
      if (responseData.status === 'success') {
        transactions = responseData.transactions || []
      } else if (responseData.status === 'records not found') {
        transactions = [] // Safe fallback for empty workbooks
      }

      setDetail({ ...workbook, entries: transactions })
      setHasLoaded(true)
    } catch (err) {
      setDetailError(err.message)
    } finally {
      setLoadingDetail(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workbookId])

  useEffect(() => {
    if (expanded && !hasLoaded && !loadingDetail) {
      loadDetail()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expanded])

  const toggleExpanded = () => setExpanded((v) => !v)

  const categorySuggestions = useMemo(() => {
    const set = new Set((detail?.entries || []).map((e) => e.category).filter(Boolean))
    return Array.from(set)
  }, [detail])

  const totals = useMemo(() => {
    const entries = detail?.entries || []
    let debit = 0
    let credit = 0
    for (const entry of entries) {
      const amount = Number(entry.amount) || 0
      if (entry.nature === 'credit') credit += amount
      else debit += amount
    }
    const openingRaw = headerForm.openingBalance
    const hasOpening = openingRaw !== '' && openingRaw !== null && openingRaw !== undefined
    const balanceRemaining = hasOpening ? Number(openingRaw) - debit : null
    return { debit, credit, hasOpening, balanceRemaining }
  }, [detail, headerForm.openingBalance])

  const handleHeaderChange = (field) => (e) => {
    setHeaderForm((f) => ({ ...f, [field]: e.target.value }))
  }

  const handleHeaderSubmit = async (e) => {
    e.preventDefault()
    if (!headerForm.title.trim()) {
      setHeaderNotice('Workbook title is required.')
      return
    }
    setSavingHeader(true)
    setHeaderNotice('')
    try {
      const payload = toHeaderPayload(headerForm)
      const updated = await updateWorkbook(workbookId, payload)
      // Trust what was just submitted for the fields we changed; let the
      // server response fill in anything else (e.g. timestamps) it returns.
      const merged = { ...workbook, ...updated, ...payload }
      setDetail((d) => (d ? { ...d, ...merged } : d))
      setHeaderForm(toHeaderForm(merged))
      setHeaderNotice('Changes saved.')
      if (onChanged) await onChanged()
    } catch (err) {
      setHeaderNotice(err.message)
    } finally {
      setSavingHeader(false)
    }
  }

  const handleEntryFormChange = (field) => (e) => {
    setEntryForm((f) => ({ ...f, [field]: e.target.value }))
  }

  const handleAddEntry = async (e) => {
    e.preventDefault()
    if (!entryForm.category.trim() || entryForm.amount === '') return
    setSavingEntry(true)
    try {
      const payload = toEntryPayload(entryForm)
      const created = await createEntry(workbookId, payload)
      // Start from whatever the server returned (so we keep its id, etc.)
      // then re-apply what was actually submitted, so the row can never
      // show blank/stale values if the server response is sparse.
      const newEntry = { ...created, ...payload }
      setDetail((d) => ({ ...(d || { ...workbook, entries: [] }), entries: [...(d?.entries || []), newEntry] }))
      setEntryForm({ ...EMPTY_ENTRY_FORM, nature: entryForm.nature })
      // Reconcile with the server in the background in case it computed
      // or normalized any fields (e.g. formatted date, generated id).
      loadDetail()
    } catch (err) {
      alert(err.message)
    } finally {
      setSavingEntry(false)
    }
  }

  const startEditEntry = (entry) => {
    setEditingEntryId(entry.id)
    setEditingEntryForm({
      category: entry.category ?? '',
      amount: entry.amount ?? '',
      remarks: entry.remarks ?? '',
      nature: entry.nature ?? 'debit',
      date: entry.date ?? '',
    })
  }

  const cancelEditEntry = () => setEditingEntryId(null)

  const handleEditingEntryChange = (field) => (e) => {
    setEditingEntryForm((f) => ({ ...f, [field]: e.target.value }))
  }

  const saveEditingEntry = async (entryId) => {
    try {
      // 1. Find the original data for this row
      const originalEntry = (detail?.entries || []).find((e) => e.id === entryId)
      if (!originalEntry) return

      // 2. Get the fully formatted data from the form
      const fullPayload = toEntryPayload(editingEntryForm)

      // 3. Build a new object containing ONLY what changed
      const patchPayload = {}
      for (const key in fullPayload) {
        // Handle a common edge case: backend sends null for empty remarks, frontend form has ""
        if (originalEntry[key] === null && fullPayload[key] === '') {
          continue
        }

        // If the value is different, add it to the payload
        if (fullPayload[key] !== originalEntry[key]) {
          patchPayload[key] = fullPayload[key]
        }
      }

      // 4. If the user clicked save without changing anything, just close the form
      if (Object.keys(patchPayload).length === 0) {
        setEditingEntryId(null)
        return
      }

      // 5. Send the minimal patchPayload to your API
      const updated = await updateEntry(workbookId, entryId, patchPayload)

      // Base = full original row, then layer the server response, then
      // re-apply exactly what was submitted so the edited fields are
      // guaranteed to reflect the save even if the server echoes stale data.
      const merged = { ...originalEntry, ...updated, ...patchPayload }
      setDetail((d) => ({
        ...d,
        entries: (d?.entries || []).map((e) => (e.id === entryId ? merged : e)),
      }))
      setEditingEntryId(null)
      // Reconcile with the server in the background.
      loadDetail()
    } catch (err) {
      alert(err.message)
    }
  }

  const removeEntry = async (entryId) => {
    if (!confirm('Delete this entry? This cannot be undone.')) return
    try {
      await deleteEntry(workbookId, entryId)
      setDetail((d) => ({ ...d, entries: (d?.entries || []).filter((e) => e.id !== entryId) }))
    } catch (err) {
      alert(err.message)
    }
  }

  const entries = detail?.entries || []
  const barTotal = totals.debit + totals.credit
  const creditPct = barTotal > 0 ? (totals.credit / barTotal) * 100 : 0
  const datalistId = `workbook-categories-${workbookId}`

  return (
    <div className={'wbf-tile' + (expanded ? ' wbf-tile-expanded' : '')}>
      <button type="button" className="wbf-tile-header" onClick={toggleExpanded} aria-expanded={expanded}>
        <span className={'wbf-toggle-btn' + (expanded ? ' is-open' : '')} aria-hidden="true">
          {expanded ? '−' : '+'}
        </span>
        <span className="wbf-tile-heading">
          <span className="wbf-tile-name">{workbook.title}</span>
          <span className="wbf-tile-meta">Created {formatDate(workbook.created_at)}</span>
        </span>

        {hasLoaded && (
          <span className="wbf-tile-quickstats">
            <span className="wbf-chip wbf-chip-credit">+{formatNumber(totals.credit)}</span>
            <span className="wbf-chip wbf-chip-debit">−{formatNumber(totals.debit)}</span>
            {totals.hasOpening && (
              <span className={'wbf-chip ' + (totals.balanceRemaining < 0 ? 'wbf-chip-warn' : 'wbf-chip-balance')}>
                Bal {formatNumber(totals.balanceRemaining)}
              </span>
            )}
            {barTotal > 0 && (
              <span className="wbf-balance-bar" title="Credit vs. debit share">
                <span className="wbf-balance-bar-credit" style={{ width: creditPct + '%' }} />
              </span>
            )}
          </span>
        )}
      </button>

      {expanded && (
        <div className="wbf-tile-body">
          {loadingDetail && <div className="loading">Loading workbook...</div>}
          {detailError && <div id="errorBanner">Error: {detailError}</div>}

          {!loadingDetail && !detailError && (
            <>
              <WorkbookHeaderForm
                form={headerForm}
                onChange={handleHeaderChange}
                onSubmit={handleHeaderSubmit}
                saving={savingHeader}
                notice={headerNotice}
                submitLabel="Save Changes"
                dateModified={workbook.created_at}
              />

              <div className="wbf-stats-row">
                <div className="wbf-stat-card wbf-stat-credit">
                  <span className="wbf-stat-label">Total Credit</span>
                  <span className="wbf-stat-value">{formatNumber(totals.credit)}</span>
                </div>
                <div className="wbf-stat-card wbf-stat-debit">
                  <span className="wbf-stat-label">Total Debit</span>
                  <span className="wbf-stat-value">{formatNumber(totals.debit)}</span>
                </div>
                {totals.hasOpening && (
                  <div className={'wbf-stat-card ' + (totals.balanceRemaining < 0 ? 'wbf-stat-warn' : 'wbf-stat-balance')}>
                    <span className="wbf-stat-label">Balance Remaining</span>
                    <span className="wbf-stat-value">{formatNumber(totals.balanceRemaining)}</span>
                  </div>
                )}
              </div>

              <h3 className="workbook-entries-title">Entries</h3>

              <datalist id={datalistId}>
                {categorySuggestions.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>

              {entries.length === 0 && (
                <div className="wbf-empty-entries">Empty — no transactions recorded for this workbook yet.</div>
              )}

              <table className="entries-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Nature</th>
                    <th>Remarks</th>
                    <th>Date</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry) =>
                    editingEntryId === entry.id ? (
                      <tr key={entry.id}>
                        <td>
                          <input
                            className="field-input entry-input"
                            list={datalistId}
                            value={editingEntryForm.category}
                            onChange={handleEditingEntryChange('category')}
                          />
                        </td>
                        <td>
                          <input
                            className="field-input entry-input"
                            type="number"
                            step="1"
                            value={editingEntryForm.amount}
                            onChange={handleEditingEntryChange('amount')}
                          />
                        </td>
                        <td>
                          <select
                            className="field-input entry-input"
                            value={editingEntryForm.nature}
                            onChange={handleEditingEntryChange('nature')}
                          >
                            <option value="credit">Credit</option>
                            <option value="debit">Debit</option>
                          </select>
                        </td>
                        <td>
                          <input
                            className="field-input entry-input"
                            value={editingEntryForm.remarks}
                            onChange={handleEditingEntryChange('remarks')}
                          />
                        </td>
                        <td>
                          <input
                            className="field-input entry-input"
                            type="date"
                            value={editingEntryForm.date}
                            onChange={handleEditingEntryChange('date')}
                          />
                        </td>
                        <td className="entries-table-actions">
                          <button className="btn btn-success" onClick={() => saveEditingEntry(entry.id)}>Save</button>
                          <button className="btn btn-secondary" onClick={cancelEditEntry}>Cancel</button>
                        </td>
                      </tr>
                    ) : (
                      <tr key={entry.id}>
                        <td>{entry.category}</td>
                        <td>{entry.amount}</td>
                        <td>
                          <span className={'badge ' + (entry.nature === 'credit' ? 'badge-credit' : 'badge-debit')}>
                            {entry.nature}
                          </span>
                        </td>
                        <td>{entry.remarks}</td>
                        <td>{formatDate(entry.date)}</td>
                        <td className="entries-table-actions">
                          <button className="btn btn-secondary" onClick={() => startEditEntry(entry)}>Edit</button>
                          <button className="btn btn-danger" onClick={() => removeEntry(entry.id)}>Delete</button>
                        </td>
                      </tr>
                    )
                  )}

                  <tr>
                    <td>
                      <input
                        className="field-input entry-input"
                        list={datalistId}
                        placeholder="Category"
                        value={entryForm.category}
                        onChange={handleEntryFormChange('category')}
                      />
                    </td>
                    <td>
                      <input
                        className="field-input entry-input"
                        type="number"
                        step="1"
                        placeholder="Amount"
                        value={entryForm.amount}
                        onChange={handleEntryFormChange('amount')}
                      />
                    </td>
                    <td>
                      <select
                        className="field-input entry-input"
                        value={entryForm.nature}
                        onChange={handleEntryFormChange('nature')}
                      >
                        <option value="credit">Credit</option>
                        <option value="debit">Debit</option>
                      </select>
                    </td>
                    <td>
                      <input
                        className="field-input entry-input"
                        placeholder="Remarks"
                        value={entryForm.remarks}
                        onChange={handleEntryFormChange('remarks')}
                      />
                    </td>
                    <td>
                      <input
                        className="field-input entry-input"
                        type="date"
                        value={entryForm.date}
                        onChange={handleEntryFormChange('date')}
                      />
                    </td>
                    <td className="entries-table-actions">
                      <button className="btn btn-primary" disabled={savingEntry} onClick={handleAddEntry}>
                        Add
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function WorkbookHeaderForm({ form, onChange, onSubmit, saving, notice, submitLabel, dateModified }) {
  return (
    <form onSubmit={onSubmit} className="workbook-header-form">
      <div className="workbook-header-grid">
        <div>
          <label className="field-label">Unique Workbook Title</label>
          <input className="field-input" value={form.title} onChange={onChange('title')} required />
        </div>
        <div>
          <label className="field-label">Opening Balance (optional)</label>
          <input className="field-input" type="number" value={form.openingBalance} onChange={onChange('openingBalance')} />
        </div>
        {/* <div>
          <label className="field-label">Target Expense (optional)</label>
          <input className="field-input" type="number" value={form.targetExpense} onChange={onChange('targetExpense')} />
        </div>
        <div>
          <label className="field-label">Closing Balance (optional)</label>
          <input className="field-input" type="number" value={form.closingBalance} onChange={onChange('closingBalance')} />
        </div>
        <div>
          <label className="field-label">Closing Target (optional)</label>
          <input className="field-input" type="number" value={form.closingTarget} onChange={onChange('closingTarget')} />
        </div> */}
      </div>

      <div className="workbook-header-footer">
        {dateModified && (
          <span className="workbook-modified-note">Created {formatDate(dateModified)}</span>
        )}
        <button className="btn btn-primary" type="submit" disabled={saving}>
          {saving ? 'Saving...' : submitLabel}
        </button>
      </div>

      {notice && <p className="workbook-form-notice">{notice}</p>}
    </form>
  )
}
