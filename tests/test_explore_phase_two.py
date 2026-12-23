from datetime import datetime, timedelta, timezone
from decimal import Decimal

from fastapi.testclient import TestClient

from api.app import app
from api.database import SessionLocal
from api.models import ExploreEvent, ExploreProfile, Transaction, Wallet, Budget, Goal
from api.timekeeping import today
from tests.test_api import auth_headers


def test_phase_two_recaps_events_and_legacy_flags():
    with TestClient(app) as client:
        admin = auth_headers(client)
        assert client.post('/api/account/confirm', headers=admin, json={'password':'FlowBudgetAdmin!ChangeMe2026'}).status_code == 200
        original = client.get('/api/admin/explore', headers=admin).json()['flags']
        created = client.post('/api/admin/users', headers=admin, json={
            'username':'Explore tester','email':'explore-phase-two@example.test','password':'ExploreTester123!','role':'user','active':True
        })
        assert created.status_code == 201
        user_id = created.json()['id']
        headers = auth_headers(client,'explore-phase-two@example.test','ExploreTester123!')
        event_id = None

        def flags(changes):
            current = client.get('/api/admin/explore', headers=admin).json()
            response = client.put('/api/admin/explore', headers=admin, json={'revision':current['revision'],'flags':changes})
            assert response.status_code==200, response.text
            return response.json()['flags']

        try:
            period=today().strftime('%Y-%m')
            path='/api/explore/wrapped?period='+period
            assert client.get(path,headers=headers).status_code == 403
            assert client.get(path).status_code == 401
            enabled=flags({**original,'mini_games':True,'wrapped':True,'events':True,'rewards':True,'island':True})
            legacy={key:enabled[key] for key in ('mini_games','island','rewards','achievements')}
            assert flags(legacy)['wrapped']
            assert client.get(path+'&space_id=99',headers=headers).status_code == 403
            assert client.get('/api/explore/wrapped?period=invalid',headers=headers).status_code == 422
            assert client.get('/api/explore/wrapped?period=9999',headers=headers).status_code == 422
            assert client.get('/api/admin/explore/events',headers=headers).status_code == 403
            wallet=client.post('/api/wallets',headers=headers,json={'name':'Recap wallet','type':'cash','initial_balance':0}).json()
            stamp=datetime.now(timezone.utc)
            tx=client.post('/api/transactions',headers=headers,json={'wallet_id':wallet['id'],'type':'expense','amount':5,'description':'Private merchant','date':stamp.isoformat(),'reporting_month':period})
            assert tx.status_code==201,tx.text
            with SessionLocal() as db:
                db.add(Budget(user_id=user_id,name='Review budget',limit_amount=Decimal(10),period='monthly',start_date=today().replace(day=1)))
                db.add(Goal(user_id=user_id,name='Private goal',target_amount=100,current_amount=4,contribution_history=[{'amount':'4','recorded_at':stamp.isoformat()}]))
                db.add(Goal(user_id=user_id,name='Completed goal',target_amount=5,current_amount=5,contribution_history=[{'amount':'5','recorded_at':stamp.isoformat()}]))
                db.add(Goal(user_id=user_id,name='Legacy goal',target_amount=4,current_amount=4))
                db.commit()
            result=client.get(path,headers=headers).json()
            assert Decimal(result['spending'])==5
            assert Decimal(result['goals']['contributed'])==9
            assert result['goals']['current_completed']==2
            assert result['goals']['recorded_target_crossings']==1
            assert result['budgets']['within_limit']==1
            assert 'Private merchant' not in str(result) and 'Private goal' not in str(result)
            assert client.get('/api/explore',headers=headers).json()['opted_in'] is False
            assert client.get('/api/explore/wrapped?period='+period[:4],headers=headers).status_code==200

            schedule={'template':'ramadan','starts_at':(stamp-timedelta(hours=1)).isoformat(),'ends_at':(stamp+timedelta(hours=1)).isoformat(),'enabled':True}
            created_event=client.post('/api/admin/explore/events',headers=admin,json=schedule)
            assert created_event.status_code==201,created_event.text
            event_id=created_event.json()['id']
            assert client.post('/api/admin/explore/events',headers=admin,json=schedule).status_code==409
            response=client.get('/api/explore/events',headers=headers).json()
            assert response['events'][0]['status']=='active'
            assert not response['events'][0]['eligible']
            action_url='/api/explore/events/'+event_id+'/action'
            changed=client.post(action_url,headers=headers,json={'revision':response['revision'],'action':'join'})
            assert changed.status_code==200,changed.text
            joined=changed.json()
            assert joined['events'][0]['eligible']
            claimed=client.post(action_url,headers=headers,json={'revision':joined['revision'],'action':'claim'})
            assert claimed.status_code==200,claimed.text
            assert claimed.json()['events'][0]['claimed']
            assert client.post(action_url,headers=headers,json={'revision':joined['revision'],'action':'claim'}).status_code==409
            assert client.post(action_url,headers=headers,json={'revision':claimed.json()['revision'],'action':'claim'}).status_code==409
            with SessionLocal() as db:
                progress=db.get(ExploreProfile,user_id).progress
                assert progress['coins']==130 and progress['xp']==25
                assert progress['inventory']['festival']==1
            flags({**enabled,'events':False})
            assert client.post(action_url,headers=headers,json={'revision':claimed.json()['revision'],'action':'join'}).status_code==403
            flags(enabled)
            assert client.get('/api/explore/events',headers=headers).json()['events'][0]['claimed']
        finally:
            flags(original)
            if event_id:
                with SessionLocal() as db:
                    event=db.get(ExploreEvent,event_id)
                    db.delete(event);db.commit()
            assert client.delete('/api/admin/users/'+str(user_id),headers=admin).status_code==204
            with SessionLocal() as db:
                assert db.get(ExploreProfile,user_id) is None
