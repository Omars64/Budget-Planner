"""Fictional Explore games. Only the personal Explore profile is changed."""
from datetime import date
from typing import Literal

from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field

PACKS = 4
MONTHS = ((-190, -300), (-240, -60), (-180, 110, 0), (-125, -70), (-190, -35, 0), (130, 0, -50))
REWARDS = {'path': (40, 50), 'quiz': (15, 20)}
BADGES = {
    'path': ('Coastal explorer', 'Finish a six-month story.'),
    'quiz': ('Market regular', 'Finish a daily Price Guess.'),
    'both': ('Island insider', 'Finish both games.'),
    'replay': ('Second opinion', 'Compare two Life Path endings.'),
    'study': ('Curious mind', 'Complete a practice pack.'),
}
PREFERENCES = {'life': True, 'guess': True, 'island': True, 'share': True}
GAME_FLAGS = {'life': 'life_path', 'guess': 'price_guess', 'share': 'game_sharing', 'island': 'island'}


class Move(BaseModel):
    model_config = ConfigDict(strict=True, extra='forbid')
    kind: Literal['start', 'decide', 'undo', 'restart', 'retry', 'practice', 'answer', 'advance', 'setting']
    job: int | None = Field(None, ge=0, le=2)
    goal: int | None = Field(None, ge=0, le=2)
    pick: int | None = Field(None, ge=0, le=2)
    transfer: int | None = Field(None, ge=-10000, le=10000)
    pack: int | None = Field(None, ge=0, lt=PACKS)
    training: bool = False
    day: str | None = Field(None, max_length=10)
    field: Literal['life', 'guess', 'island', 'share', 'reduce'] | None = None
    value: bool | None = None


def daily_pack(day):
    return (date.fromisoformat(day) - date(1970, 1, 1)).days % PACKS


def new_quiz(day, pack):
    return {'day': day, 'pack': pack, 'answers': [], 'review': False}


def game_view(p, flags, today):
    games = p.get('games', {})
    prefs = {**PREFERENCES, **games.get('prefs', {})}
    result = {'prefs': prefs, 'earned': games.get('earned', {}) if flags['achievements'] else {},
              'reduce': p['scenery']['reduce']}
    if flags['life_path'] and prefs['life']:
        result.update(path=games.get('path'), previous=games.get('previous'))
    if flags['price_guess'] and prefs['guess']:
        quiz = games.get('quiz')
        if not quiz or quiz['day'] != today:
            quiz = new_quiz(today, daily_pack(today))
        result.update(quiz=quiz, practice=games.get('practice'), records=games.get('records', []))
    return result


def milestones(p, flags):
    earned = p.get('games', {}).get('earned', {})
    for key, (name, detail) in BADGES.items():
        if key in ('path', 'replay', 'both') and not flags['life_path']:
            continue
        if key in ('quiz', 'study', 'both') and not flags['price_guess']:
            continue
        yield {'id': 'game_' + key, 'name': name, 'detail': detail, 'earned': bool(earned.get(key))}


def check(condition, message='Choose a valid game option.'):
    if not condition:
        raise HTTPException(422, message)


def reward(profile, key, eligible, flags):
    if not eligible or not flags['rewards']:
        return None
    coins, xp = REWARDS[key]
    profile['coins'] += coins
    profile['xp'] += xp
    return {'coins': coins, 'xp': xp}


def life_path(p, games, move, flags):
    path = games.get('path')
    if move.kind == 'start':
        check(path is None and move.job is not None and move.goal is not None)
        games['path'] = {'job': move.job, 'goal': move.goal, 'steps': []}
        return
    check(path is not None)
    steps = path['steps']
    if move.kind == 'retry':
        check(len(steps) == 6)
        games['previous'] = games.pop('path')
        return
    check(len(steps) < len(MONTHS))
    if move.kind == 'restart':
        games.pop('path')
        return
    if move.kind == 'undo':
        check(steps)
        steps.pop()
        return
    check(move.pick is not None and move.pick < len(MONTHS[len(steps)]) and move.transfer is not None)
    # Derive cash from choices. A client cannot supply an income, ending or award.
    steps.append({'pick': move.pick, 'transfer': move.transfer})
    cash, fund = 250, 0
    for i, step in enumerate(steps):
        salary = (620, 360 if i == 1 else 720, 760 if i >= 3 else 520)[path['job']]
        if i >= 3 and steps[2]['pick'] == 0:
            salary += 100
        rent = -MONTHS[0][steps[0]['pick']] if i else 0
        laptop = 60 if 2 <= i <= 4 and steps[1]['pick'] == 1 else 0
        phone = 45 if i >= 4 and steps[3]['pick'] == 1 else 0
        cash += salary - 180 - rent - laptop - phone + MONTHS[i][step['pick']] - step['transfer']
        fund += step['transfer']
        check(min(cash, fund) >= 0, 'Choose an amount within the fictional cash and savings balances.')
    if len(steps) == 6:
        earned = games['earned']
        bonus = reward(p, 'path', not earned.get('path'), flags)
        earned['path'] = True
        if games.get('previous'):
            earned['replay'] = True
        if bonus:
            return {**bonus, 'id': 'path'}


def price_guess(p, games, move, flags, today):
    if move.kind == 'practice':
        check(move.pack is not None)
        games['practice'] = new_quiz(today, move.pack)
        return
    key = 'practice' if move.training else 'quiz'
    quiz = games.get(key)
    if not move.training:
        if move.day != today:
            raise HTTPException(409, 'A new daily challenge is ready. Try today’s pack.')
        if not quiz or quiz['day'] != today:
            quiz = games[key] = new_quiz(today, daily_pack(today))
    check(quiz and quiz['day'] == move.day and move.pack == quiz['pack'])
    if move.kind == 'advance':
        check(quiz['review'])
        quiz['review'] = False
        return
    check(move.pick is not None and not quiz['review'] and len(quiz['answers']) < 3)
    quiz['answers'].append(move.pick)
    quiz['review'] = True
    if len(quiz['answers']) == 3:
        earned = games['earned']
        if move.training:
            earned['study'] = earned['pack' + str(quiz['pack'])] = True
            return
        records = games.get('records', [])
        games['records'] = [{**quiz, 'review': False}, *[r for r in records if r['day'] != today]][:14]
        earned['quiz'] = True
        last = games.get('last_completed', '')
        games['last_completed'] = max(last, today)
        bonus = reward(p, 'quiz', last < today, flags)
        if bonus:
            return {**bonus, 'id': 'quiz-' + today}


def play_game(p, flags, move, today):
    check(move)
    games = p.setdefault('games', {})
    prefs = games.setdefault('prefs', {})
    badges = games.setdefault('earned', {})
    if move.kind == 'setting':
        check(move.field is not None and move.value is not None)
        if move.field == 'reduce':
            p['scenery']['reduce'] = move.value
        else:
            prefs[move.field] = move.value
        return
    story = move.kind in ('start', 'decide', 'undo', 'restart', 'retry')
    game = 'life' if story else 'guess'
    if not flags[GAME_FLAGS[game]] or not prefs.get(game, True):
        raise HTTPException(403, 'This game is paused. Your progress is saved.')
    bonus = life_path(p, games, move, flags) if story else price_guess(p, games, move, flags, today)
    if badges.get('path') and badges.get('quiz'):
        badges['both'] = True
    return bonus
