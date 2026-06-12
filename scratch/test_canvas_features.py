import urllib.request
import json

def run_tests():
    url_base = 'http://localhost:8000/api'
    
    print("--- STARTING CANVAS 4.0 ENDPOINT TESTS ---")
    
    # Test 1: Seed a new board
    board_payload = {
        'name': 'OTP Auth Integration Workshop',
        'template': 'Sprint Planning'
    }
    req = urllib.request.Request(
        f'{url_base}/boards',
        data=json.dumps(board_payload).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    res = urllib.request.urlopen(req)
    board = json.loads(res.read().decode('utf-8'))
    board_id = board['id']
    print(f"[SUCCESS] Test 1: Created Board #{board_id} - '{board['name']}'")

    # Test 2: Synchronize notes
    sync_payload = {
        'notes': [
            {'note_id': 'note-s1', 'type': 'sticky', 'x': 100, 'y': 100, 'width': 150, 'height': 100, 'color': 'bg-cyan-500/10', 'text': 'Requirement: OTP code must expire in 60 seconds', 'sticky_type': 'Requirement', 'votes': 5},
            {'note_id': 'note-s2', 'type': 'sticky', 'x': 300, 'y': 100, 'width': 150, 'height': 100, 'color': 'bg-rose-500/10', 'text': 'Risk: SMS gateway delay or locking under load', 'sticky_type': 'Risk', 'votes': 4}
        ],
        'connections': [],
        'comments': [],
        'snapshots': []
    }
    req_sync = urllib.request.Request(
        f'{url_base}/boards/{board_id}/sync',
        data=json.dumps(sync_payload).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    res_sync = urllib.request.urlopen(req_sync)
    sync_res = json.loads(res_sync.read().decode('utf-8'))
    print(f"[SUCCESS] Test 2: Synchronized notes - {sync_res}")

    # Test 3: Run AI Multi-Role Board Review
    req_review = urllib.request.Request(f'{url_base}/boards/{board_id}/review', data=b'')
    res_review = urllib.request.urlopen(req_review)
    review_data = json.loads(res_review.read().decode('utf-8'))
    print(f"[SUCCESS] Test 3: AI Review audit comments:")
    print(f"  * BA review: {review_data['ba']}")
    print(f"  * PM review: {review_data['pm']}")
    print(f"  * Architect review: {review_data['architect']}")
    print(f"  * QA review: {review_data['qa']}")
    print(f"  * Executive review: {review_data['executive']}")
    assert 'ba' in review_data and 'pm' in review_data and 'qa' in review_data

    # Test 4: Execute Board compiler
    req_exec = urllib.request.Request(f'{url_base}/boards/{board_id}/execute', data=b'')
    res_exec = urllib.request.urlopen(req_exec)
    exec_data = json.loads(res_exec.read().decode('utf-8'))
    print(f"[SUCCESS] Test 4: Board execution backlog counts: {exec_data}")
    assert exec_data['status'] == 'success'
    assert exec_data['tasks_created'] > 0

    # Test 5: Voice Parser Command NLP
    voice_payload = {'text': 'We need OTP authentication'}
    req_voice = urllib.request.Request(
        f'{url_base}/boards/voice-parse',
        data=json.dumps(voice_payload).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    res_voice = urllib.request.urlopen(req_voice)
    voice_data = json.loads(res_voice.read().decode('utf-8'))
    print(f"[SUCCESS] Test 5: Voice parse returned concept: '{voice_data['concept']}'")
    print(f"  * Elements created: {len(voice_data['elements'])}")
    print(f"  * Connections created: {len(voice_data['connections'])}")
    assert len(voice_data['elements']) == 4

    # Test 6: Meeting transcript upload simulation
    meet_payload = {
        'title': 'Token Security alignment meeting',
        'transcript': 'Natasha proposed localized secure session cookies. Steve agreed.'
    }
    req_meet = urllib.request.Request(
        f'{url_base}/boards/upload-transcript',
        data=json.dumps(meet_payload).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    res_meet = urllib.request.urlopen(req_meet)
    meet_data = json.loads(res_meet.read().decode('utf-8'))
    print(f"[SUCCESS] Test 6: Meeting upload returned title: '{meet_data['title']}'")
    print(f"  * Elements generated: {len(meet_data['elements'])}")
    assert len(meet_data['elements']) == 4

    print("--- ALL CANVAS 4.0 INTEGRATION TESTS COMPLETED SUCCESSFULLY! ---")

if __name__ == '__main__':
    run_tests()
