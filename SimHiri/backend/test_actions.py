import urllib.request, json
req1 = urllib.request.Request('http://localhost:5000/api/auth/login', data=json.dumps({'username':'test2','password':'password1'}).encode(), headers={'Content-Type':'application/json'}, method='POST')
res1 = urllib.request.urlopen(req1)
token = json.loads(res1.read())['token']

req_new = urllib.request.Request('http://localhost:5000/api/games', data=json.dumps({'name':'test_blank','scenario_id':'blank_canvas','difficulty':'easy'}).encode(), headers={'Content-Type':'application/json', 'Authorization': 'Bearer '+token}, method='POST')
res_new = urllib.request.urlopen(req_new)
new_game = json.loads(res_new.read())
game_id = new_game.get('id') or new_game.get('_id')
print('Game ID:', game_id)

try:
    print('Testing Build:')
    req3 = urllib.request.Request(f'http://localhost:5000/api/games/{game_id}/build', data=json.dumps({'building_type':'coal_power', 'position':{'x':10,'y':10}}).encode(), headers={'Content-Type':'application/json', 'Authorization': 'Bearer '+token}, method='POST')
    res3 = urllib.request.urlopen(req3)
    resp = json.loads(res3.read())
    print('Result:', resp.get('success'), resp.get('message'))
    print('Buildings len:', len(resp['game_state']['player_city']['buildings']))
    
    print('Testing Infra:')
    req4 = urllib.request.Request(f'http://localhost:5000/api/games/{game_id}/infrastructure', data=json.dumps({'type':'road', 'segments':[{'from':{'x':10,'y':10}, 'to':{'x':12,'y':10}}]}).encode(), headers={'Content-Type':'application/json', 'Authorization': 'Bearer '+token}, method='POST')
    res4 = urllib.request.urlopen(req4)
    resp4 = json.loads(res4.read())
    print('Infra result:', resp4.get('success'), resp4.get('message'))
    print('Roads len:', len(resp4['game_state']['player_city'].get('infrastructure', {}).get('roads', [])))
    print('Road on map tile (10,10):', resp4['game_state']['map']['tiles'][10][10].get('infrastructure'))
except Exception as e:
    print('Error:', e.read())
