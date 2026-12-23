"""Personal financial recaps and opt-in seasonal challenge occurrences."""
from calendar import monthrange
from datetime import date, datetime, timedelta, timezone
from decimal import Decimal
from typing import Literal
from uuid import uuid4
import re

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, StrictBool, field_validator
from sqlalchemy import func, update

from .account_security import audit, confirmed
from .auth_dependency import admin_user
from .database import get_db
from .explore import DEFAULT_FLAGS, active, config, fresh, insert, personal_user, profile_progress
from .index import budget_period_start, setting
from .ledger_accounting import personal_wallet_ids
from .models import Budget, Category, ExploreConfig, ExploreEvent, ExploreProfile, Goal, PlannedTransaction, Transaction, Wallet, utc_now
from .timekeeping import KUWAIT, today

router = APIRouter(tags=['Explore'])
ZERO = Decimal(0)
TEMPLATES = {
    'ramadan': {'title': 'Ramadan budget planning', 'task': 'budget', 'detail': 'Review a personal budget for the season.', 'decoration': 'festival'},
    'eid': {'title': 'Eid celebrations', 'task': 'goal', 'detail': 'Review a personal savings goal before celebrating.', 'decoration': 'festival'},
    'new_year': {'title': 'New Year reset', 'task': 'goal', 'detail': 'Check your progress toward a savings goal.', 'decoration': None},
    'school': {'title': 'Back to school', 'task': 'bills', 'detail': 'Review planned payments and upcoming costs.', 'decoration': 'study'},
    'mindful': {'title': 'Mindful spending week', 'task': 'transaction', 'detail': 'Record an existing transaction mindfully. Essential expenses always count.', 'decoration': None},
}
ROUTES = {'budget': '/budgets', 'goal': '/goals', 'bills': '/upcoming', 'transaction': '/transactions'}
REWARD = {'coins': 30, 'xp': 25}


def private_wallet_ids(db, user_id):
    return db.query(Wallet.id).filter(Wallet.space_id.is_(None), Wallet.id.in_(personal_wallet_ids(db, user_id)))


def ledger(db, user_id):
    ids = private_wallet_ids(db, user_id)
    return db.query(Transaction).filter(
        Transaction.user_id == user_id, Transaction.wallet_id.in_(ids),
        Transaction.is_opening_balance.is_(False), Transaction.type.in_(('income', 'expense')),
    )


def period_bounds(period, now):
    if not re.fullmatch(r'[1-9]\d{3}(?:-(?:0[1-9]|1[0-2]))?', period):
        raise HTTPException(422, 'Choose a month or year.')
    year = int(period[:4])
    if year < 1900:
        raise HTTPException(422, 'Choose a valid reporting year.')
    monthly = len(period) == 7
    month = int(period[5:]) if monthly else 1
    start = date(year, month, 1)
    if start > now:
        raise HTTPException(422, 'Choose a current or past period.')
    if monthly:
        end = date(year, month, monthrange(year, month)[1]) + timedelta(days=1)
        previous = (start - timedelta(days=1)).replace(day=1)
    else:
        if year == 1:
            previous = None
        else:
            previous = date(year - 1, 1, 1)
        end = date(year + 1, 1, 1)
    cutoff = min(end, now + timedelta(days=1))
    return start, end, cutoff, previous


def assigned_period(query, start, end, cutoff=None):
    query = query.filter(Transaction.reporting_month >= start.strftime('%Y-%m'),
                         Transaction.reporting_month < end.strftime('%Y-%m'))
    if cutoff:
        query = query.filter(Transaction.date < datetime.combine(cutoff, datetime.min.time()))
    return query


def sums(query):
    values = dict(query.with_entities(Transaction.type, func.sum(Transaction.amount)).group_by(Transaction.type).all())
    income, expense = values.get('income', ZERO), values.get('expense', ZERO)
    return {'income': str(income), 'spending': str(expense), 'net': str(income - expense)}


def budget_milestones(db, user_id, start, cutoff):
    budgets = db.query(Budget).filter_by(user_id=user_id, space_id=None).filter(
        Budget.limit_amount > 0, Budget.start_date < cutoff
    ).all()
    recorded = ledger(db, user_id).filter(Transaction.type == 'expense')
    tracked, within = set(), 0
    periods = 0
    for budget in budgets:
        # A recurring budget is counted once for each period ending in the recap,
        # plus its current partial period; use the same start rule as the ledger.
        days = []
        cursor = start
        while cursor < cutoff:
            if budget.period == 'monthly':
                end = date(cursor.year, cursor.month, monthrange(cursor.year, cursor.month)[1])
            elif budget.period == 'yearly':
                end = date(cursor.year, 12, 31)
            else:
                week_start = setting(db, user_id, 'week_starts_on', 'sunday')
                weekday = (cursor.weekday() + (week_start != 'monday')) % 7
                end = cursor + timedelta(days=6-weekday)
            as_of = min(end, cutoff - timedelta(days=1))
            days.append(as_of)
            cursor = as_of + timedelta(days=1)
        for as_of in days:
            if budget.start_date > as_of or (budget.reporting_month and budget.reporting_month != as_of.strftime('%Y-%m')):
                continue
            begin = budget_period_start(db, budget, as_of)
            query = recorded
            if budget.category_id:
                query = query.filter(Transaction.category_id == budget.category_id)
            if budget.period == 'monthly':
                query = query.filter(Transaction.reporting_month == as_of.strftime('%Y-%m'))
                if as_of.day < monthrange(as_of.year, as_of.month)[1]:
                    query = query.filter(Transaction.date < datetime.combine(as_of + timedelta(days=1), datetime.min.time()))
            elif budget.period == 'yearly':
                query = query.filter(Transaction.reporting_month >= begin.strftime('%Y-%m'), Transaction.reporting_month <= as_of.strftime('%Y-%m'))
                query = query.filter(Transaction.date < datetime.combine(as_of + timedelta(days=1), datetime.min.time()))
            else:
                query = query.filter(Transaction.date >= datetime.combine(begin, datetime.min.time()), Transaction.date < datetime.combine(as_of + timedelta(days=1), datetime.min.time()))
            spent = query.with_entities(func.coalesce(func.sum(Transaction.amount), 0)).scalar()
            tracked.add(budget.id)
            periods += 1
            within += spent <= budget.limit_amount
    return {'tracked': len(tracked), 'periods': periods, 'within_limit': within}


def goal_milestones(db, user_id, start, cutoff):
    contributed, balance = ZERO, ZERO
    count, complete, recorded_completion = 0, 0, 0
    for goal in db.query(Goal).filter_by(user_id=user_id, space_id=None).yield_per(50):
        current = goal.current_amount or ZERO
        balance += current
        count += 1
        complete += goal.target_amount > 0 and current >= goal.target_amount
        history = []
        for entry in goal.contribution_history or []:
            try:
                stamp = datetime.fromisoformat(entry['recorded_at'].replace('Z', '+00:00'))
                if stamp.tzinfo is None:
                    stamp = stamp.replace(tzinfo=timezone.utc)
                amount = Decimal(entry['amount'])
                if amount.is_finite() and amount > 0:
                    day = stamp.astimezone(KUWAIT).date()
                    history.append((day, amount))
                    if start <= day < cutoff:
                        contributed += amount
            except (KeyError, ValueError, TypeError, ArithmeticError, AttributeError):
                continue
        # Legacy goals and direct edits may lack a contribution trail. Only
        # report a recorded crossing of today's target when the trail accounts
        # for the entire balance; the original historical target is unknown.
        if goal.target_amount > 0 and len(history) == len(goal.contribution_history or []) and sum(amount for _, amount in history) == current:
            running = ZERO
            for day, amount in sorted(history):
                running += amount
                if running >= goal.target_amount:
                    recorded_completion += start <= day < cutoff
                    break
    return {'contributed': str(contributed), 'current_balance': str(balance), 'current_goals': count, 'current_completed': complete, 'recorded_target_crossings': recorded_completion}


@router.get('/api/explore/wrapped')
def wrapped(period: str, user=Depends(personal_user), db=Depends(get_db)):
    _, flags = config(db)
    if not active(flags, 'wrapped'):
        raise HTTPException(403, 'Money Wrapped is unavailable.')
    start, end, cutoff, previous = period_bounds(period, today())
    current = assigned_period(ledger(db, user.id), start, end, cutoff if cutoff < end else None)
    totals = sums(current)
    categories = current.filter(Transaction.type == 'expense').outerjoin(Category, Category.id == Transaction.category_id).with_entities(
        Category.name, func.sum(Transaction.amount)
    ).group_by(Category.name).all()
    categories = sorted(categories, key=lambda row: (-row[1], (row[0] or 'Uncategorized').casefold()))
    comparison = None
    if previous:
        compare_cutoff = min(start, previous + (cutoff - start)) if cutoff < end else start
        compare = assigned_period(ledger(db, user.id), previous, start, compare_cutoff if cutoff < end else None)
        comparison = {'start': previous.isoformat(), 'through': (compare_cutoff - timedelta(days=1)).isoformat(), **sums(compare)}
        if cutoff < end and compare_cutoff - previous < cutoff - start:
            current_comparison_cutoff = start + (compare_cutoff - previous)
            comparison['current_through'] = (current_comparison_cutoff - timedelta(days=1)).isoformat()
            comparison['current'] = sums(assigned_period(ledger(db, user.id), start, end, current_comparison_cutoff))
    activity = current.with_entities(Transaction.id).count()
    # Distinct ledger dates rather than invented streaks.
    days = current.with_entities(func.date(Transaction.date)).distinct().count()
    return {
        'period': period, 'currency': setting(db, user.id, 'currency', 'KWD'),
        'start': start.isoformat(), 'through': (cutoff - timedelta(days=1)).isoformat(), 'partial': cutoff < end,
        **totals, 'comparison': comparison, 'categories': [{'name': name or 'Uncategorized', 'amount': str(value)} for name,value in categories[:8]],
        'records': activity, 'activity_days': days,
        'budgets': budget_milestones(db, user.id, start, cutoff),
        'goals': goal_milestones(db, user.id, start, cutoff)
    }


def event_state(row, now):
    if row.archived:
        return 'archived'
    if not row.enabled:
        return 'draft' if now < row.starts_at else 'disabled'
    if now < row.starts_at:
        return 'scheduled'
    return 'active' if now < row.ends_at else 'ended'


def event_payload(row, now):
    template = TEMPLATES[row.template]
    return {
        'id': row.id, 'template': row.template, 'revision': row.revision,
        'starts_at': row.starts_at.isoformat() + 'Z', 'ends_at': row.ends_at.isoformat() + 'Z',
        'enabled': row.enabled, 'archived': row.archived, 'status': event_state(row, now),
        **template, 'route': ROUTES[template['task']], 'reward': REWARD,
    }


def event_eligible(db, user_id, row, joined_at):
    task = TEMPLATES[row.template]['task']
    if task == 'budget':
        return db.query(Budget.id).filter_by(user_id=user_id, space_id=None).first() is not None
    if task == 'goal':
        return db.query(Goal.id).filter_by(user_id=user_id, space_id=None).first() is not None
    if task == 'bills':
        return db.query(PlannedTransaction.id).filter(
            PlannedTransaction.owner_id == user_id, PlannedTransaction.wallet_id.in_(private_wallet_ids(db,user_id)),
            PlannedTransaction.status.in_(('planned','scheduled','posted'))
        ).first() is not None
    start = max(row.starts_at, datetime.fromisoformat(joined_at))
    return ledger(db,user_id).filter(Transaction.created_at >= start, Transaction.created_at < row.ends_at).first() is not None


def event_directory(db, user, flags):
    row = db.get(ExploreProfile, user.id)
    progress = profile_progress(row)['event_progress']
    now = utc_now()
    events = []
    if active(flags, 'events'):
        for event in db.query(ExploreEvent).filter_by(archived=False).order_by(ExploreEvent.starts_at, ExploreEvent.id):
            item = event_payload(event, now)
            enrollment = progress.get(event.id, {})
            joined = bool(enrollment.get('joined'))
            claimed = bool(enrollment.get('claimed'))
            if item['status'] == 'draft' and not enrollment:
                continue
            item.update(joined=joined, claimed=claimed, eligible=joined and not claimed and item['status']=='active'
                        and active(flags,'rewards') and event_eligible(db,user.id,event,enrollment['joined_at']))
            events.append(item)
    return {'available': active(flags,'events'), 'rewards': active(flags,'rewards'), 'revision': row.revision if row else 0, 'events': events}


class EventAction(BaseModel):
    model_config = ConfigDict(extra='forbid')
    revision: int = Field(ge=0, strict=True)
    action: Literal['join','withdraw','claim']


@router.get('/api/explore/events')
def get_events(user=Depends(personal_user), db=Depends(get_db)):
    _, flags = config(db)
    return event_directory(db,user,flags)


@router.post('/api/explore/events/{event_id}/action')
def event_action(event_id: str, payload: EventAction, user=Depends(personal_user), db=Depends(get_db)):
    _, flags = config(db, lock=True)
    if not active(flags, 'events'):
        raise HTTPException(403, 'Seasonal Events are unavailable.')
    event = db.query(ExploreEvent).filter_by(id=event_id).with_for_update(read=True).first()
    if not event:
        raise HTTPException(404, 'Event not found.')
    now = utc_now()
    if payload.action != 'withdraw' and event_state(event, now) != 'active':
        raise HTTPException(403, 'This event is not active.')
    if payload.action == 'claim' and not active(flags, 'rewards'):
        raise HTTPException(403, 'Virtual rewards are unavailable.')
    insert(db, ExploreProfile, {'user_id':user.id, 'revision':0, 'progress':fresh(), 'updated_at':now})
    row = db.get(ExploreProfile,user.id)
    if row.revision != payload.revision:
        raise HTTPException(409, 'Your progress changed. Refresh and try again.')
    progress = profile_progress(row)
    enrollment = progress['event_progress'].setdefault(event_id,{})
    if payload.action == 'join':
        enrollment.setdefault('joined_at', now.isoformat())
        enrollment['joined'] = True
    elif payload.action == 'withdraw':
        enrollment['joined'] = False
    else:
        if enrollment.get('claimed'):
            raise HTTPException(409, 'This reward has already been claimed.')
        if not enrollment.get('joined') or not event_eligible(db,user.id,event,enrollment['joined_at']):
            raise HTTPException(422, 'Complete this event activity before claiming.')
        enrollment['claimed'] = True
        progress['coins'] += REWARD['coins']
        progress['xp'] += REWARD['xp']
        decoration = TEMPLATES[event.template]['decoration']
        if decoration:
            progress['inventory'][decoration] = progress['inventory'].get(decoration,0) + 1
    changed = db.execute(update(ExploreProfile).where(ExploreProfile.user_id==user.id, ExploreProfile.revision==payload.revision)
                         .values(progress=progress, revision=payload.revision+1, updated_at=now))
    if changed.rowcount != 1:
        raise HTTPException(409, 'Your progress changed. Refresh and try again.')
    db.commit()
    return event_directory(db,user,flags)


class EventSchedule(BaseModel):
    model_config = ConfigDict(extra='forbid')
    starts_at: datetime
    ends_at: datetime
    enabled: StrictBool
    archived: StrictBool = False
    revision: int = Field(ge=0, strict=True, default=0)
    template: Literal['ramadan','eid','new_year','school','mindful']

    @field_validator('starts_at','ends_at')
    @classmethod
    def normalize(cls, value):
        if value.tzinfo is None:
            raise ValueError('Choose a date and time with a timezone.')
        return value.astimezone(timezone.utc).replace(tzinfo=None)


@router.get('/api/admin/explore/events')
def admin_events(user=Depends(admin_user), db=Depends(get_db)):
    now = utc_now()
    return {'templates': TEMPLATES, 'events':[event_payload(event,now) for event in db.query(ExploreEvent).order_by(ExploreEvent.starts_at.desc())]}


@router.post('/api/admin/explore/events', status_code=201)
@router.put('/api/admin/explore/events/{event_id}')
def save_event(payload: EventSchedule, request: Request, event_id: str | None = None, user=Depends(admin_user), db=Depends(get_db)):
    confirmed(request,db,user)
    if payload.ends_at <= payload.starts_at:
        raise HTTPException(422, 'Choose an end after the start.')
    # Serialize schedule changes, including creation of overlapping occurrences.
    insert(db, ExploreConfig, {'id':1, 'revision':0, 'flags':DEFAULT_FLAGS, 'updated_at':utc_now()})
    db.query(ExploreConfig).filter_by(id=1).with_for_update().one()
    if payload.enabled and not payload.archived:
        overlapping = db.query(ExploreEvent).filter(
            ExploreEvent.template == payload.template, ExploreEvent.enabled.is_(True), ExploreEvent.archived.is_(False),
            ExploreEvent.starts_at < payload.ends_at, ExploreEvent.ends_at > payload.starts_at
        )
        if event_id:
            overlapping = overlapping.filter(ExploreEvent.id != event_id)
        if overlapping.first():
            raise HTTPException(409, 'This challenge already has an overlapping schedule.')
    values = payload.model_dump(exclude={'revision'})
    if event_id:
        row = db.query(ExploreEvent).filter_by(id=event_id).first()
        if not row:
            raise HTTPException(404, 'Event not found.')
        if row.template != payload.template:
            raise HTTPException(422, 'Keep the original challenge for this event.')
        changed = db.execute(update(ExploreEvent).where(ExploreEvent.id==event_id,ExploreEvent.revision==payload.revision)
                             .values(**values,revision=payload.revision+1))
        if changed.rowcount != 1:
            raise HTTPException(409, 'The event changed. Refresh before saving.')
    else:
        if payload.revision != 0:
            raise HTTPException(422, 'Start a new event with revision zero.')
        event_id = str(uuid4())
        db.add(ExploreEvent(id=event_id,revision=0,**values))
    audit(db,user.id,user.id,'Seasonal schedule '+event_id,'explore-config')
    db.commit()
    return event_payload(db.get(ExploreEvent,event_id),utc_now())
