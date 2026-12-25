"""Phase 3 regressions for private progress, virtual rewards and natural placement."""
from fastapi.testclient import TestClient

from api.app import app
from api.database import SessionLocal
from api.explore import CATALOG, fresh
from api.island import PLOTS, fits, upgrade, bounds
from api.models import ExploreProfile
from tests.test_api import auth_headers


def test_plot_footprints_and_legacy_relocation_keep_virtual_inventory():
    assert len(PLOTS) == 16
    assert {item for *_, choices in PLOTS for item in choices.split()} == CATALOG.keys()
    for slot, (_, x, y, _, choices) in enumerate(PLOTS):
        for item in choices.split():
            assert fits({}, slot, item)
            left, _, right, bottom = bounds(slot, item)
            assert right <= 442 or left >= 652 or bottom < 265 or y > 458, (slot, item)
            for other, (_, _, _, _, choices2) in enumerate(PLOTS):
                if slot != other:
                    for other_item in choices2.split():
                        assert fits({str(other): other_item}, slot, item) == fits(
                            {str(slot): item}, other, other_item)
    legacy = fresh()
    legacy.update(placements={'0':'cottage','1':'cottage','2':'lighthouse','5':'flowers','8':'festival'},
                  inventory={'cottage':2,'lighthouse':1,'flowers':1,'festival':1}, coins=7, xp=121)
    before = legacy['inventory'].copy()
    fixed = upgrade(legacy)
    assert fixed['coins'] == 7 and fixed['xp'] == 121 and fixed['inventory'] == before
    assert fixed['placements']['1'] == 'cottage' and fixed['placements']['3'] == 'lighthouse'
    assert list(fixed['placements'].values()).count('cottage') == 1
    assert 'festival' in fixed['placements'].values()
    assert upgrade(fixed)['placements'] == fixed['placements']


def test_phase_three_server_progress_and_guards():
    with TestClient(app) as client:
        admin = auth_headers(client)
        original = client.get('/api/admin/explore',headers=admin).json()['flags']
        assert client.post('/api/account/confirm',headers=admin,json={'password':'FlowBudgetAdmin!ChangeMe2026'}).status_code == 200
        created = client.post('/api/admin/users',headers=admin,json={
            'username':'Island designer','email':'phase-three@example.test','password':'PhaseThreeBudget!2026',
            'role':'user','active':True})
        assert created.status_code == 201, created.text
        user_id = created.json()['id']
        headers = auth_headers(client,'phase-three@example.test','PhaseThreeBudget!2026')

        def configure(changes):
            previous = client.get('/api/admin/explore',headers=admin).json()
            result = client.put('/api/admin/explore',headers=admin,json={
                'revision':previous['revision'],'flags':changes})
            assert result.status_code == 200, result.text
            return result.json()['flags']

        def read():
            return client.get('/api/explore',headers=headers).json()

        def mutate(action, status=200, revision=None, **fields):
            before=read()
            response=client.post('/api/explore/action',headers=headers,json={
                'action':action,'revision':revision if revision is not None else before['revision'],**fields})
            assert response.status_code == status,response.text
            if status!=200:
                assert read()['progress']==before['progress']
            return response.json()

        try:
            enabled=configure({**original,'mini_games':True,'island':True,'rewards':True,'money_pet':True,'scenery':True})
            result=mutate('join')
            assert not result['progress']['pet']['visible']
            assert 'cottage' in result['plots'][1]['allowed']
            assert 'cottage' not in result['plots'][10]['allowed']
            mutate('buy_place',422,item='palm',slot=10)
            mutate('buy_place',422,item='cottage',slot=10)
            mutate('buy_place',422,item='lantern',slot=16)
            mutate('pet_profile',422,avatar='Ginger',name='   ')
            mutate('pet_profile',422,avatar='Ginger',name='Fox\nname')
            mutate('pet_profile',name='Mango',avatar='Frost')
            current=mutate('wear',item='sailor')
            assert current['progress']['coins']==30
            mutate('wear',409,item='sailor',revision=current['revision']-1)
            assert mutate('wear',item='sailor')['progress']['coins']==30
            mutate('wear',422,item='winter')
            mutate('play')
            mutate('nap')
            mutate('scenery',season='Winter',period='Night',auto=False,reduce=True)
            mutate('scenery',422,season='Volcano')
            mutate('pause')
            returned=mutate('join')['progress']
            assert returned['pet']['resting'] and returned['pet']['played']
            assert returned['scenery']['season']=='Winter' and returned['scenery']['reduce']
            assert returned['coins']==30
            assert returned['pet']['name']=='Mango'
            assert returned['pet']['owned'].count('sailor')==1
            assert returned['scenery']['period']=='Night'
            mutate('wake')
            mutate('hide_pet')
            mutate('wear',422,item='plain')
            mutate('pet_profile',name='Coco',avatar='Cocoa')
            assert read()['progress']['pet']['outfit']=='sailor'
            configure({**enabled,'rewards':False})
            mutate('wear',403,item='bloom')
            mutate('wear',item='plain')
            mutate('wear',item='sailor')
            configure({**enabled,'money_pet':False,'scenery':False})
            legacy={k:v for k,v in enabled.items() if k not in ('money_pet','scenery')}
            assert configure(legacy)['money_pet'] is False
            assert 'pet' not in read()['progress']
            mutate('nap',403)
            mutate('scenery',422,season='Summer')
            mutate('scenery',reduce=False)
            configure(enabled)
            assert read()['progress']['pet']['name']=='Coco'
            assert client.get('/api/explore?space_id=9',headers=headers).status_code==403
            with SessionLocal() as db:
                row=db.get(ExploreProfile,user_id)
                row.progress={**row.progress,'xp':400,'coins':600}
                db.commit()
            house=mutate('buy_place',item='cottage',slot=1)
            assert house['progress']['coins']==535
            mutate('buy_place',422,item='cottage',slot=14)
            mutate('buy_place',422,item='lighthouse',slot=0)
            mutate('buy_place',item='lighthouse',slot=3)
            mutate('buy_place',item='windmill',slot=2)
            mutate('buy_place',item='swing',slot=6)
            mutate('buy_place',422,item='palm',slot=7)
            mutate('remove',slot=6)
            mutate('buy_place',item='palm',slot=7)
            mutate('place',422,item='swing',slot=6)
            assert read()['progress']['inventory']['swing']==1
            # A master or island switch must hide personal state immediately.
            configure({**enabled,'island':False})
            assert 'pet' not in read()['progress'] and 'plots' not in read()
            mutate('play',403)
            configure({**enabled,'mini_games':False})
            assert read()['progress'] is None
            mutate('place',403,item='swing',slot=6)
            configure(enabled)
            assert read()['progress']['placements']['1']=='cottage'
            assert read()['progress']['placements']['3']=='lighthouse'
            assert read()['progress']['pet']['name']=='Coco'
        finally:
            configure(original)
            assert client.delete('/api/admin/users/'+str(user_id),headers=admin).status_code==204
            with SessionLocal() as db:
                assert db.get(ExploreProfile,user_id) is None

