import urllib.request
import json

def run_test():
    url_base = 'http://localhost:8000/api'
    
    # 1. Create Board
    board_payload = {
        'name': 'Product Discovery Workshop',
        'template': 'Brainstorm Board'
    }
    req = urllib.request.Request(
        f'{url_base}/boards',
        data=json.dumps(board_payload).encode('utf-8'),
        headers={'Content-Type': 'application/json'}
    )
    res = urllib.request.urlopen(req)
    board = json.loads(res.read().decode('utf-8'))
    board_id = board['id']
    print(f"1. Board created successfully! ID: {board_id}, Name: {board['name']}")

    # 2. Sync 3 sticky notes
    sync_payload = {
        'notes': [
            {'note_id': 'obj-test-1', 'type': 'sticky', 'x': 100, 'y': 100, 'width': 150, 'height': 100, 'color': 'bg-cyan-500/10', 'text': 'Verify login gateway route', 'sticky_type': 'Requirement', 'votes': 2},
            {'note_id': 'obj-test-2', 'type': 'sticky', 'x': 300, 'y': 100, 'width': 150, 'height': 100, 'color': 'bg-rose-500/10', 'text': 'Investigate DB lock risks', 'sticky_type': 'Risk', 'votes': 4},
            {'note_id': 'obj-test-3', 'type': 'sticky', 'x': 500, 'y': 100, 'width': 150, 'height': 100, 'color': 'bg-purple-500/10', 'text': 'Generate HLD spec mapping', 'sticky_type': 'Idea', 'votes': 1}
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
    print(f"2. Sync response received: {sync_res}")

    # 3. Retrieve board details
    req_get = urllib.request.Request(f'{url_base}/boards/{board_id}')
    res_get = urllib.request.urlopen(req_get)
    details = json.loads(res_get.read().decode('utf-8'))
    notes_count = len(details['notes'])
    print(f"3. Loaded notes count from DB: {notes_count}")
    
    if notes_count == 3:
        print("[SUCCESS] Integration persistence test PASSED successfully!")
    else:
        print("[FAILURE] Integration persistence test FAILED!")

if __name__ == '__main__':
    run_test()
