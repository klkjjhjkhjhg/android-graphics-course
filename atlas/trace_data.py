"""Reproduce just the two public Perfetto examples; never import a device trace.

The default mode checks the checked-in snapshot. Only --refresh writes data.
The course build itself only reads the small, deterministic JSON file.
"""
import argparse
import csv
import hashlib
from html import unescape
import io
import json
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent
SNAPSHOT = HERE / 'sample-a.json'
LAB = HERE.parent / 'labs'
A = 'c0bf9515c2d411d57ceb3124c57a946efe0d72b3ac04baaef3d79b0a1d53e6d9'
B = 'dc1a17d76931b24cf4e07a2f13f6072145e783215321457d31c7e74474b51d1a'


def snapshot():
    return json.loads(SNAPSHOT.read_text('utf8'))


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('processor', type=Path)
    cli.add_argument('sample_a', type=Path)
    cli.add_argument('sample_b', nargs='?', type=Path)
    cli.add_argument('--refresh', action='store_true')
    args = cli.parse_args()
    if hashlib.sha256(args.sample_a.read_bytes()).hexdigest() != A:
        cli.error('Provide the published sample A linked in labs/index.html.')
    if args.sample_b and hashlib.sha256(args.sample_b.read_bytes()).hexdigest() != B:
        cli.error('Provide the published sample B linked in labs/index.html.')
    exe = str(args.processor.resolve())
    version = subprocess.check_output([exe, '--version'], stderr=subprocess.STDOUT, text=True)
    if 'Perfetto v49.0-' not in version:
        cli.error('Use Trace Processor v49.0 for the exact example row IDs.')
    queries = [q.strip()+';' for q in (LAB/'queries.sql').read_text('utf8').split(';') if q.strip()]

    page = unescape((LAB/'index.html').read_text('utf8'))
    assert all(q in page for q in queries), 'The downloadable SQL differs from the lab.'

    def run(sql, trace=args.sample_a):
        result = subprocess.run([exe, '-Q', sql, str(trace)], capture_output=True, text=True, encoding='utf8')
        if result.returncode:
            raise ValueError(result.stderr)
        return list(csv.DictReader(io.StringIO(result.stdout)))

    stats = [r for r in run(queries[0]) if r['name']=='com.android.systemui']
    assert len(stats)==1 and stats[0]['upid']=='3'
    assert {r['name'] for r in run(queries[1])} == {
        'heapprofd_buffer_overran','heapprofd_client_error','heapprofd_rejected_concurrent'}
    links = run(queries[2])
    assert len(links)==2 and all(r['expected_candidates']=='1' for r in links)
    assert int(links[1]['ts'])-int(links[0]['ts'])==40
    assert all(r['display_result']=='On-time Present' and r['on_time_finish']=='1' for r in links)
    assert [r['jank_type'] for r in links]==['None','Buffer Stuffing']
    rows = run(queries[3])
    assert len(rows)==7
    selected = []
    for row in rows:
        layer = row['layer_name'].removeprefix('TX - ')
        if layer=='[NULL]':
            assert row['name']=='/system/bin/surfaceflinger' and row['surface_frame_token']=='[NULL]'
            continue
        if layer.endswith('NexusLauncherActivity#1705'):
            layer = 'NexusLauncherActivity#1705'
        selected.append([int(row['id']),layer,int(row['surface_frame_token']),
                         int(row['display_frame_token']),row['present_type'],row['jank_type']])

    totals = run(queries[4])
    if args.sample_b:
        check, = run(queries[5], args.sample_b)
        assert (check['surface_frame_token'],check['display_frame_token'],check['jank_type'],
                check['present_type'])==('289233','289269','App Deadline Missed','Late Present')
        assert check['layer_name'].endswith('NotificationShade#1284') and check['on_time_finish']=='0'
    p95, = run(queries[6])
    assert int(p95['sample_count'])==320 and float(p95['p95_ms'])==12.796
    data = {}
    for item in run(queries[7]):
        tid = item['tid']
        parts = data.setdefault(tid, [])
        assert int(item['start_ns']) == (parts[-1][1] if parts else 0)
        parts.append([item['state'],int(item['end_ns'])])
    for total in totals:
        parts = data[total['tid']]
        assert parts[-1][1]==10517985
        ns = sum(end-(parts[j-1][1] if j else 0) for j,(state,end) in enumerate(parts)
                 if state==total['state'])
        assert abs(ns/1e6-float(total['ms']))<=.000501
    first = next(r for r in run(queries[5]) if r['surface_frame_token']=='212400')
    assert first['jank_type']=='App Deadline Missed, Buffer Stuffing'
    result = dict(records=int(stats[0]['records']), surfaces=int(stats[0]['surfaces']),
                  target=links, inputs=selected, threads=data)
    if args.refresh:
        SNAPSHOT.write_text(json.dumps(result, ensure_ascii=False, indent=1)+'\n','utf8',newline='\n')
    assert result == snapshot(), 'Trace or query output changed. Inspect before refreshing.'
    print('Verified A, 2 joins, 7 display rows, %d thread intervals and P95.' %
          sum(map(len,data.values())), 'Verified B.' if args.sample_b else '')


if __name__=='__main__':
    main()
