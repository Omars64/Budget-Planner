"""Phase 4 game actions use the same isolated, revisioned profile as the island."""
from fastapi.testclient import TestClient

from api.app import app
from api.database import SessionLocal
from api.models import ExploreProfile
from tests.test_api import auth_headers


def test_private_game_progress_and_reward_limits(monkeypatch):
    with TestClient(app) as client:
        admin = auth_headers(client)
        original = client.get('/api/admin/explore',headers=admin).json()['flags']
        assert client.post('/api/account/confirm',headers=admin,json={'password':'FlowBudgetAdmin!ChangeMe2026'}).status_code == 200
        created = client.post('/api/admin/users',headers=admin,json={
            'username':'Game player','email':'phase-four@example.test','password':'PhaseFourBudget!2026',
            'role':'user','active':True})
        assert created.status_code == 201, created.text
        user_id = created.json()['id']
        headers = auth_headers(client,'phase-four@example.test','PhaseFourBudget!2026')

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
            enabled=configure({**original,'mini_games':True,'island':True,'rewards':True,'money_pet':True,'scenery':True,'life_path':True,'price_guess':True,'achievements':True})
            def game(kind, status=200, revision=None, **fields):
                return mutate('game', status, revision, move={'kind': kind, **fields})

            def balances():
                profile = read()['progress']
                return profile['coins'], profile['xp']

            day = '2026-11-24'
            monkeypatch.setattr('api.explore.day_key', lambda: day)
            mutate('game', 403, move={'kind': 'start', 'job': 0, 'goal': 0})
            joined = mutate('join')
            coins, xp = balances()
            game('start', job=0, goal=0)
            game('decide', 409, joined['revision'], pick=0, transfer=0)
            game('decide', 422, pick=0, transfer=501)
            game('decide', 422, pick=0, transfer=-1)
            game('decide', 422, pick=2, transfer=0)
            game('decide', 422, pick=0, transfer=10, coins=200)
            game('decide', pick=0, transfer=100)
            assert read()['games']['path']['steps'] == [{'pick': 0, 'transfer': 100}]
            game('undo')
            game('setting', field='life', value=False)
            assert 'path' not in read()['games']
            game('decide', 403, pick=0, transfer=0)
            game('setting', field='life', value=True)
            for _ in range(6):
                story = game('decide', pick=0, transfer=100)
            assert story['game_bonus']['id'] == 'path'
            assert balances() == (coins + 40, xp + 50)
            game('undo', 422)
            game('retry')
            game('start', job=2, goal=1)
            for _ in range(6):
                game('decide', pick=1, transfer=0)
            assert len(read()['games']['previous']['steps']) == 6
            assert balances() == (coins + 40, xp + 50)

            def finish(quiz, training=False):
                fields = dict(training=training, day=quiz['day'], pack=quiz['pack'])
                for pick in range(3):
                    game('answer', pick=pick, **fields)
                    game('answer', 422, pick=0, **fields)
                    result = game('advance', **fields)
                game('answer', 422, pick=1, **fields)
                return result

            quiz = read()['games']['quiz']
            daily = finish(quiz)
            assert daily['games']['earned']['both']
            assert len(daily['games']['records']) == 1
            practice = game('practice', pack=0)
            finish(practice['games']['practice'], True)
            assert balances() == (coins + 55, xp + 70)
            day = '2026-11-25'
            game('answer', 409, day=quiz['day'], pack=quiz['pack'], pick=0)
            assert read()['games']['quiz']['answers'] == []
            configure({**enabled, 'price_guess': False})
            assert 'quiz' not in read()['games']
            game('practice', 403, pack=1)
            configure({**enabled, 'rewards': False})
            finish(read()['games']['quiz'])
            assert balances() == (coins + 55, xp + 70)
            mutate('pause')
            assert 'games' not in read()
            game('practice', 403, pack=0)
            assert len(mutate('join')['games']['records']) == 2
        finally:
            configure(original)
            assert client.delete('/api/admin/users/'+str(user_id),headers=admin).status_code==204
            with SessionLocal() as db:
                assert db.get(ExploreProfile,user_id) is None

