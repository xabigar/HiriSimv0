import urllib.request, json
try:
    req1 = urllib.request.Request('http://localhost:5000/api/auth/login', data=json.dumps({'username':'test2','password':'password1'}).encode(), headers={'Content-Type':'application/json'}, method='POST')
    res1 = urllib.request.urlopen(req1)
    token = json.loads(res1.read())['token']

    req_new = urllib.request.Request('http://localhost:5000/api/games', data=json.dumps({'name':'test_blank','scenario_id':'blank_canvas','difficulty':'easy'}).encode(), headers={'Content-Type':'application/json', 'Authorization': 'Bearer '+token}, method='POST')
    res_new = urllib.request.urlopen(req_new)
    new_game = json.loads(res_new.read())
    game_id = new_game.get('game_id') or new_game.get('id') or new_game.get('_id')
    if not game_id and 'game_state' in new_game:
        game_id = new_game['game_state'].get('id') or new_game['game_state'].get('_id')

    if game_id:
        req3 = urllib.request.Request(f'http://localhost:5000/api/games/{game_id}/build', data=json.dumps({'building_type':'coal_power', 'position':{'x':10,'y':10}}).encode(), headers={'Content-Type':'application/json', 'Authorization': 'Bearer '+token}, method='POST')
        res3 = urllib.request.urlopen(req3)
        resp = json.loads(res3.read())
        print('Build result keys:', list(resp.keys()))
        game_state = resp.get('game_state')
        if game_state:
            print('Build:', len(game_state['player_city'].get('buildings', [])))
        else:
            print('NO GAME STATE RETUNED BY BUILD')

        req4 = urllib.request.Request(f'http://localhost:5000/api/games/{game_id}/infrastructure', data=json.dumps({'infrastructure_type':'road', 'segments':[{'from':{'x':15,'y':15}, 'to':{'x':17,'y':15}}]}).encode(), headers={'Content-Type':'application/json', 'Authorization': 'Bearer '+token}, method='POST')
        res4 = urllib.request.urlopen(req4)
        resp4 = json.loads(res4.read())
        print('Infra result keys:', list(resp4.keys()))
        game_state4 = resp4.get('game_state')
        if game_state4:
            print('Infra:', len(game_state4['player_city'].get('infrastructure', {}).get('roads', [])))
        else:
            print('NO GAME STATE RETUNED BY INFRA')

except Exception as e:
    print('Failed', getattr(e, 'read', lambda: e)())
