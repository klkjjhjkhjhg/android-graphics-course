SELECT p.upid,p.name,COUNT(*) AS records,
 COUNT(DISTINCT a.surface_frame_token) AS surfaces
FROM actual_frame_timeline_slice a JOIN process p USING(upid)
GROUP BY p.upid,p.name ORDER BY records DESC;

SELECT name,value,severity FROM stats
WHERE severity IN ('data_loss','error') AND value>0;

WITH target AS (
 SELECT a.id,a.upid,a.surface_frame_token AS s,
 a.display_frame_token AS d,a.layer_name,a.present_type,a.on_time_finish,a.jank_type,a.ts
 FROM actual_frame_timeline_slice a JOIN process p USING(upid)
 WHERE p.name='com.android.systemui' AND a.surface_frame_token=212512
)
SELECT t.*,
 (SELECT COUNT(*) FROM expected_frame_timeline_slice e
 WHERE e.upid=t.upid AND e.surface_frame_token=t.s) AS expected_candidates,
 sf.id AS display_row, sf.present_type AS display_result
FROM target t LEFT JOIN (
 SELECT a.* FROM actual_frame_timeline_slice a JOIN process p USING(upid)
 WHERE p.name IN ('/system/bin/surfaceflinger','surfaceflinger')
 AND a.surface_frame_token IS NULL
) sf ON t.d=sf.display_frame_token AND t.d>0
ORDER BY t.ts;

SELECT a.id,p.name,a.layer_name,a.surface_frame_token,
 a.display_frame_token,a.jank_type,a.present_type
FROM actual_frame_timeline_slice a JOIN process p USING(upid)
WHERE a.display_frame_token IN (212540,212562)
ORDER BY a.display_frame_token,a.ts;

WITH w AS (
 SELECT a.upid,a.ts AS lo,a.ts+a.dur AS hi
 FROM actual_frame_timeline_slice a JOIN process p USING(upid)
 WHERE p.name='com.android.systemui' AND a.surface_frame_token=212512
 AND a.layer_name LIKE '%NotificationShade%' AND a.dur>0
)
SELECT t.tid,t.name,s.state,
 ROUND(SUM(MIN(s.ts+s.dur,w.hi)-MAX(s.ts,w.lo))/1e6,3) AS ms
FROM w JOIN thread t USING(upid) JOIN thread_state s USING(utid)
WHERE (t.is_main_thread OR t.name='RenderThread')
 AND s.dur>0 AND s.ts<w.hi AND s.ts+s.dur>w.lo
GROUP BY t.utid,s.state ORDER BY t.tid,ms DESC;

SELECT a.id,a.layer_name,a.surface_frame_token,a.display_frame_token,
 a.jank_type,a.present_type,a.on_time_finish
FROM actual_frame_timeline_slice a JOIN process p USING(upid)
WHERE p.name='com.android.systemui' AND a.jank_type!='None'
ORDER BY a.ts;

WITH ranked AS (
 SELECT a.id,a.dur,
 ROW_NUMBER() OVER (ORDER BY a.dur,a.id) AS r, COUNT(*) OVER () AS n
 FROM actual_frame_timeline_slice a JOIN process p USING(upid)
 WHERE p.name='com.android.systemui' AND a.layer_name LIKE '%NotificationShade%'
 AND a.dur>0 AND a.present_type IN ('On-time Present','Late Present','Early Present')
)
SELECT n AS sample_count, id AS p95_row, ROUND(dur/1e6,3) AS p95_ms
FROM ranked WHERE r=(95*n+99)/100;

WITH w AS (
 SELECT a.upid,a.ts AS lo,a.ts+a.dur AS hi
 FROM actual_frame_timeline_slice a JOIN process p USING(upid)
 WHERE p.name='com.android.systemui' AND a.surface_frame_token=212512
 AND a.layer_name LIKE '%NotificationShade%' AND a.dur>0
)
SELECT t.tid, s.state, MAX(s.ts,w.lo)-w.lo AS start_ns,
 MIN(s.ts+s.dur,w.hi)-w.lo AS end_ns
FROM w JOIN thread t USING(upid) JOIN thread_state s USING(utid)
WHERE (t.is_main_thread OR t.name='RenderThread')
 AND s.dur>0 AND s.ts<w.hi AND s.ts+s.dur>w.lo
ORDER BY t.tid,start_ns;
