import { fireEvent, render, screen, within, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import SavingsIsland from './SavingsIsland'

vi.mock('../../lib/appMotion', () => ({ useAppMotion: () => 'reduced' }))
vi.mock('../../components/Modal', () => ({
  default: ({ open, title, children }) =>
    open ? (
      <div role="dialog" aria-label={title}>
        {children}
      </div>
    ) : null,
}))

const state = () => ({
  flags: {
    mini_games: true,
    island: true,
    rewards: true,
    money_pet: true,
    scenery: true,
    achievements: true,
  },
  progress: {
    coins: 100,
    xp: 230,
    level: 3,
    inventory: { cottage: 1, flowers: 1 },
    placements: { 1: 'flowers' },
    pet: { name: 'Mango', visible: false, avatar: 'Ginger', owned: ['plain', 'scarf'], outfit: 'scarf' },
    scenery: { period: 'Day', season: 'Summer', auto: false, reduce: false },
  },
  catalog: {
    cottage: { name: 'Coastal cottage', cost: 65, level: 2 },
    flowers: { name: 'Hibiscus garden', cost: 30, level: 1 },
  },
  plots: [
    { name: 'Cottage hill', allowed: ['flowers', 'cottage'], x: 458, y: 251, scale: 0.93 },
    { name: 'Sandy verge', allowed: ['flowers'], x: 578, y: 487, scale: 0.7 },
  ],
  tasks: [],
  achievements: [],
  outfits: { scarf: 0, plain: 0 },
})

const open = (data, mutate = vi.fn()) =>
  render(
    <MemoryRouter>
      <SavingsIsland snapshot={data} mutate={mutate} busy={false} error="" reload={() => {}} />
    </MemoryRouter>,
  )
const hit = (label) => fireEvent.click(screen.getByRole('button', { name: label }))
afterEach(cleanup)
it('shows only compatible decorations when choosing a plot first', () => {
  open(state())
  hit('Decorate')
  hit('Sandy verge: Hibiscus garden')
  const picker = within(screen.getByRole('dialog'))
  expect(picker.queryByText('Coastal cottage')).toBeNull()
  expect(picker.getByRole('button', { name: /Hibiscus garden/i })).toBeVisible()
})
it('offers one site for a stored cottage and only writes on confirmation', () => {
  const submit = vi.fn()
  open(state(), submit)
  hit(/Coastal cottage/)
  expect(document.querySelectorAll('.p3-dot')).toHaveLength(1)
  hit('Cottage hill: Empty')
  expect(submit).not.toHaveBeenCalled()
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /cottage/i }))
  expect(submit).toHaveBeenCalledWith('place', { slot: 0, item: 'cottage' })
})
it('keeps the pet optional and respects point-in-time feature controls', () => {
  const snapshot = state()
  snapshot.flags.money_pet = false
  snapshot.flags.scenery = false
  delete snapshot.progress.pet
  open(snapshot)
  expect(screen.queryByRole('button', { name: 'Meet your pet' })).toBeNull()
  expect(screen.queryByRole('button', { name: 'Season: Summer' })).toBeNull()
  expect(screen.getByRole('button', { name: 'Decorate' })).toBeEnabled()
})
