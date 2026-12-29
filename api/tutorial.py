"""Per-account tutorial completion, independent of general preference updates."""
from typing import Literal
from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict
from .database import get_db
from .index import current_user, setting, set_setting

router = APIRouter(prefix='/api/tutorial', tags=['Tutorial'])
KEY = 'tutorial_v1'


class TutorialProgress(BaseModel):
    model_config = ConfigDict(extra='forbid')
    status: Literal['completed', 'skipped']


@router.get('')
def get_progress(user=Depends(current_user), db=Depends(get_db)):
    return {'status': setting(db, user.id, KEY, 'not_started')}


@router.put('')
def save_progress(payload: TutorialProgress, user=Depends(current_user), db=Depends(get_db)):
    set_setting(db, user.id, KEY, payload.status)
    db.commit()
    return payload.model_dump()

Feature = Literal['games', 'wrapped', 'events', 'hours', 'map', 'island', 'pet', 'life', 'price', 'debt']


@router.get('/features/{feature}')
def feature_progress(feature: Feature, user=Depends(current_user), db=Depends(get_db)):
    return {'status': setting(db, user.id, f'tutorial_feature_{feature}', 'not_started')}


@router.put('/features/{feature}')
def save_feature_progress(feature: Feature, payload: TutorialProgress, user=Depends(current_user), db=Depends(get_db)):
    from sqlalchemy.dialects.postgresql import insert as pg_insert
    from sqlalchemy.dialects.sqlite import insert as sqlite_insert
    from .models import AppSetting

    key = f'tutorial_feature_{feature}'
    insert = sqlite_insert if db.bind.dialect.name == 'sqlite' else pg_insert
    statement = insert(AppSetting).values(user_id=user.id, key=key, value=payload.status)
    # A delayed skip from another device must never undo a completed guide.
    db.execute(statement.on_conflict_do_update(
        index_elements=['user_id', 'key'], set_={'value': payload.status},
        where=AppSetting.value != 'completed',
    ))
    db.commit()
    return {'status': setting(db, user.id, key)}
