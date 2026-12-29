import FeatureTutorial from '../../components/FeatureTutorial'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Coins,
  Flower2,
  Hammer,
  Hand,
  Info,
  Leaf,
  LockKeyhole,
  Maximize,
  Minimize,
  Moon,
  MoonStar,
  PawPrint,
  RefreshCw,
  Shirt,
  SlidersHorizontal,
  Snowflake,
  Star,
  Sun,
  Sunset,
  TreePalm,
  Trophy,
  Volleyball,
} from 'lucide-react'
import Modal from '../../components/Modal'
import { useAppMotion } from '../../lib/appMotion'
import { TIME_ZONE } from '../../lib/time'
import { Paint, Face, Island, Specimen } from './IslandScene'
import { looks, periods, seasons } from './islandOptions'
import './SavingsIsland.css'
const skyIcons = [Sun, Sunset, Moon],
  seasonIcons = [TreePalm, Flower2, Leaf, Snowflake]
const pick = (i, a) => a[(i + 1) % a.length]
const availableCopies = (p, k, exclude) =>
  Math.max(0, (p.inventory[k] || 0) - p.plots.filter((x, i) => x === k && i !== exclude).length)
const nowPeriod = () => {
  const h = Number(
    new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', hourCycle: 'h23' }).format(
      new Date(),
    ),
  )
  return h >= 19 || h < 6 ? 'Night' : h >= 16 ? 'Sunset' : 'Day'
}
function Stats({ s }) {
  return (
    <div className="p3-stats">
      {s.rewards && (
        <>
          <span title="Virtual coins">
            <Coins size={18} strokeWidth={2.3} />
            {s.coins}
          </span>
          <span title={s.xp + ' XP'}>
            <Star size={17} fill="#ad9afa" />
            Lv. {s.level}
          </span>
        </>
      )}
    </div>
  )
}
function Choice({ icon: Icon, children, selected, onClick, disabled = false }) {
  return (
    <button
      type="button"
      className="p3-choice"
      aria-pressed={selected}
      onClick={onClick}
      disabled={disabled}
    >
      {Icon && <Icon size={18} />}
      {children}
      {selected && <Check size={16} />}
    </button>
  )
}
function Switch({ label, description, value, change, disabled = false }) {
  return (
    <button
      role="switch"
      type="button"
      aria-checked={value}
      disabled={disabled}
      className="p3-switch"
      onClick={() => change(!value)}
    >
      <span>
        {label}
        {description && <small>{description}</small>}
      </span>
      <i />
    </button>
  )
}
export default function SavingsIsland({ snapshot, mutate, busy, error, reload }) {
  const { progress, flags, catalog, plots: sites, achievements, tasks, outfits } = snapshot
  const pet = progress.pet
  const s = {
    ...progress.scenery,
    ...pet,
    pet: pet?.visible,
    enabled: flags.money_pet,
    rewards: flags.rewards,
    coins: progress.coins,
    xp: progress.xp,
    level: progress.level,
    inventory: progress.inventory,
    plots: sites.map((_, i) => progress.placements[i] ?? null),
  }
  const [action, act] = useState(pet?.resting ? 'sleep' : 'idle'),
    [sheet, setSheet] = useState(''),
    [slot, setSlot] = useState(null),
    [edit, editing] = useState(false),
    [selected, select] = useState(null),
    [message, say] = useState(''),
    [tab, openTab] = useState('Island shop'),
    [draft, setDraft] = useState({ name: s.name, avatar: s.avatar }),
    [expanded, expand] = useState(false),
    [small, narrow] = useState(window.innerWidth <= 700),
    [clock, setClock] = useState(nowPeriod),
    [feedback, tell] = useState('')
  const stage = useRef(null),
    timer = useRef(),
    speech = useRef(),
    status = useRef(),
    shop = useRef(null)
  const season = flags.scenery ? s.season : 'Summer'
  const hide = async () => {
    if (await mutate('hide_pet')) {
      act('idle')
      dismiss()
    }
  }
  const levelNow = progress.level,
    day = flags.scenery ? (s.auto ? clock : s.period) : 'Day',
    petOn = s.enabled && s.pet
  const reduceByApp = useAppMotion() !== 'full'
  const reduce = s.reduce || reduceByApp
  const eligiblePlots = sites
    .map((site, i) => ({ ...site, index: i }))
    .filter(
      ({ allowed, index }) => !selected || (allowed.includes(selected) && s.plots[index] !== selected),
    )
  const freeCount = (item) => availableCopies(s, item, null)
  const unlocked = (item) => {
    const entry = catalog[item]
    return (
      s.rewards &&
      !entry.event_only &&
      levelNow >= entry.level &&
      s.coins >= entry.cost &&
      Object.values(s.inventory).reduce((a, b) => a + b, 0) < 100
    )
  }
  const [visible, show] = useState(!document.hidden)
  useEffect(() => {
    const change = () => show(!document.hidden)
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
  }, [])
  useEffect(() => {
    const resize = () => narrow((stage.current?.clientWidth || window.innerWidth) < 650)
    resize()
    const watcher = window.ResizeObserver ? new window.ResizeObserver(resize) : null
    if (stage.current) watcher?.observe(stage.current)
    window.addEventListener('resize', resize)
    return () => {
      watcher?.disconnect()
      window.removeEventListener('resize', resize)
    }
  }, [expanded])
  useEffect(() => {
    const refreshClock = () => setClock(nowPeriod())
    const tick = s.auto ? setInterval(refreshClock, 30000) : null
    const close = (e) => {
      if (sheet || e.defaultPrevented || (e.type === 'keydown' && e.key !== 'Escape')) return
      if (edit || expanded) {
        e.preventDefault()
        if (edit) {
          editing(false)
          select(null)
        } else expand(false)
      }
    }
    window.addEventListener('keydown', close)
    window.addEventListener('budgetly:back', close)
    window.addEventListener('focus', refreshClock)
    return () => {
      clearInterval(tick)
      window.removeEventListener('keydown', close)
      window.removeEventListener('budgetly:back', close)
      window.removeEventListener('focus', refreshClock)
    }
  }, [expanded, edit, sheet, s.auto])
  useEffect(() => {
    if (pet?.resting) {
      clearTimeout(timer.current)
      act('sleep')
    } else act((previous) => (previous === 'sleep' ? 'idle' : previous))
  }, [pet?.resting])
  useEffect(() => {
    if (
      (!petOn && ['Pet closet', 'My Money Pet'].includes(sheet)) ||
      (!s.enabled && sheet === 'Meet your Money Pet') ||
      (!flags.scenery && sheet === 'Island scenery')
    )
      setSheet('')
  }, [petOn, s.enabled, flags.scenery, sheet])
  useEffect(
    () => () => {
      clearTimeout(timer.current)
      clearTimeout(speech.current)
      clearTimeout(status.current)
    },
    [],
  )
  useEffect(() => {
    if (!expanded) return
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => (document.body.style.overflow = old)
  }, [expanded])
  useEffect(() => {
    if (!visible || !petOn || edit || sheet || !['idle', 'sleep'].includes(action) || reduce) return
    const id = window.setTimeout(() => {
      if (!document.hidden && action === 'idle') act('sleep')
    }, 75000)
    return () => clearTimeout(id)
  }, [petOn, action, edit, sheet, reduce, visible])
  function note(m) {
    clearTimeout(status.current)
    tell(m)
    status.current = setTimeout(() => tell(''), 3200)
  }
  function reactTo(a, m) {
    clearTimeout(timer.current)
    clearTimeout(speech.current)
    act(a)
    say(m)

    if (a !== 'sleep') timer.current = setTimeout(() => act('idle'), a === 'play' ? 4300 : 2200)
    speech.current = setTimeout(() => say(''), a === 'play' ? 4100 : 2300)
  }
  const wake = async () => {
    if (!pet?.resting || (await mutate('wake'))) reactTo('wave', 'Good to see you!')
  }
  const greet = () => (action === 'sleep' ? wake() : reactTo('pet', 'Best day ever!'))
  const openPet = () => {
    setDraft({ name: s.name, avatar: s.avatar })
    setSheet(s.pet ? 'My Money Pet' : 'Meet your Money Pet')
  }
  const dismiss = () => {
    setSheet('')
    setSlot(null)
  }
  function focusMap() {
    window.requestAnimationFrame(() => {
      if (!expanded)
        stage.current?.scrollIntoView?.({ behavior: reduce ? 'instant' : 'smooth', block: 'center' })
    })
  }
  function editPlot(index) {
    setSlot(index)
    if (busy || !sites[index]) return
    setSheet(sites[index].name)
  }
  async function put(k, where) {
    if (where == null || busy) return
    const buy = k && !availableCopies(s, k, where)
    if (k && (!sites[where].allowed.includes(k) || s.plots[where] === k || (buy && !unlocked(k)))) return
    const ok = await mutate(!k ? 'remove' : buy ? 'buy_place' : 'place', {
      slot: where,
      ...(k ? { item: k } : {}),
    })
    if (!ok) return
    select(null)
    editing(false)
    dismiss()
    note(k ? catalog[k].name + ' placed · ' + sites[where].name : 'Returned to inventory')
    if (petOn && action !== 'sleep') reactTo('cheer', 'Love this spot!')
  }
  async function useLook(item) {
    if (!(await mutate('wear', { item }))) return
    dismiss()
    note(looks[item][0] + ' equipped')
    reactTo('wave', 'How do I look?')
    focusMap()
  }
  async function scenery(changes) {
    if (await mutate('scenery', changes)) return true
    return false
  }
  async function claim(task) {
    if (!(await mutate('claim', { task: task.id }))) return
    note('+' + task.coins + ' coins · +' + task.xp + ' XP')
    if (petOn && !away) reactTo('cheer', 'We did it!')
  }
  function startDecorating(key) {
    select(key)
    editing(true)
    focusMap()
  }
  const sky = skyIcons[periods.indexOf(day)],
    Season = seasonIcons[seasons.indexOf(s.season)],
    Sky = sky
  const away = action === 'sleep',
    state = away
      ? 'Dreaming'
      : action === 'play'
        ? 'Playing catch'
        : action === 'idle'
          ? 'Exploring'
          : 'Happy'
  const details = (
    <div className="p3-card top-tools">
      <div className="p3-card-title">
        <span className="p3-overline">Solara Coast</span>
        <h2>Savings Island</h2>
      </div>
      {s.rewards && (
        <div className="p4-meter">
          <span>
            <b>
              Next unlock ·{' '}
              {Object.values(catalog).find((item) => item.level === s.level + 1 && !item.event_only)
                ?.name || 'Level ' + (s.level + 1)}
            </b>
            <strong>{100 - (s.xp % 100)} XP left</strong>
          </span>
          <progress value={s.xp % 100} max="100" aria-label={'Level ' + (s.level + 1) + ' progress'} />
        </div>
      )}
      <Stats s={s} />
    </div>
  )
  function closet() {
    return (
      <div className="p3-closet">
        <FeatureTutorial guide="pet"/>
              <div className="p3-preview-character">
          <Face size={130} color={s.avatar} look={s.outfit} />
          <div>
            <b>{s.name}</b>
            <span>{looks[s.outfit][0]} · Equipped</span>
            <Stats s={s} />
          </div>
        </div>
        <div className="p3-look-grid">
          {Object.entries(looks).map(([k, [label]]) => {
            const price = outfits[k]
            const owns = s.owned.includes(k),
              equipped = s.outfit === k
            return (
              <button
                key={k}
                aria-label={
                  label + (equipped ? ' equipped' : owns ? ' · Wear' : ' · ' + price + ' coins')
                }
                aria-pressed={equipped}
                disabled={busy || equipped || (!owns && (!s.rewards || price > s.coins))}
                onClick={() => useLook(k)}
              >
                <Face size={90} look={k} color={s.avatar} />
                <strong>{label}</strong>
                <small>
                  {equipped ? 'Equipped' : owns ? 'Wear' : !s.rewards ? 'Shop paused' : price + ' coins'}
                </small>
              </button>
            )
          })}
        </div>
        <p className="p3-fine">Outfits stay in your closet. All prices use virtual coins.</p>
      </div>
    )
  }
  const control = (Icon, label, fn, primary = false) => (
    <button
      type="button"
      className={'p3-ctl' + (primary ? ' mint' : '')}
      onClick={fn}
      disabled={busy || (label === 'Nap' && away)}
      aria-label={label}
      title={label}
    >
      <Icon size={19} />
      <span>{label}</span>
    </button>
  )
  const tools = (
    <div className="p3-tools">
      {control(RefreshCw, 'Refresh mini games', reload)}
      {control(SlidersHorizontal, 'Island settings', () => setSheet('Island settings'))}
    </div>
  )
  return (
    <div className={'p3-wrap' + (reduce ? ' reduce' : '')}>
      <Paint />
      <div className="p3-bar">
        <button className="button ghost small" onClick={() => setSheet('Island guide')}>
          <Info size={17} /> How it works
        </button>
        {tools}
      </div>
      {error && !sheet && !expanded && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <section
        className={'p3-world' + (expanded ? ' p3-full' : '')}
        aria-label="Savings Island"
        aria-busy={busy}
        ref={stage}
      >
        {details}
        <div className="p3-frame">
          <Island
            small={small}
            data={{ ...s, sites, catalog, period: day, season: flags.scenery ? s.season : 'Summer' }}
            focus={selected}
            edit={edit}
            action={action}
            onFox={greet}
            onPlot={editPlot}
            live={!reduce && !sheet && visible}
          />
          <div className="p3-overlay">
            <div className="p3-chips">
              {flags.scenery && (
                <>
                  <button
                    aria-label={'Time of day: ' + day}
                    onClick={() => scenery({ auto: false, period: pick(periods.indexOf(day), periods) })}
                  >
                    <Sky size={17} />
                    {day}
                  </button>
                  <button aria-label={'Season: ' + s.season} onClick={() => setSheet('Island scenery')}>
                    <Season size={17} />
                    {s.season}
                    <ChevronDown size={15} />
                  </button>
                </>
              )}
            </div>
            <button
              title={expanded ? 'Exit full view' : 'Expand island'}
              aria-label={expanded ? 'Exit full view' : 'Expand island'}
              onClick={() => expand(!expanded)}
            >
              {expanded ? <Minimize size={18} /> : <Maximize size={18} />}
            </button>
          </div>
          {message && !edit && petOn && (
            <span className="p3-speech" role="status">
              {message}
            </span>
          )}
          {edit && (
            <div className="p3-edit-tip" role="status">
              {selected ? 'Choose a spot for ' + catalog[selected]?.name : 'Choose a plot to decorate'}
            </div>
          )}
          {error && expanded && !sheet && (
            <div className="p3-feedback" role="alert">
              {error}
            </div>
          )}
          {feedback && !edit && !error && (
            <div className="p3-feedback" role="status">
              <CheckCircle2 size={15} />
              {feedback}
            </div>
          )}
        </div>
        {edit ? (
          <div className="p3-under">
            <div>
              <strong>
                {s.plots.filter(Boolean).length} / {sites.length} plots
              </strong>
              <small>Only compatible plots are marked.</small>
            </div>
            <button
              className="p3-ctl mint"
              onClick={() => {
                editing(false)
                select(null)
              }}
            >
              <Check size={17} />
              Done
            </button>
          </div>
        ) : (
          <div className="p3-under">
            {petOn ? (
              <>
                <button className="p3-profile" onClick={openPet} aria-label="Manage Money Pet">
                  <span className="p3-avatar">
                    <Face size={48} color={s.avatar} look={s.outfit} action={action} />
                  </span>
                  <span>
                    <b>
                      {s.name} <ChevronRight size={15} />
                    </b>
                    <small>
                      <i />
                      {state}
                    </small>
                  </span>
                </button>
                <div className="p3-activities">
                  {control(Hand, away ? 'Wake' : 'Wave', () =>
                    away ? wake() : reactTo('wave', 'Hello, friend!'),
                  )}
                  {control(Volleyball, 'Play', async () => {
                    if (await mutate('play')) reactTo('play', 'Catch!')
                  })}
                  {control(MoonStar, 'Nap', async () => {
                    if (!away && (await mutate('nap'))) reactTo('sleep', 'Sweet dreams...')
                  })}
                  {control(Shirt, 'Dress up', () => setSheet('Pet closet'))}
                </div>
              </>
            ) : (
              <div>
                <strong>{s.enabled ? 'A friend for your island' : 'Your island'}</strong>
                <small>
                  {s.enabled
                    ? 'An optional companion with no upkeep.'
                    : s.plots.filter(Boolean).length + ' plots decorated'}
                </small>
              </div>
            )}
            <div className="p3-build">
              {s.enabled && !s.pet && control(PawPrint, 'Meet your pet', openPet, true)}
              {control(
                Hammer,
                'Decorate',
                () => {
                  startDecorating(null)
                },
                petOn,
              )}
            </div>
          </div>
        )}
      </section>
      {edit && (
        <section className="p3-locations" aria-label="Available plots">
          {eligiblePlots.length === 0 && (
            <p role="status">No suitable space is free. Choose Done to clear a neighboring plot.</p>
          )}
          {eligiblePlots.map(({ index, name }) => (
            <button key={index} className="p3-ctl" onClick={() => editPlot(index)}>
              {name}
              <small>{catalog[s.plots[index]]?.name || 'Empty'}</small>
            </button>
          ))}
        </section>
      )}
      <section className="p3-journey" aria-label="Island progress">
        <button onClick={() => setSheet('Island guide')}>
          <span className="p3-token">
            <Coins size={21} />
          </span>
          <div>
            <small>Virtual coins</small>
            <b>{s.rewards ? s.coins : 'Paused'}</b>
          </div>
        </button>
        <button onClick={() => setSheet('Island guide')}>
          <span className="p3-token">
            <Star size={21} />
          </span>
          <div>
            <small>Level {levelNow}</small>
            <b>{s.rewards ? s.xp + ' XP' : 'Paused'}</b>
            <progress value={s.xp % 100} max="100" />
          </div>
        </button>
        <button
          onClick={() => {
            openTab('Achievements')
            shop.current?.scrollIntoView({ block: 'center' })
          }}
        >
          <span className="p3-token">
            <Trophy size={21} />
          </span>
          <div>
            <small>Achievements</small>
            <b>
              {!flags.achievements ? 'Paused' : achievements.filter((a) => a.earned).length}{' '}
              {flags.achievements && ' / ' + achievements.length}
            </b>
          </div>
        </button>
      </section>

      <section ref={shop} className="p3-panel p3-catalog">
        <nav className="p3-tabs" aria-label="Mini game sections">
          {['Island shop', 'Daily habits', 'Achievements'].map((label) => (
            <button key={label} aria-pressed={tab === label} onClick={() => openTab(label)}>
              {label}
            </button>
          ))}
        </nav>
        {tab === 'Island shop' ? (
          <>
            <div className="p3-shophead">
              <h3>Island shop</h3>
              <span>
                {s.plots.filter(Boolean).length} of {sites.length} plots decorated
              </span>
            </div>
            <p className="p3-fine">
              Pick an item to see where it fits. Choose a location to confirm the price or use a spare
              copy.
            </p>
            <div className="p3-showcase">
              {Object.entries(catalog).map(([key, item]) => {
                const free = freeCount(key)
                const fits = sites.some((site, i) => site.allowed.includes(key) && s.plots[i] !== key)
                const possible = free > 0 || unlocked(key)
                let hint = item.cost + ' coins'
                if (!fits) hint = 'No suitable plot free'
                else if (free) hint = 'Place · ' + free + ' available'
                else if (item.event_only) hint = 'In use'
                else if (!s.rewards) hint = 'Shop paused'
                else if (item.level > levelNow) hint = 'Level ' + item.level
                else if (s.coins < item.cost) hint = 'Need ' + (item.cost - s.coins) + ' more coins'
                else if (!possible) hint = 'Inventory full'
                return (
                  <button
                    key={key}
                    className="p3-item"
                    disabled={busy || !fits || !possible}
                    onClick={() => startDecorating(key)}
                  >
                    <Specimen item={key} season={season} />
                    <strong>{item.name}</strong>
                    <small>{hint}</small>
                  </button>
                )
              })}
            </div>
          </>
        ) : tab === 'Daily habits' ? (
          <>
            <p className="p3-fine">
              Review your existing records once a day, Kuwait time. No missed-day penalties.
            </p>
            {!s.rewards ? (
              <p role="status">Virtual rewards are unavailable.</p>
            ) : (
              tasks.map((task) => (
                <div key={task.id} className="p3-line">
                  <span>
                    <strong>{task.name}</strong>
                    <small>
                      +{task.coins} coins · +{task.xp} XP
                    </small>
                  </span>
                  {task.claimed ? (
                    <strong>Claimed</strong>
                  ) : (
                    <div className="mini-actions">
                      <Link className="button ghost small" to={task.route}>
                        Open
                      </Link>
                      <button
                        className="p3-ctl mint"
                        disabled={busy || !task.eligible}
                        onClick={() => claim(task)}
                      >
                        {task.id === 'budget' ? 'Reviewed' : 'Claim'}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </>
        ) : !flags.achievements ? (
          <p role="status">Achievements are unavailable.</p>
        ) : (
          achievements.map((a) => (
            <div key={a.id} className="p3-line">
              <span className="p3-token">
                {a.earned ? <Trophy size={20} /> : <LockKeyhole size={20} />}
              </span>
              <div>
                <b>{a.name}</b>
                <small>{a.detail}</small>
              </div>
              <small>{a.earned ? 'Unlocked' : 'Locked'}</small>
            </div>
          ))
        )}
      </section>
      <div className="p3-links">
        <Link to="/more" className="button ghost">
          <ArrowLeft size={16} />
          Back to Explore
        </Link>
        <button onClick={() => setSheet('Manage participation')} className="button ghost">
          Manage participation
        </button>
      </div>
      <Modal open={!!sheet} title={sheet} onClose={dismiss} layerClass="p3-dialog">
        <div className={'p3-form' + (reduce ? ' reduce' : '')}>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          {sheet === 'Pet closet' && petOn && closet()}
          {sheet === 'Island scenery' && (
            <>
              <h4>Time of day</h4>
              <div className="p3-choices">
                {periods.map((period, i) => (
                  <Choice
                    key={period}
                    icon={skyIcons[i]}
                    selected={!s.auto && s.period === period}
                    onClick={() => scenery({ period, auto: false })}
                  >
                    {period}
                  </Choice>
                ))}
              </div>
              <Switch
                label="Follow Kuwait time"
                value={s.auto}
                change={(v) => scenery({ auto: v, period: day })}
              />
              <h4>Season</h4>
              <div className="p3-choices">
                {seasons.map((season, i) => (
                  <Choice
                    key={season}
                    icon={seasonIcons[i]}
                    selected={s.season === season}
                    onClick={() => scenery({ season })}
                  >
                    {season}
                  </Choice>
                ))}
              </div>
              <div className="p3-mini-stage">
                <Island
                  data={{ ...s, sites, catalog, period: day, enabled: false }}
                  action="idle"
                  edit={false}
                  small
                  live={false}
                  onFox={greet}
                />
              </div>
              <button
                className="button primary"
                onClick={() => {
                  dismiss()
                  if (petOn && !away)
                    reactTo(
                      'wave',
                      s.season === 'Winter'
                        ? 'Snow day!'
                        : s.season === 'Spring'
                          ? 'Look at the blossoms!'
                          : s.season === 'Autumn'
                            ? 'Leaf piles!'
                            : 'Beach time!',
                    )
                }}
              >
                Back to island
              </button>
            </>
          )}

          {slot !== null && (
            <>
              <div className="p3-between">
                <strong>{catalog[s.plots[slot]]?.name || 'Empty plot'}</strong>
                <Stats s={s} />
              </div>
              <p className="p3-fine">
                Only items that fit this terrain and clear nearby decorations are shown.{' '}
                {s.plots[slot] ? 'Replacing an item returns it to storage.' : ''}
              </p>
              {s.plots[slot] && !selected && (
                <button className="button ghost" disabled={busy} onClick={() => put(null, slot)}>
                  Return to inventory
                </button>
              )}
              <div className="p3-look-grid">
                {sites[slot].allowed
                  .filter((key) => catalog[key] && (!selected || key === selected))
                  .map((k) => {
                    const entry = catalog[k],
                      owned = availableCopies(s, k, slot) > 0,
                      placed = s.plots[slot] === k
                    return (
                      <button
                        key={k}
                        disabled={busy || placed || (!owned && !unlocked(k))}
                        onClick={() => put(k, slot)}
                      >
                        <Specimen item={k} season={season} />
                        <strong>{entry.name}</strong>
                        <small>
                          {placed
                            ? 'Placed'
                            : owned
                              ? 'Place owned'
                              : entry.event_only
                                ? 'In use'
                                : entry.level > levelNow
                                  ? 'Level ' + entry.level
                                  : !s.rewards
                                    ? 'Shop paused'
                                    : entry.cost + ' coins - Buy and place'}
                        </small>
                      </button>
                    )
                  })}
              </div>
              {!sites[slot].allowed.some((k) => catalog[k] && (!selected || selected === k)) && (
                <p role="status">
                  Nearby items need this space. Try another plot or return a nearby item to storage.
                </p>
              )}
            </>
          )}
          {['My Money Pet', 'Meet your Money Pet'].includes(sheet) && (
            <>
              <div className="p3-preview-character">
                <Face size={135} color={draft.avatar} look={draft.outfit} action="wave" />
                <div>
                  <b>{draft.name.trim() || 'Mango'}</b>
                  <span>Island fox · {draft.avatar}</span>
                </div>
              </div>
              <label className="field">
                <span>Pet name</span>
                <input
                  value={draft.name}
                  maxLength={16}
                  placeholder="Mango"
                  autoComplete="off"
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </label>
              <div className="p3-choices">
                {['Ginger', 'Cocoa', 'Frost'].map((c) => (
                  <Choice
                    key={c}
                    selected={draft.avatar === c}
                    onClick={() => setDraft({ ...draft, avatar: c })}
                  >
                    <i
                      style={{
                        background: { Ginger: '#fa902f', Cocoa: '#ae7357', Frost: '#dce7f8' }[c],
                      }}
                    />
                    {c}
                  </Choice>
                ))}
              </div>
              <p className="p3-fine">
                Time away just means a longer nap. Your pet needs no feeding, streaks or payments.
              </p>
              <button
                className="button primary"
                disabled={busy || !draft.name.trim()}
                onClick={async () => {
                  if (await mutate('pet_profile', { name: draft.name.trim(), avatar: draft.avatar })) {
                    dismiss()
                    reactTo('wave', 'Good to see you!')
                  }
                }}
              >
                {s.pet ? 'Save changes' : 'Invite to my island'}
              </button>
              {s.pet && (
                <button
                  className="button ghost"
                  onClick={async () => {
                    if (!(await mutate('hide_pet'))) return
                    dismiss()
                    act('idle')
                    note('Your pet is resting off the island.')
                  }}
                >
                  Hide pet and keep outfits
                </button>
              )}
            </>
          )}

          {sheet === 'Island guide' && (
            <>
              <div className="p3-preview-character">
                {petOn ? (
                  <Face color={s.avatar} look={s.outfit} size={110} />
                ) : (
                  <Specimen item="cottage" season={season} size={110} />
                )}
                <div>
                  <b>Solara Coast</b>
                  <span>
                    Level {levelNow} · {100 - (s.xp % 100)} XP to the next level
                  </span>
                </div>
              </div>
              {s.enabled && (
                <p>
                  Your fox is optional. Tap to say hello, play catch or let it nap. Tap the name to
                  change its coat or hide it. Breaks never cost progress.
                </p>
              )}
              <p>
                Choose Decorate, then pick a plot. Buildings need solid foundations, gardens need soil,
                and the center stays open for play. Replacing a decoration frees it for reuse.
              </p>
              <p>
                Claim coins and XP for existing habits. Coins are virtual, have no cash value and never
                affect your wallets or balances. There are no purchases with real money.
              </p>
              <button className="button primary" onClick={dismiss}>
                Back to island
              </button>
            </>
          )}
          {sheet === 'Island settings' && (
            <>
              {s.enabled && (
                <Switch
                  label="Show Money Pet"
                  description="Hiding your companion keeps its outfits."
                  value={s.pet}
                  change={(v) => (v ? openPet() : hide())}
                />
              )}
              {flags.scenery && (
                <button className="button ghost" onClick={() => setSheet('Island scenery')}>
                  Time and seasons
                </button>
              )}
              <Switch
                label="Reduce motion"
                description={
                  reduceByApp
                    ? 'Your app or device already limits motion.'
                    : 'Keep movement gentle or turn it off.'
                }
                disabled={reduceByApp}
                value={reduce}
                change={(value) => scenery({ reduce: value })}
              />
              <button className="button ghost" onClick={() => setSheet('Manage participation')}>
                Manage participation
              </button>
            </>
          )}
          {sheet === 'Manage participation' && (
            <>
              <p>
                Pause Mini games at any time. Your pet, island, outfits and earned rewards stay saved.
                Joined events pause until you join them again.
              </p>
              <button className="button ghost" disabled={busy} onClick={() => mutate('pause')}>
                Pause Mini games
              </button>
              <button className="button primary" onClick={dismiss}>
                Keep playing
              </button>
            </>
          )}
        </div>
      </Modal>
    </div>
  )
}
