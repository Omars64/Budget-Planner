import FeatureTutorial from '../../components/FeatureTutorial'
import React, { useState, useLayoutEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAppMotion } from '../../lib/appMotion'
import SavingsIsland from '../island/SavingsIsland'
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Check,
  CheckCircle2,
  Coins,
  Star,
  RotateCcw,
  Compass,
  Trophy,
  Info,
  Share2,
  SlidersHorizontal,
  Pause,
  BookOpen,
  CalendarDays,
  ShoppingBasket,
  Trees,
  Route,
  MapPin,
  House,
  Car,
  Receipt,
  LockKeyhole,
  Lightbulb,
  Copy,
  Flag,
} from 'lucide-react'
import Modal from '../../components/Modal'
import { money, price, packs, jobs, goals, cashStart, months, run, stamp, score } from './game'
import './games.css'
const Btn = ({ children, primary = false, onClick, ...rest }) => (
  <button
    className={'g-btn ' + (primary ? 'main' : 'outline')}
    onClick={onClick}
    type="button"
    {...rest}
  >
    {children}
  </button>
)
const Bar = ({ v, max = 100 }) => (
  <div className="g-bar">
    <i style={{ width: Math.min(100, Math.max(0, (v / max) * 100)) + '%' }} />
  </div>
)
const Row = ({ name, value, cls = '' }) => (
  <div className={'g-row ' + cls}>
    <span>{name}</span>
    <b>{value}</b>
  </div>
)
const Art = ({ type, children, cls = '' }) => (
  <div className={'g-scene ' + type + ' ' + cls}>
    <div className="g-art" aria-hidden="true" />
    <div className="g-overlay">{children}</div>
  </div>
)
const Tag = ({ icon: Icon, children }) => (
  <span className="g-tag">
    <Icon size={15} />
    {children}
  </span>
)
function Club({ s, open }) {
  const earned = s.badges.filter((a) => a.earned).length
  return (
    <div className="g-club">
      <button
        hidden={!s.rewards && !s.progress}
        onClick={() => open('Achievements')}
        aria-label="Achievements and virtual rewards"
      >
        {s.rewards && (
          <>
            <span>
              <Coins size={18} />
              {s.coins}
            </span>
            <span>
              <Star size={17} />
              Lv. {s.level}
            </span>
          </>
        )}
        {s.progress && (
          <span>
            <Trophy size={17} />
            {earned}/{s.badges.length}
          </span>
        )}
      </button>
      <button className="g-circle" onClick={() => open('Game settings')} aria-label="Game settings">
        <SlidersHorizontal size={18} />
      </button>
    </div>
  )
}
function Lobby({ s, go, open }) {
  const p = s.path,
    q = s.quiz,
    n = q?.answers.length || 0
  const complete = p?.steps.length === 6
  const stopped = !s.master || !s.enabled
  return (
    <div className="g-lobby">
      <div className="g-toolbar">
        <div className="g-inline">
          <Link className="g-text" to="/more">
            <ArrowLeft size={16} />
            Explore
          </Link>
          <button
            aria-label="About mini games"
            className="g-help"
            onClick={() => open('About mini games')}
          >
            <Info size={17} />
          </button>
        </div>
        <Club {...{ s, open }} />
      </div>
      {stopped || (!s.life && !s.guess && !s.island) ? (
        <div className="g-panel g-center">
          <Pause size={38} />
          <h3>
            {!s.master
              ? 'Mini games unavailable'
              : !s.enabled
                ? 'Mini games paused'
                : 'No games selected'}
          </h3>
          <p>Your saved progress is here whenever you return.</p>
          <Btn primary onClick={() => open('Game settings')}>
            Game settings
          </Btn>
        </div>
      ) : (
        <>
          {s.life && (
            <Art type="path" cls="hero">
              <Tag icon={Route}>
                6 months ·{' '}
                {p
                  ? complete
                    ? 'Story complete'
                    : 'Month ' + (p.steps.length + 1)
                  : 'Interactive story'}
              </Tag>
              <h2>Life Path</h2>
              <p>
                {p
                  ? complete
                    ? 'See how your choices shaped the last six months.'
                    : jobs[p.job][0] + ' · ' + goals[p.goal][0]
                  : 'A new job, a place to live and six months to reach your goal.'}
              </p>
              <button className="g-play" onClick={() => go('life')}>
                {!p ? 'Start story' : complete ? 'View ending' : 'Continue story'}{' '}
                <ArrowRight size={18} />
              </button>
            </Art>
          )}
          <div className="g-pair">
            {s.guess && (
              <Art type="guess">
                <Tag icon={CalendarDays}>
                  {n === 3 && !q.review ? 'Daily complete' : 'Daily challenge'}
                </Tag>
                <h2>Price Guess</h2>
                <p>
                  {packs[q.pack][0]} · {n}/3
                </p>
                <button className="g-play" onClick={() => go('guess')}>
                  {q?.review ? 'Continue' : n === 3 ? 'See results' : n ? 'Continue' : 'Play today'}{' '}
                  <ArrowRight size={17} />
                </button>
              </Art>
            )}
            {s.island && (
              <Art type="island">
                <Tag icon={MapPin}>Solara Coast</Tag>
                <h2>Savings Island</h2>
                <p>
                  {s.pet?.visible
                    ? s.pet.name + ' · ' + (s.scenery.season || 'Summer')
                    : 'Your own island'}
                </p>
                <button className="g-play" onClick={() => go('island')}>
                  Visit island <ArrowRight size={17} />
                </button>
              </Art>
            )}
          </div>
          {s.guess && (
            <button className="g-line" onClick={() => go('practice')}>
              <span className="g-tile">
                <ShoppingBasket />
              </span>
              <span>
                <strong>Practice packs</strong>
                <small>Pick a topic and play at your own pace</small>
              </span>
              <ChevronRight />
            </button>
          )}
          {s.progress && (
            <button className="g-line" onClick={() => open('Achievements')}>
              <span className="g-tile">
                <Trophy />
              </span>
              <span>
                <strong>Achievements</strong>
                <small>
                  {s.badges.filter((a) => a.earned).length} of {s.badges.length} unlocked
                </small>
              </span>
              <ChevronRight />
            </button>
          )}
        </>
      )}
    </div>
  )
}
function Intro({ s, save }) {
  const [job, choose] = useState(s.previous?.job ?? 0),
    [goal, target] = useState(s.previous?.goal ?? 0)
  return (
    <div className="g-grid">
      <div>
        <Art type="path" cls="feature">
          <Tag icon={Compass}>Life Path · 6 months</Tag>
          <h2>New in the city</h2>
        </Art>
        <div className="g-panel">
          <h3>Choose your job</h3>
          {jobs.map(([name, salary, info], i) => (
            <Pick
              key={name}
              onClick={() => choose(i)}
              active={job === i}
              title={name}
              desc={info}
              amount={money(salary)}
            />
          ))}
        </div>
      </div>
      <div className="g-panel">
        <h3>What’s your goal?</h3>
        {goals.map(([name, value], i) => (
          <Pick
            key={name}
            onClick={() => target(i)}
            active={goal === i}
            title={name}
            amount={money(value)}
          />
        ))}
        <div className="g-break">
          <Row name="Starting cash" value={money(cashStart)} />
          <Row name="Food, transport & basics" value="180 / month" />
        </div>
        <p className="g-small">All figures are fictional KWD. Your choices only affect this story.</p>
        <Btn primary onClick={() => save({ kind: 'start', job, goal })}>
          Begin month 1 <ArrowRight size={17} />
        </Btn>
      </div>
    </div>
  )
}
function Pick({ title, desc, amount, active, onClick }) {
  return (
    <button className="g-pick" aria-pressed={active} onClick={onClick}>
      <span className="g-choice" />
      <span>
        <strong>{title}</strong>
        {desc && <small>{desc}</small>}
      </span>
      {amount && <b>{amount}</b>}
    </button>
  )
}
function ShareActions({ s, open }) {
  return (
    <div className="g-flex">
      {s.share && (
        <Btn onClick={() => open('Share preview')}>
          <Share2 size={16} />
          Share
        </Btn>
      )}
      {(s.rewards || s.progress) && (
        <Btn onClick={() => open('Achievements')}>
          <Trophy size={16} />
          Progress
        </Btn>
      )}
    </div>
  )
}
function Bonus({ s, id }) {
  if (!s.rewards) return null
  return (
    <div className="g-tip">
      {s.bonus?.id === id ? (
        <>
          <Coins size={19} />+{s.bonus.coins} virtual coins · +{s.bonus.xp} XP
        </>
      ) : (
        <>
          <Check size={19} />
          Completed · Practice again anytime
        </>
      )}
    </div>
  )
}
function Story({ s, save, go, open }) {
  const path = s.path
  const [pick, select] = useState(null),
    [amount, transfer] = useState('')
  const clear = () => {
    select(null)
    transfer('')
  }
  useLayoutEffect(() => scrollPage(), [path?.steps.length])
  if (!path) return <Intro {...{ s, save }} />
  const { cash, fund, i, history, salary, question, before, bill, care, rent } = run(path)
  const [goal, total] = goals[path.goal]
  if (i === 6) {
    const prev = s.previous ? run(s.previous) : null
    return (
      <div className="g-grid">
        <div>
          <Art type="path" cls="feature">
            <Tag icon={Flag}>Six months later</Tag>
            <h2>{fund >= total ? 'Goal reached!' : 'Your ending'}</h2>
          </Art>
          <div className="g-panel">
            <h3>{goal}</h3>
            <div className="g-amount">
              {money(fund)} <small>of {money(total)}</small>
            </div>
            <Bar v={fund} max={total} />
            <Row name="Cash left" value={money(cash)} />
            <Row name="Cash + savings" value={money(cash + fund)} />
            <p>
              {fund >= total
                ? 'You hit your savings target with ' +
                  money(cash) +
                  ' still available for everyday costs.'
                : money(total - fund) +
                  ' short of your goal. ' +
                  (cash >= total - fund
                    ? 'You kept enough in cash to cover the difference.'
                    : 'A smaller rent or an earlier pay rise could leave more room next time.')}
            </p>
            <Bonus s={s} id="path" />
            <ShareActions {...{ s, open }} />
          </div>
        </div>
        <div className="g-panel">
          <h3>Your six decisions</h3>
          <SavingPlot history={history} total={total} />
          <Timeline history={history} />
          {prev && (
            <div className="g-break">
              <h4>Compared with your last story</h4>
              <p className="g-small">
                {jobs[s.previous.job][0]} · {goals[s.previous.goal][0]}
              </p>
              {[
                ['Saved', fund, prev.fund],
                ['Cash left', cash, prev.cash],
                ['Total', cash + fund, prev.cash + prev.fund],
              ].map(([label, x, y]) => (
                <Row key={label} name={label} value={money(y) + ' → ' + money(x)} />
              ))}
            </div>
          )}
          <Btn primary onClick={() => save({ kind: 'retry' })}>
            <RotateCcw size={17} />
            Try another path
          </Btn>
          <Btn onClick={() => go('lobby')}>Back to mini games</Btn>
        </div>
      </div>
    )
  }
  const options = question.slice(2),
    available = before + (options[pick]?.[2] || 0)
  const move = amount === '' ? 0 : Number(amount)
  const valid = Number.isInteger(move) && move >= -fund && move <= available
  const decide = async () => {
    if (pick === null || !valid) return
    if (await save({ kind: 'decide', pick, transfer: move })) clear()
  }
  return (
    <div className="g-grid">
      <div className="g-stack">
        <Art type="path" cls="feature">
          <Tag icon={MapPin}>
            Month {i + 1} of 6 · {months[i]}
          </Tag>
          <h2>{question[0]}</h2>
        </Art>
        <section className="g-panel" key={i}>
          <div className="g-steps">
            {months.map((m, j) => (
              <i key={m} className={j < i ? 'done' : j === i ? 'current' : ''} />
            ))}
          </div>
          <h3>{question[1]}</h3>
          {options.map(([title, desc, , cost], k) => (
            <Pick
              key={title}
              title={title}
              desc={desc}
              amount={cost}
              active={pick === k}
              onClick={() => {
                select(k)
                transfer('')
              }}
            />
          ))}
          {pick !== null && (
            <div className="g-box">
              <Row name="After this choice" value={money(available)} />
              <label htmlFor="move">Move to savings (KWD)</label>
              <div className="g-flex">
                {[0, 50, 100, Math.max(0, available)].map((n, k) => (
                  <button
                    key={k}
                    className="g-chip"
                    aria-pressed={move === n && amount !== ''}
                    disabled={n > available}
                    onClick={() => transfer(String(n))}
                  >
                    {k === 3 ? 'Max' : n}
                  </button>
                ))}
                <button
                  className="g-chip"
                  onClick={() => transfer(String(Math.min(0, Math.max(-fund, available))))}
                  disabled={!fund || available >= 0}
                >
                  Cover gap
                </button>
              </div>
              <input
                id="move"
                type="number"
                inputMode="decimal"
                value={amount}
                min={-fund}
                max={available}
                step="1"
                placeholder="0"
                onChange={(e) => transfer(e.target.value)}
              />
              {valid ? (
                <div aria-live="polite">
                  <Row name="Cash after transfer" value={money(available - move)} />
                  <Row name="Savings after transfer" value={money(fund + move)} />
                </div>
              ) : (
                <p role="alert">
                  Use whole KWD from {-fund} to {available}. Negative amounts draw from savings.
                </p>
              )}
              <small>A negative amount uses your savings to cover a shortfall.</small>
            </div>
          )}
          <Btn primary disabled={pick === null || !valid} onClick={decide}>
            {i === 5 ? 'See my ending' : 'Continue to month ' + (i + 2)} <ArrowRight size={16} />
          </Btn>
        </section>
      </div>
      <div className="g-stack">
        <div className="g-panel">
          <div className="g-inline spread">
            <h3>This month</h3>
            <button
              className="g-help"
              aria-label="How the simulation works"
              onClick={() => open('Life Path rules')}
            >
              <Info size={18} />
            </button>
          </div>
          <Row name="Carried over" value={money(cash)} />
          <Row name={jobs[path.job][0]} value={'+' + money(salary)} cls="plus" />
          <Row name="Essentials" value="−180" />
          {rent > 0 && <Row name="Rent" value={'−' + rent} />}
          {bill > 0 && <Row name="Laptop instalment" value={'−' + bill} />}
          {care > 0 && <Row name="Phone payment" value={'−' + care} />}
          <Row name="Available before choice" value={money(before)} cls="total" />
          <div className="g-break">
            <Row name={goal} value={money(fund) + ' / ' + total} />
            <Bar v={fund} max={total} />
          </div>
        </div>
        {i > 0 && (
          <div className="g-panel">
            <h3>Decisions so far</h3>
            <Timeline history={history} />
            <Btn
              onClick={() => {
                save({ kind: 'undo' }).then((ok) => {
                  if (ok) clear()
                })
              }}
            >
              <RotateCcw size={15} />
              Redo last month
            </Btn>
          </div>
        )}
        <button className="g-text" onClick={() => open('Restart story?')}>
          Restart story
        </button>
      </div>
    </div>
  )
}

function SavingPlot({ history, total }) {
  const largest = Math.max(total, ...history.map((x) => x.fund))
  return (
    <div className="g-plot">
      <div className="g-inline spread">
        <strong>Savings by month</strong>
        <small>KWD</small>
      </div>
      <div className="g-bars">
        {history.map((x, k) => (
          <div key={k}>
            <b>{x.fund}</b>
            <span>
              <i style={{ height: (x.fund / largest) * 100 + '%' }} />
            </span>
            <small>M{k + 1}</small>
          </div>
        ))}
      </div>
    </div>
  )
}
function Timeline({ history }) {
  return (
    <div className="g-log">
      {history.map((x, i) => (
        <details key={x.title}>
          <summary>
            <span>{i + 1}</span>
            <b>{x.label}</b>
            <span>{money(x.fund)} saved</span>
            <ChevronDown size={16} />
          </summary>
          <Row name="Income" value={money(x.salary)} />
          <Row name="Regular expenses" value={money(x.base)} />
          <Row name="Decision" value={money(x.impact)} />
          <Row name="Moved to savings" value={money(x.transfer)} />
          <Row name="Cash remaining" value={money(x.cash)} />
        </details>
      ))}
    </div>
  )
}

function Practice({ s, start }) {
  return (
    <div className="g-stack">
      <Art type="guess" cls="feature">
        <Tag icon={BookOpen}>Price Guess</Tag>
        <h2>Practice packs</h2>
      </Art>
      <div className="g-panel">
        <h3>Pick a topic</h3>
        <p className="g-small">
          Three questions per pack. Practice leaves your daily result and coin balance alone.
        </p>
        {packs.map(([title, kind], i) => (
          <button key={title} className="g-line" onClick={() => start(i)}>
            <span className="g-tile">
              {React.createElement([ShoppingBasket, Car, House, Receipt][i])}
            </span>
            <span>
              <strong>{title}</strong>
              <small>
                {kind}
                {i === s.quiz.pack ? ' · Today’s pack' : ''}
              </small>
            </span>
            <b>
              {s.practice?.pack === i && s.practice.answers.length < 3
                ? 'Resume'
                : s.earned['pack' + i]
                  ? 'Replay'
                  : 'Play'}
            </b>
            <ChevronRight size={17} />
          </button>
        ))}
      </div>
    </div>
  )
}
function Quiz({ s, save, go, open, mode, start }) {
  const training = mode === 'pack'
  const q = training ? s.practice : s.quiz
  const [choice, set] = useState(null)
  useLayoutEffect(() => {
    if (!q?.review) scrollPage()
  }, [q?.answers?.length, q?.review])
  if (!q)
    return (
      <div className="g-panel">
        <p>Ready for the next pack?</p>
        <Btn onClick={() => go(training ? 'practice' : 'guess')}>Choose a challenge</Btn>
      </div>
    )
  const [name, , items] = packs[q.pack]
  const n = q.answers.length
  const id = 'quiz-' + q.day

  const meta = { training, day: q.day, pack: q.pack }
  const submit = () => {
    if (choice !== null && !q.review && n < 3) save({ ...meta, kind: 'answer', pick: choice })
  }
  const review = q.review,
    index = review ? n - 1 : n
  const label = training ? 'Practice' : stamp(q.day)
  if (index === 3) {
    return (
      <div className="g-grid">
        <div>
          <Art type="guess" cls="feature">
            <Tag icon={CheckCircle2}>{label}</Tag>
            <h2>{score(q)} of 3 correct</h2>
          </Art>
          <div className="g-panel">
            <h3>{name}</h3>
            <p>
              {training
                ? 'Practice complete. Try a different topic whenever you like.'
                : 'A new challenge arrives at midnight in Kuwait.'}
            </p>
            {!training && <Bonus s={s} id={id} />}
            <Btn primary onClick={() => start(q.pack, true)}>
              <RotateCcw size={16} />
              Practice this pack
            </Btn>
            <Btn onClick={() => go('practice')}>
              Browse all packs <ArrowRight size={16} />
            </Btn>
            {!training && <ShareActions {...{ s, open }} />}
          </div>
        </div>
        <div className="g-panel">
          <h3>Check your answers</h3>
          {items.map(([title, , , opts, correct, why], i) => (
            <details key={title} className="g-result">
              <summary>
                {correct === opts[q.answers[i]] ? (
                  <CheckCircle2 className="plus" />
                ) : (
                  <Lightbulb className="gold" />
                )}
                <strong>{title}</strong>
                <ChevronDown size={17} />
              </summary>
              <Row name="You picked" value={price(opts[q.answers[i]])} />
              <Row name="Answer" value={price(correct)} />
              <p>{why}</p>
            </details>
          ))}
          <p className="g-small">Source · Budgetly fictional price list · {stamp(q.day)}</p>
          <Btn onClick={() => go('lobby')}>Back to mini games</Btn>
        </div>
      </div>
    )
  }
  const [title, prompt, rows, opts, correct, why] = items[index]
  const picked = review ? q.answers[index] : choice
  return (
    <div className="g-grid">
      <div>
        <Art type="guess" cls="feature">
          <Tag icon={ShoppingBasket}>
            {label} · {index + 1} of 3
          </Tag>
          <h2>{title}</h2>
        </Art>
        <div className="g-panel">
          <div className="g-inline spread">
            <h3>{name}</h3>
            <button className="g-help" aria-label="Price source" onClick={() => open('Price source')}>
              <Info size={18} />
            </button>
          </div>
          {rows.map(([item, v, count]) => (
            <Row
              key={item}
              name={item}
              value={v === null ? 'Offer' : (count !== 1 ? count + ' × ' : '') + price(v)}
            />
          ))}
          <p className="g-small">Budgetly fictional prices · {stamp(q.day)}</p>
        </div>
      </div>
      <section className="g-panel" key={index}>
        <div className="g-steps">
          {items.map(([a], k) => (
            <i className={k < n ? 'done' : k === n ? 'current' : ''} key={a} />
          ))}
        </div>
        <h3>{prompt}</h3>
        {opts.map((v, k) => (
          <button
            type="button"
            key={v}
            className={
              'g-option ' + (review ? (v === correct ? 'correct' : picked === k ? 'miss' : '') : '')
            }
            aria-pressed={k === picked}
            disabled={review}
            onClick={() => set(k)}
          >
            <span>{'ABC'[k]}</span>
            <strong>{price(v)}</strong>
            {review && v === correct ? <CheckCircle2 /> : picked === k ? <Check /> : null}
          </button>
        ))}
        {review ? (
          <>
            <div role="status" className="g-box">
              <h4>{opts[picked] === correct ? 'Exactly right!' : 'The answer is ' + price(correct)}</h4>
              <p>{why}</p>
            </div>
            <Btn
              primary
              onClick={() => {
                save({ ...meta, kind: 'advance' }).then((ok) => {
                  if (ok) set(null)
                })
              }}
            >
              {n === 3 ? 'View results' : 'Next question'} <ArrowRight size={16} />
            </Btn>
          </>
        ) : (
          <Btn primary disabled={choice === null} onClick={submit}>
            Check answer <ArrowRight size={16} />
          </Btn>
        )}
        {!training && (
          <button className="g-text" onClick={() => go('practice')}>
            Practice packs <ChevronRight size={16} />
          </button>
        )}
      </section>
    </div>
  )
}
function Switch({ field, label, desc, s, save }) {
  return (
    <button
      type="button"
      className="g-toggle"
      role="switch"
      disabled={s['admin_' + field] === false || s.waiting}
      aria-checked={s[field] && s['admin_' + field] !== false}
      onClick={() => save({ kind: 'setting', field, value: !s[field] })}
    >
      <span>
        <strong>{label}</strong>
        {s['admin_' + field] === false ? <small>Paused by admin</small> : desc && <small>{desc}</small>}
      </span>
      <i />
    </button>
  )
}
const rules = (
  <>
    All six paychecks, costs and choices belong to a fictional character. Each month starts with the
    previous cash balance plus salary, less rent, essentials and instalments. Savings stay separate until
    you transfer them back. Tap a decision in the timeline to see the maths.
  </>
)
function Sheet({ panel, open, s, save, go, today, mode, busy, error }) {
  const [msg, note] = useState('')
  const close = () => open('')
  const toggle = (field, label, desc) => <Switch key={field} {...{ s, save, field, label, desc }} />

  const shareText =
    mode === 'life'
      ? 'I finished a six-month story in Budgetly’s Life Path.'
      : 'I completed a Price Guess challenge in Budgetly.'
  return (
    <Modal open={!!panel} title={panel} onClose={close} size="small" layerClass="g-modal">
      <div className={'g4 g-dialog ' + (s.reduce ? 'g-slow' : '')}>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <fieldset className="game-content" disabled={busy}>
          {panel === 'About mini games' && (
            <>
              <p>
                Explore fictional decisions, estimate prices and unlock items for Savings Island. Game
                choices stay separate from your wallets, goals and transactions.
              </p>
              {s.rewards ? (
                <>
                  {s.life && <Row name="Life Path · first ending" value="40 coins + 50 XP" />}
                  {s.guess && <Row name="Price Guess · once a day" value="15 coins + 20 XP" />}
                </>
              ) : (
                <p>Virtual rewards are paused.</p>
              )}
              <p>
                Coins are for the island shop only. Every 100 XP adds a level. Take a break whenever you
                want.
              </p>
              <Btn primary onClick={close}>
                Got it
              </Btn>
            </>
          )}
          {panel === 'Life Path rules' && (
            <>
              <p>{rules}</p>
              <p>
                All amounts are in whole KWD. Replaying a story lets you compare outcomes. Only the first
                ending earns a virtual reward.
              </p>
            </>
          )}
          {panel === 'Price source' && (
            <>
              <p>
                Budgetly fictional prices · {stamp(mode === 'pack' ? s.practice?.day || today : today)}
              </p>
              <p>
                These are invented shelf prices for practising arithmetic. One KWD is 1,000 fils. The
                daily pack rotates at midnight in Kuwait.
              </p>
              <p>
                {s.rewards && 'Completing a daily pack earns the same reward at any score. '}Practice is
                unlimited.
              </p>
            </>
          )}

          {panel === 'Restart story?' && (
            <>
              <p>
                Discard the current decisions and choose a new starting point? Your previous completed
                story and rewards stay saved.
              </p>
              <Btn
                primary
                onClick={() =>
                  save({ kind: 'restart' }).then((ok) => {
                    if (ok) close()
                  })
                }
              >
                Start over
              </Btn>
              <Btn onClick={close}>Keep this story</Btn>
            </>
          )}
          {panel === 'Game settings' && (
            <>
              <h4>Show in Mini games</h4>
              {toggle('life', 'Life Path', 'Career, home and savings choices')}
              {toggle('guess', 'Price Guess', 'Daily challenges and practice')}
              {toggle('island', 'Savings Island', 'Your pet, scenery and shop')}
              {toggle('reduce', 'Reduce motion')}
              {toggle('share', 'Show share button', 'Review a private card before exporting')}
              <p className="g-small">
                Pausing keeps your progress and leaves joined events until you rejoin.
              </p>
              <Btn
                onClick={() => {
                  open('Pause mini games?')
                }}
              >
                {'Pause mini games'}
              </Btn>
            </>
          )}
          {panel === 'Pause mini games?' && (
            <>
              <p>
                Your stories, rewards and island stay saved. You can rejoin seasonal events when you come
                back.
              </p>
              <Btn primary onClick={() => save({ kind: 'pause' })}>
                Pause mini games
              </Btn>
              <Btn onClick={close}>Keep playing</Btn>
            </>
          )}
          {panel === 'Achievements' && (
            <>
              {s.rewards && (
                <div className="g-box">
                  <Row name="Virtual coins" value={s.coins} />
                  <Row name={'Level ' + s.level} value={s.xp + ' XP'} />
                  <Bar v={s.xp % 100} />
                  <small>{100 - (s.xp % 100)} XP to next level</small>
                </div>
              )}
              {s.progress ? (
                s.badges.map(({ id, name: label, detail: desc, earned }) => (
                  <div className="g-badge" key={id}>
                    <span className={'g-tile ' + (earned ? 'gold' : '')}>
                      {earned ? <Trophy /> : <LockKeyhole />}
                    </span>
                    <span>
                      <strong>{label}</strong>
                      <small>{desc}</small>
                    </span>
                    {earned && <CheckCircle2 size={17} />}
                  </div>
                ))
              ) : (
                <small>Achievements are paused by admin.</small>
              )}
              {s.records.length > 0 && (
                <>
                  <h4>Daily results</h4>
                  {s.records.map((q) => (
                    <Row
                      key={q.day}
                      name={stamp(q.day) + ' · ' + packs[q.pack][0]}
                      value={score(q) + '/3'}
                    />
                  ))}
                </>
              )}
              {s.island && s.enabled && s.master && (
                <Btn
                  primary
                  onClick={() => {
                    go('island')
                    close()
                  }}
                >
                  Visit island <Trees size={17} />
                </Btn>
              )}
              <small>Virtual rewards have no cash value.</small>
            </>
          )}
          {panel === 'Share preview' && s.share && (
            <>
              <Art type={mode === 'life' ? 'path' : 'guess'} cls="share">
                <Tag icon={CheckCircle2}>Budgetly · Mini games</Tag>
                <h3>{shareText}</h3>
              </Art>
              <p>
                Only the sentence above is included. Your name, choices, amounts, results and island are
                private.
              </p>
              <Btn
                primary
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(shareText)
                    note('Copied')
                  } catch {
                    note('Select the sentence above to copy it.')
                  }
                }}
              >
                <Copy size={16} />
                Copy message
              </Btn>
              <Btn onClick={() => exportMessage(shareText, note)}>Save message</Btn>
              <div role="status">{msg}</div>
            </>
          )}
        </fieldset>
      </div>
    </Modal>
  )
}

function scrollPage() {
  document.scrollingElement?.scrollTo(0, 0)
  document.querySelector('.main-area')?.scrollTo(0, 0)
}

async function exportMessage(message, note) {
  try {
    if (navigator.share && navigator.canShare?.({ text: message })) {
      await navigator.share({ text: message })
      return
    }
    const url = URL.createObjectURL(new Blob([message], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.download = 'Budgetly-milestone.txt'
    link.href = url
    document.body.append(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1500)
    note('Message ready')
  } catch (err) {
    if (err.name !== 'AbortError') note('Use Copy message or select the message to share it.')
  }
}

export default function GameHub({ snapshot, mutate, busy, error, reload }) {
  const [query, navigate] = useSearchParams()
  const [panel, open] = useState('')
  const [bonus, reward] = useState(null)
  const motion = useAppMotion()
  const { progress: p, games, flags, day: today } = snapshot
  const s = {
    ...games,
    waiting: busy,

    ...games.prefs,
    previous: games.previous,
    master: flags.mini_games,
    enabled: snapshot.opted_in,
    coins: p.coins,
    xp: p.xp,
    level: p.level,
    pet: p.pet,
    scenery: p.scenery || {},
    records: games.records || [],
    rewards: flags.rewards,
    progress: flags.achievements,
    admin_life: flags.life_path,
    admin_guess: flags.price_guess,
    admin_island: flags.island,
    admin_share: flags.game_sharing,
    bonus,
    badges: snapshot.achievements
      .filter((a) => a.id.startsWith('game_'))
      .map((a) => ({ ...a, id: a.id.slice(5) })),
  }
  const effective = { ...s }
  for (const flag of ['life', 'guess', 'island', 'share'])
    effective[flag] = s[flag] && s['admin_' + flag]
  if (!effective.guess) effective.records = []
  const allowed = {
    life: effective.life,
    guess: effective.guess,
    practice: effective.guess,
    pack: effective.guess && s.practice,
    island: effective.island && snapshot.plots,
  }
  const raw = query.get('game')
  const mode = Object.hasOwn(allowed, raw) && allowed[raw] ? raw : 'lobby'
  const go = (view) => {
    // Replace a sub-page when leaving it so Back cannot reopen a completed pack.
    const replace = view === 'lobby' || mode === 'pack'
    navigate(view === 'lobby' ? {} : { game: view }, { replace })
  }
  const save = async (move) => {
    const updated = move.kind === 'pause' ? await mutate('pause') : await mutate('game', { move })
    if (!updated) return false
    if (move.kind !== 'setting') reward(updated.game_bonus || null)
    if (move.kind === 'pause') go('lobby')
    return true
  }
  const start = async (pack, force = false) => {
    if (force || s.practice?.pack !== pack || s.practice.answers.length === 3) {
      if (!(await save({ kind: 'practice', pack }))) return
    }
    go('pack')
  }
  useLayoutEffect(() => {
    open('')
    scrollPage()
  }, [mode])
  const ctx = { s: effective, go, save, open, today, mode, start }
  const notice = error && (
    <div className="g-box" role="alert">
      <strong>{error}</strong>
      <Btn disabled={busy} onClick={reload}>
        Refresh progress
      </Btn>
    </div>
  )
  const toolbar = (
    <div className="g-toolbar">
      <button className="g-text" onClick={() => go(mode === 'pack' ? 'practice' : 'lobby')}>
        <ArrowLeft size={16} />
        {mode === 'pack' ? 'Practice packs' : 'Mini games'}
      </button>
      {mode !== 'island' && <Club {...ctx} />}
    </div>
  )
  if (mode === 'island')
    return (
      <>
        <div className="g4">{toolbar}<FeatureTutorial guide="island"/></div>
        <SavingsIsland snapshot={snapshot} mutate={mutate} busy={busy} error={error} reload={reload} />
      </>
    )
  const storyKey = games.path?.steps.length ?? -1
  const round = mode === 'pack' ? games.practice : games.quiz
  const stageKey =
    mode === 'life'
      ? storyKey
      : mode === 'guess' || mode === 'pack'
        ? [round?.day, round?.pack, round?.answers.length, round?.review].join('-')
        : ''
  return (
    <>
      <div className={'g4 ' + (motion !== 'full' || s.reduce ? 'g-slow' : '')}>
        {mode !== 'lobby' && toolbar}
        <FeatureTutorial guide={({lobby:'games',life:'life',guess:'price',pack:'price',practice:'price'})[mode]}/>
        {notice}
        <div className="g-stage" key={mode + stageKey} aria-busy={busy}>
          <fieldset disabled={busy} className="game-content">
            {mode === 'lobby' && <Lobby {...ctx} />}
            {mode === 'life' && <Story {...ctx} />}
            {mode === 'guess' && <Quiz {...ctx} />}
            {mode === 'practice' && <Practice {...ctx} />}
            {mode === 'pack' && <Quiz {...ctx} />}
          </fieldset>
        </div>
      </div>
      {panel && (
        <Sheet
          key={panel}
          panel={panel}
          {...ctx}
          s={panel === 'Game settings' ? s : effective}
          busy={busy}
          error={error}
        />
      )}
    </>
  )
}
