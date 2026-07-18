import { WORKBOOK_ENDPOINTS } from './config'
import { getCookie, ensureCsrfCookie } from './csrf'

async function writeHeaders() {
  await ensureCsrfCookie()
  const csrftoken = getCookie('csrftoken')
  return { 'Content-Type': 'application/json', 'X-CSRFToken': csrftoken }
}

async function parseJson(response) {
  return response.json().catch(() => ({}))
}

function unwrap(data) {
  return data?.data ?? data
}

export async function fetchWorkbooks() {
  const response = await fetch(WORKBOOK_ENDPOINTS.list, {
    method: 'GET',
    credentials: 'include',
  })
  if (!response.ok) throw new Error('Failed to load your workbooks.')
  const data = await parseJson(response)
console.log(data)
  return unwrap(data) || []
}

export async function fetchWorkbookDetail(workbookId) {
  const response = await fetch(WORKBOOK_ENDPOINTS.detail(workbookId), {
    method: 'GET',
    credentials: 'include',
  })
  if (!response.ok) throw new Error('Failed to load that workbook.')
  const data = await parseJson(response)
  return unwrap(data)
}

// Always POSTs a brand new workbook record.
export async function createWorkbook(payload) {
  const headers = await writeHeaders()
  const response = await fetch(WORKBOOK_ENDPOINTS.create, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify(payload),
  })
  const data = await parseJson(response)
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to create workbook. The name may already be in use.')
  }
  return unwrap(data)
}

// Always PUTs to the existing workbook id — this must never create a new
// record, it only updates the one the user is editing.
export async function updateWorkbook(workbookId, payload) {
  const headers = await writeHeaders()
  const response = await fetch(WORKBOOK_ENDPOINTS.update(workbookId), {
    method: 'PUT',
    credentials: 'include',
    headers,
    body: JSON.stringify(payload),
  })
  const data = await parseJson(response)
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to save changes to this workbook.')
  }
  return unwrap(data)
}

export async function createEntry(workbookId, payload) {
  const headers = await writeHeaders()
  const response = await fetch(WORKBOOK_ENDPOINTS.entryCreate(workbookId), {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify(payload),
  })
  const data = await parseJson(response)
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to add the entry.')
  }
  return unwrap(data)
}

// Always PUTs to the existing entry id — editing a line item updates it in
// place instead of inserting a duplicate row.
export async function updateEntry(workbookId, entryId, payload) {
  const headers = await writeHeaders()
  const response = await fetch(WORKBOOK_ENDPOINTS.entryUpdate(workbookId, entryId), {
    method: 'PUT',
    credentials: 'include',
    headers,
    body: JSON.stringify(payload),
  })
  const data = await parseJson(response)
  if (!response.ok) {
    throw new Error(data.detail || 'Failed to save changes to this entry.')
  }
  return unwrap(data)
}

export async function deleteEntry(workbookId, entryId) {
  const headers = await writeHeaders()
  const response = await fetch(WORKBOOK_ENDPOINTS.entryDelete(workbookId, entryId), {
    method: 'DELETE',
    credentials: 'include',
    headers,
  })
  if (!response.ok) throw new Error('Failed to delete this entry.')
}
