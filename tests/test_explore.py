from datetime import datetime, timezone
from fastapi.testclient import TestClient
from api.app import app
from api.database import SessionLocal
from api.models import ExploreProfile
from tests.test_api import auth_headers


def test_explore_phase_one_access_progress_and_isolation():
    with TestClient(app) as client:
        admin = auth_headers(client)
        original = client.get('/api/admin/explore', headers=admin).json()
        assert original['flags']['mini_games'] is False
        password = 'FlowBudgetAdmin!ChangeMe2026'
        assert client.post('/api/account/confirm', headers=admin, json={'password': password}).status_code == 200
        users = []
        for i in range(2):
            response = client.post('/api/admin/users', headers=admin, json={'username': f'Island resident {i}', 'email': f'island-phase-{i}@example.test', 'password': 'UniquePass123!-' + str(i), 'role': 'user', 'active': True})
            assert response.status_code == 201, response.text
            users.append(response.json()['id'])
        a, b = [auth_headers(client, f'island-phase-{i}@example.test', 'UniquePass123!-' + str(i)) for i in range(2)]

        def state(headers=a):
            response = client.get('/api/explore', headers=headers)
            assert response.status_code == 200, response.text
            return response.json()

        def flags(**changes):
            value = client.get('/api/admin/explore', headers=admin).json()
            response = client.put('/api/admin/explore', headers=admin, json={'revision':value['revision'], 'flags':{**value['flags'], **changes}})
            assert response.status_code == 200, response.text
            return response.json()

        def action(name, status=200, headers=a, revision=None, **extra):
            response=client.post('/api/explore/action', headers=headers, json={'action':name, 'revision':state(headers)['revision'] if revision is None else revision, **extra})
            assert response.status_code == status, response.text
            return response.json()

        try:
            assert client.get('/api/explore').status_code == 401
            assert client.get('/api/admin/explore', headers=a).status_code == 403
            assert client.put('/api/admin/explore', headers=a, json=original).status_code == 403
            action('join', 403)
            assert client.get('/api/explore/availability', headers=a).json() == {'available':False}
            flags(mini_games=True)
            assert client.get('/api/explore/availability', headers=a).json() == {'available':True}
            assert client.put('/api/admin/explore', headers=admin, json=original).status_code == 409
            assert state()['progress'] is None
            joined = action('join')
            assert joined['progress']['coins'] == 100
            assert len(joined['progress']['placements']) == 2
            assert state(b)['progress'] is None
            assert state(b)['opted_in'] is False
            old_revision = joined['revision']
            bought = action('buy_place', slot=1, item='bench')
            assert bought['progress']['coins'] == 65
            assert bought['progress']['placements']['1'] == 'bench'
            action('buy', 409, revision=old_revision, item='palm')
            action('buy', 422, item='lighthouse')
            action('place', 422, slot=2, item='bench')
            assert action('remove', slot=1)['progress']['inventory']['bench'] == 1
            action('place', slot=2, item='bench')
            flags(island=False)
            action('remove', 403, slot=2)
            assert state()['flags']['island'] is False
            flags(mini_games=False)
            assert state()['progress'] is None
            action('join', 403)
            assert client.get('/api/explore/availability', headers=a).json() == {'available':False}
            flags(mini_games=True)
            assert client.get('/api/explore/availability', headers=a).json() == {'available':True}
            assert state()['flags']['island'] is False
            flags(island=True)
            assert state()['progress']['placements']['2'] == 'bench'
            flags(rewards=False)
            action('buy', 403, item='palm')
            action('claim', 403, task='transaction')
            flags(rewards=True)
            action('claim', 422, task='transaction')
            wallet = client.post('/api/wallets', headers=a, json={'name':'Island test wallet', 'type':'cash', 'initial_balance':0}).json()
            stamp=datetime.now(timezone.utc).isoformat()
            tx=client.post('/api/transactions', headers=a, json={'wallet_id':wallet['id'], 'type':'expense','amount':1,'description':'Existing habit','date':stamp})
            assert tx.status_code == 201, tx.text
            before=state()['progress']['coins']
            reward=action('claim', task='transaction')
            assert reward['progress']['coins'] == before+10
            assert reward['progress']['xp'] == 10
            action('claim', 409, task='transaction')
            assert state()['progress']['coins'] == before+10
            assert next(x for x in reward['achievements'] if x['id']=='first_habit')['earned']
            flags(achievements=False)
            assert state()['achievements'] == []
            flags(achievements=True)
            action('pause')
            assert state()['progress'] is None
            resumed=action('join')
            assert resumed['progress']['coins'] == before+10
            assert resumed['progress']['placements']['2'] == 'bench'
            assert state(b)['progress'] is None
            with SessionLocal() as db:
                assert db.get(ExploreProfile, users[1]) is None
        finally:
            flags(**original['flags'])
            for user_id in users:
                assert client.delete(f'/api/admin/users/{user_id}', headers=admin).status_code == 204
            with SessionLocal() as db:
                assert all(db.get(ExploreProfile, user_id) is None for user_id in users)
