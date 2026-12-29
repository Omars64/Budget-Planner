import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { AppContext } from '../lib/appContext'
import FeatureTutorial from './FeatureTutorial'
import { api } from '../lib/api'
import { readDecision, syncDecisions } from '../lib/featureTutorials'

vi.mock('../lib/api', () => ({api: vi.fn(), jsonBody: value => ({body:JSON.stringify(value)})}))
let account = 40
function mount(guide) {
  return render(<AppContext.Provider value={{user:{id:account}}}><FeatureTutorial guide={guide}/></AppContext.Provider>)
}
beforeEach(() => {
  account++
  localStorage.clear()
  vi.mocked(api).mockReset().mockResolvedValue({status:'not_started'})
  window.HTMLDialogElement.prototype.showModal = function () { this.open = true }
  window.HTMLDialogElement.prototype.close = function () { this.open = false }
})
afterEach(cleanup)

test('skipping affects only this feature and stays pending until successfully synced', async () => {
  const page = mount('games')
  fireEvent.click(await screen.findByRole('button',{name:'Skip'}))
  page.unmount()
  const signal = new AbortController().signal
  vi.mocked(api).mockRejectedValueOnce(new Error('Offline'))
  await syncDecisions(account,signal)
  expect(readDecision(account,'games')).toEqual({status:'skipped',pending:true})
  vi.mocked(api).mockResolvedValueOnce({status:'skipped'})
  await syncDecisions(account,signal)
  expect(readDecision(account,'games').pending).toBe(false)
  mount('games')
  expect(screen.queryByRole('dialog')).toBeNull()
  fireEvent.click(screen.getByRole('button',{name:'Mini games tutorial'}))
  expect(await screen.findByRole('button',{name:'Start tutorial'})).toBeVisible()
  expect(readDecision(account,'debt')).toBeUndefined()
})

test('a remote finish suppresses the invitation on a fresh device and leaves replay available', async () => {
  vi.mocked(api).mockResolvedValue({status:'completed'})
  mount('hours')
  await waitFor(()=>expect(api).toHaveBeenCalledWith('/api/tutorial/features/hours',expect.anything()))
  expect(screen.queryByRole('dialog')).toBeNull()
  fireEvent.click(screen.getByRole('button',{name:'After Hours tutorial'}))
  expect(screen.getByRole('button',{name:'Start tutorial'})).toBeVisible()
})
