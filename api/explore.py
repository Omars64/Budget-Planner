"""Private and opt-in mini-game progress. All rewards/placement are server-authoritative."""
from copy import deepcopy
from datetime import datetime, timedelta, timezone
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field, StrictBool
from sqlalchemy import update
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.dialects.sqlite import insert as sqlite_insert
from .account_security import audit, confirmed
from .auth_dependency import current_user, admin_user
from .database import get_db
from .models import Budget, ExploreConfig, ExploreEvent, ExploreProfile, Goal, Transaction, Wallet, utc_now
from .ledger_accounting import personal_wallet_ids
from .timekeeping import KUWAIT
from .mini_games import Move, game_view, milestones, play_game
from .island import OUTFITS, PLOTS, fits, layout, pet_action, upgrade

router = APIRouter(tags=['Explore'])
DEFAULT_FLAGS = {'life_path': True, 'price_guess': True, 'game_sharing': True, 'mini_games': False, 'island': True, 'rewards': True, 'achievements': True,
                 'wrapped': False, 'events': False, 'money_pet': True, 'scenery': True}
CATALOG = {
    'palm': {'name': 'Coconut palm', 'cost': 25, 'level': 1},
    'bench': {'name': 'Seaside bench', 'cost': 35, 'level': 1},
    'flowers': {'name': 'Hibiscus garden', 'cost': 30, 'level': 1},
    'lantern': {'name': 'Sunset lantern', 'cost': 40, 'level': 1},
    'cottage': {'name': 'Coastal cottage', 'cost': 65, 'level': 2},
    'fountain': {'name': 'Courtyard fountain', 'cost': 55, 'level': 2},
    'gazebo': {'name': 'Seabreeze pavilion', 'cost': 80, 'level': 3},
    'lighthouse': {'name': 'Island lighthouse', 'cost': 100, 'level': 3},
}
ORIGINAL_CATALOG = frozenset(CATALOG)
CATALOG.update({
    'pine': {'name': 'Island pines', 'cost': 35, 'level': 1},
    'pond': {'name': 'Lily pond', 'cost': 55, 'level': 1},
    'picnic': {'name': 'Picnic basket', 'cost': 45, 'level': 1},
    'swing': {'name': 'Palm swing', 'cost': 80, 'level': 2},
    'windmill': {'name': 'Windmill', 'cost': 150, 'level': 5},
    'festival': {'name': 'Festival lights', 'cost': 0, 'level': 1, 'event_only': True},
    'study': {'name': 'Reading nook', 'cost': 0, 'level': 1, 'event_only': True},
})
TASKS = {
    'transaction': {'name': 'Record a transaction', 'coins': 10, 'xp': 10, 'route': '/transactions'},
    'budget': {'name': 'Review a personal budget', 'coins': 15, 'xp': 15, 'route': '/budgets'},
    'goal': {'name': 'Record a savings goal contribution', 'coins': 20, 'xp': 20, 'route': '/goals'},
}


def day_key():
    return datetime.now(KUWAIT).date().isoformat()


def fresh():
    return {'opted_in': False, 'coins': 100, 'xp': 0, 'claims': {}, 'earned': 0,
            'placements': {'0': 'palm', '6': 'flowers'}, 'inventory': {'palm': 1, 'flowers': 1},
            'joined_once': False, 'event_progress': {}}


def profile_progress(row):
    if not row:
        return upgrade(fresh())
    progress = deepcopy(row.progress)
    progress.setdefault('joined_once', True)
    progress.setdefault('event_progress', {})
    return upgrade(progress)


def personal_user(request: Request, user=Depends(current_user)):
    if request.query_params.get('space_id', 'personal') != 'personal':
        raise HTTPException(403, 'Open Explore from Personal.')
    return user


def insert(db, model, values):
    statement = sqlite_insert if db.bind.dialect.name == 'sqlite' else pg_insert
    db.execute(statement(model).values(**values).on_conflict_do_nothing())


def config(db, lock=False):
    query = db.query(ExploreConfig).filter_by(id=1)
    if lock:
        query = query.with_for_update(read=True)
    row = query.first()
    return (row.revision, {key: row.flags.get(key, default) for key, default in DEFAULT_FLAGS.items()}) if row else (0, dict(DEFAULT_FLAGS))


def active(flags, key):
    return flags['mini_games'] and flags[key]


def level(progress):
    return 1 + progress['xp'] // 100


def achievements(progress):
    return [
        {'id': 'welcome', 'name': 'Island resident', 'detail': 'Start your island journey', 'earned': progress.get('joined_once', progress['opted_in'])},
        {'id': 'first_habit', 'name': 'First steps', 'detail': 'Claim your first daily habit', 'earned': progress['earned'] >= 1},
        {'id': 'builder', 'name': 'Coastal builder', 'detail': 'Own at least five decorations', 'earned': sum(progress['inventory'].values()) >= 5},
        {'id': 'steady', 'name': 'Steady progress', 'detail': 'Reach 100 XP', 'earned': progress['xp'] >= 100},
        {'id': 'collector', 'name': 'Island collector', 'detail': 'Own all eight original decoration types', 'earned': all(progress['inventory'].get(item, 0) > 0 for item in ORIGINAL_CATALOG)},
        {'id': 'home', 'name': 'A place to call home', 'detail': 'Place a coastal cottage', 'earned': 'cottage' in progress['placements'].values()},
        {'id': 'garden', 'name': 'Green thumb', 'detail': 'Plant two flower beds', 'earned': list(progress['placements'].values()).count('flowers') >= 2},
        {'id': 'expand', 'name': 'Make room', 'detail': 'Decorate 12 plots', 'earned': len(progress['placements']) >= 12},
        {'id': 'shores', 'name': 'New shores', 'detail': 'Reach level 5', 'earned': level(progress) >= 5},
        {'id': 'break', 'name': 'Break time', 'detail': 'Play catch with your pet', 'earned': progress['pet']['played']},
        {'id': 'outfit', 'name': 'Wardrobe refresh', 'detail': 'Try a new outfit', 'earned': progress['pet']['dressed']},
    ]


def eligible(db, user_id, task, day):
    start = datetime.fromisoformat(day)
    if task == 'transaction':
        # Recorded ledger activity only, never amount or category. No reward for spending more.
        utc_start = start - timedelta(hours=3)
        return db.query(Transaction.id).join(Wallet, Transaction.wallet_id == Wallet.id).filter(
            Transaction.user_id == user_id, Wallet.id.in_(personal_wallet_ids(db, user_id)), Wallet.space_id.is_(None),
            Transaction.created_at >= utc_start, Transaction.created_at < utc_start + timedelta(days=1),
            Transaction.is_opening_balance.is_(False),
        ).first() is not None
    if task == 'budget':
        # The user acknowledges a review; verify they have a personal budget.
        return db.query(Budget.id).filter_by(user_id=user_id, space_id=None).first() is not None
    for (history,) in db.query(Goal.contribution_history).filter_by(user_id=user_id, space_id=None).filter(Goal.current_amount > 0).yield_per(50):
        for entry in history or []:
            try:
                stamp = datetime.fromisoformat(entry['recorded_at'].replace('Z', '+00:00'))
                if stamp.tzinfo is None:
                    stamp = stamp.replace(tzinfo=timezone.utc)
                if stamp.astimezone(KUWAIT).date().isoformat() == day:
                    return True
            except (KeyError, ValueError, TypeError, AttributeError):
                continue
    return False


def snapshot(db, user, flags=None, row=None):
    if flags is None:
        _, flags = config(db)
    if row is None:
        row = db.get(ExploreProfile, user.id)
    progress = profile_progress(row)
    opted = progress['opted_in']
    # Do not expose progress on a disabled route; opting out never deletes it.
    result = {'flags': flags, 'opted_in': opted, 'revision': row.revision if row else 0,
              'day': day_key(), 'catalog': {key: item for key, item in CATALOG.items() if not item.get('event_only') or progress['inventory'].get(key)} if active(flags, 'island') else {},
              'progress': None, 'tasks': [], 'achievements': []}
    if active(flags, 'island'):
        result['plots'] = layout(progress['placements'] if opted else {})
    if opted and flags['mini_games']:
        result['progress'] = {k: progress[k] for k in ('coins', 'xp', 'placements', 'inventory')}
        result['progress']['level'] = level(progress)
        if active(flags, 'island'):
            result['progress']['scenery'] = progress['scenery']
            if active(flags, 'money_pet'):
                result['progress']['pet'] = progress['pet']
                result['outfits'] = OUTFITS
        if active(flags, 'rewards'):
            result['tasks'] = [{**item, 'id': key, 'claimed': progress['claims'].get(key) == result['day'],
                                'eligible': progress['claims'].get(key) != result['day'] and eligible(db, user.id, key, result['day'])}
                               for key, item in TASKS.items()]
        if active(flags, 'achievements'):
            result['achievements'] = [dict(a, earned=a['earned'] or a['id'] in progress.get('island_badges', []))
                                      for a in achievements(progress) if flags['money_pet'] or a['id'] not in ('break','outfit')]
        if flags['life_path'] or flags['price_guess'] or progress.get('games', {}).get('prefs'):
            result['games'] = game_view(progress, flags, result['day'])
            if flags['achievements']:
                result['achievements'].extend(milestones(progress, flags))
    return result


class Flags(BaseModel):
    life_path: StrictBool = True
    price_guess: StrictBool = True
    game_sharing: StrictBool = True
    model_config = ConfigDict(extra='forbid')
    mini_games: StrictBool
    island: StrictBool
    rewards: StrictBool
    achievements: StrictBool
    wrapped: StrictBool = False
    events: StrictBool = False
    money_pet: StrictBool = True
    scenery: StrictBool = True


class ConfigUpdate(BaseModel):
    model_config = ConfigDict(extra='forbid')
    revision: int = Field(ge=0, strict=True)
    flags: Flags


class Action(BaseModel):
    model_config = ConfigDict(extra='forbid')
    revision: int = Field(ge=0, strict=True)
    move: Move | None = None
    action: Literal['game', 'join', 'pause', 'claim', 'buy', 'place', 'buy_place', 'remove',
                    'pet_profile', 'hide_pet', 'nap', 'wake', 'play', 'wear', 'scenery']
    name: str | None = Field(None, max_length=16, strict=True)
    avatar: Literal['Ginger', 'Cocoa', 'Frost'] | None = None
    period: Literal['Day', 'Sunset', 'Night'] | None = None
    auto: StrictBool | None = None
    season: Literal['Summer', 'Spring', 'Autumn', 'Winter'] | None = None
    reduce: StrictBool | None = None
    slot: int | None = Field(None, ge=0, le=len(PLOTS)-1, strict=True)
    item: str | None = Field(None, max_length=40)
    task: Literal['transaction', 'budget', 'goal'] | None = None


@router.get('/api/explore/availability')
def availability(details: bool = False, user=Depends(personal_user), db=Depends(get_db)):
    _, flags = config(db)
    result = {'available': flags['mini_games'] and any(flags[key] for key in ('island', 'rewards', 'achievements', 'life_path', 'price_guess'))}
    if details:
        result.update(wrapped=active(flags, 'wrapped'), events=active(flags, 'events'))
        progress = profile_progress(db.get(ExploreProfile, user.id))
        if result['available'] and progress['opted_in']:
            result['level'] = level(progress)
        if result['events']:
            now = utc_now()
            events = db.query(ExploreEvent).filter_by(enabled=True, archived=False).filter(ExploreEvent.ends_at > now)
            result['active_events'] = events.filter(ExploreEvent.starts_at <= now).count()
            result['upcoming_events'] = events.filter(ExploreEvent.starts_at > now).count()
    return result


@router.get('/api/explore')
def explore(user=Depends(personal_user), db=Depends(get_db)):
    return snapshot(db, user)


@router.get('/api/admin/explore')
def get_flags(user=Depends(admin_user), db=Depends(get_db)):
    revision, flags = config(db)
    return {'revision': revision, 'flags': flags}


@router.put('/api/admin/explore')
def put_flags(payload: ConfigUpdate, request: Request, user=Depends(admin_user), db=Depends(get_db)):
    confirmed(request, db, user)
    insert(db, ExploreConfig, {'id': 1, 'revision': 0, 'flags': DEFAULT_FLAGS, 'updated_at': utc_now()})
    revision, before = config(db)
    if payload.revision != revision:
        raise HTTPException(409, 'Feature settings changed. Refresh before saving.')
    after = {**before, **payload.flags.model_dump(exclude_unset=True)}
    changes = [f'{key}={after[key]}' for key in after if before[key] != after[key]]
    if changes:
        changed = db.execute(update(ExploreConfig).where(ExploreConfig.id == 1, ExploreConfig.revision == revision)
                             .values(flags=after, revision=revision + 1, updated_at=utc_now()))
        if changed.rowcount != 1:
            raise HTTPException(409, 'Feature settings changed. Refresh before saving.')
        audit(db, user.id, user.id, 'Explore: ' + ', '.join(changes), 'explore-config')
    db.commit()
    return {'revision': revision + bool(changes), 'flags': after}


@router.post('/api/explore/action')
def act(payload: Action, user=Depends(personal_user), db=Depends(get_db)):
    # A shared DB policy lock prevents admin changes racing an already-started mutation
    # on Postgres. The optimistic profile revision prevents simultaneous double spending.
    _, flags = config(db, lock=True)
    if payload.action != 'pause' and not flags['mini_games']:
        raise HTTPException(403, 'Mini games are unavailable.')
    if payload.action == 'pause' and db.get(ExploreProfile, user.id) is None:
        return snapshot(db, user, flags)
    insert(db, ExploreProfile, {'user_id': user.id, 'revision': 0, 'progress': fresh(), 'updated_at': utc_now()})
    row = db.get(ExploreProfile, user.id)
    if row.revision != payload.revision:
        raise HTTPException(409, 'Your game progress changed on another device. Refresh and try again.')
    p = profile_progress(row)
    action = payload.action
    bonus = None
    if action == 'join':
        p['opted_in'] = True
        p['joined_once'] = True
    elif action == 'pause':
        p['opted_in'] = False
        for enrollment in p['event_progress'].values():
            enrollment['joined'] = False
    elif not p['opted_in']:
        raise HTTPException(403, 'Join Mini games first.')
    elif action == 'game':
        bonus = play_game(p, flags, payload.move, day_key())
    elif action == 'claim':
        if not active(flags, 'rewards'):
            raise HTTPException(403, 'Virtual rewards are unavailable.')
        task = payload.task
        day = day_key()
        if not task or not eligible(db, user.id, task, day):
            raise HTTPException(422, 'Complete this activity before claiming.')
        if p['claims'].get(task) == day:
            raise HTTPException(409, 'Already claimed for today.')
        p['claims'][task] = day
        p['coins'] += TASKS[task]['coins']
        p['xp'] += TASKS[task]['xp']
        p['earned'] += 1
    else:
        if not active(flags, 'island'):
            raise HTTPException(403, 'Savings Island is unavailable.')
        if action == 'scenery':
            changes = payload.model_dump(include={'period', 'season', 'auto', 'reduce'}, exclude_none=True)
            if not changes or (not flags['scenery'] and set(changes) != {'reduce'}):
                raise HTTPException(422, 'Choose an available island setting.')
            p['scenery'].update(changes)
        elif action in ('pet_profile', 'hide_pet', 'nap', 'wake', 'play', 'wear'):
            if not active(flags, 'money_pet'):
                raise HTTPException(403, 'Money Pet is unavailable.')
            pet_action(p, payload, active(flags, 'rewards'))
        else:
            decorate(p, payload, flags)
    if flags['achievements'] and p['opted_in']:
        p['island_badges'] = sorted(set(p.get('island_badges', [])) | {a['id'] for a in achievements(p) if a['earned']})
    changed = db.execute(update(ExploreProfile).where(ExploreProfile.user_id == user.id, ExploreProfile.revision == row.revision)
                         .values(progress=p, revision=row.revision + 1, updated_at=utc_now()))
    if changed.rowcount != 1:
        raise HTTPException(409, 'Your game progress changed on another device. Refresh and try again.')
    db.commit()
    result = snapshot(db, user, flags)
    if bonus:
        result['game_bonus'] = bonus
    return result


def decorate(p, payload, flags):
    action = payload.action
    slot = str(payload.slot)
    item = payload.item
    if action in ('place', 'buy_place', 'remove') and payload.slot is None:
        raise HTTPException(422, 'Choose an island plot.')
    if action == 'remove':
        p['placements'].pop(slot, None)
    else:
        if item not in CATALOG:
            raise HTTPException(422, 'Choose a decoration.')
        if action in ('place', 'buy_place'):
            if not fits(p['placements'], payload.slot, item):
                raise HTTPException(422, 'This decoration needs a compatible plot with enough clearance.')
            if p['placements'].get(slot) == item:
                raise HTTPException(422, 'This decoration is already here.')
        if action in ('buy', 'buy_place'):
            if not active(flags, 'rewards'):
                raise HTTPException(403, 'Virtual rewards are unavailable.')
            entry = CATALOG[item]
            if entry.get('event_only') or level(p) < entry['level'] or p['coins'] < entry['cost'] or sum(p['inventory'].values()) >= 100:
                raise HTTPException(422, 'This item is locked, inventory is full, or you need more virtual coins.')
            p['coins'] -= entry['cost']
            p['inventory'][item] = p['inventory'].get(item, 0) + 1
        if action in ('place', 'buy_place'):
            used = sum(value == item for key, value in p['placements'].items() if key != slot)
            if p['inventory'].get(item, 0) <= used:
                raise HTTPException(422, 'No unused copy of this item.')
            p['placements'][slot] = item
