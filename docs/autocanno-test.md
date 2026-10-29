# Autocannon Benchmark: Redis Cache vs. No Cache Read Benchmark

## Objective

Compare the response performance of the SyncNote notes endpoint with Redis caching enabled and disabled.

The goal is to determine whether caching the notes collection improves API latency and throughput.

## Test Environment

- **Backend:** Laravel API
- **Database:** PostgreSQL
- **Cache:** Redis
- **Load testing tool:** Autocannon
- **Request method:** GET
- **Endpoint:** `http://127.0.0.1:3002/api/v1/notes`
- **Concurrency:** 1 connection
- **Test duration:** 15 seconds per run
- **Proxy:** Local proxy on port 3002 forwarding requests to Laravel
- **Dataset:** Approximately 101 notes
- **Authentication:** Laravel Sanctum bearer token

## Test Command

```powershell
npx autocannon -c 1 -d 15 http://127.0.0.1:3002/api/v1/notes `
  -H "Authorization=Bearer $env:SYNCNOTE_TOKEN" `
  -H "Accept=application/json"
```

## Results

| Run | Redis | Avg. Latency | p50 Latency | p97.5 Latency | Requests/sec | Total Requests |
| --- | ----- | -----------: | ----------: | ------------: | -----------: | -------------: |
| 1   | OFF   |     84.95 ms |       58 ms |        174 ms |        11.60 |            175 |
| 2   | ON    |     95.18 ms |       67 ms |        186 ms |        10.47 |            158 |
| 3   | ON    |     87.43 ms |       68 ms |        182 ms |        11.40 |            172 |
| 4   | ON    |     89.32 ms |       67 ms |        182 ms |        11.07 |            167 |
| 5   | OFF   |     82.57 ms |       57 ms |        174 ms |        12.07 |            182 |

## Observations

- Redis-enabled runs did not demonstrate a consistent improvement in latency or throughput.
- Average latency with Redis enabled ranged from 87.43 ms to 95.18 ms.
- Average latency with Redis disabled ranged from 82.57 ms to 84.95 ms in the two recorded runs.
- Throughput varied slightly between runs, as did latency.
- The results do not establish that Redis improves performance for this endpoint under the tested conditions.

## Conclusion

Redis caching has not demonstrated a measurable performance advantage for this particular endpoint under the current test conditions.

Caching can reduce repeated database queries, but the overall response time also includes authentication, cache access, response serialization, and data transfer.

This benchmark does not establish whether Redis would improve performance under higher concurrency, production workloads, or more expensive database queries.

## Limitations

- Only one concurrent connection was tested.
- Each run lasted 15 seconds.
- Only two Redis-disabled runs were recorded, compared with three Redis-enabled runs.
- The tests were conducted locally using Laravel's development server and a proxy.
- Database query counts, database execution time, cache-hit rates, and error rates were not independently measured.
- The runs were not conducted as a fully controlled, randomized experiment.

## Next Steps

- Keep Redis available for workloads where caching is justified.
- Avoid claiming a performance improvement without supporting measurements.
- If further investigation is needed, measure cache-hit rates and database query time separately.
- Revisit this benchmark if the endpoint becomes a performance bottleneck.

## POST `/api/v1/notes` - Write Benchmark

### Test Configuration

- **Tool:** Autocannon
- **Target:** `http://127.0.0.1:3002/api/v1/notes`
- **HTTP Method:** POST
- **Duration:** 15 seconds
- **Connections:** 1
- **Environment:** Local Laravel development server through the proxy
- **Authentication:** Sanctum Bearer token
- **Request body:** JSON file (`autocannon-body.json`)
- **Database:** PostgreSQL
- **Cache:** Redis configured; this test measures the current write path, not a controlled Redis ON/OFF comparison.

### Benchmark Results

| Metric                      |            Result |
| --------------------------- | ----------------: |
| Average latency             |         119.44 ms |
| Median latency (P50)        |             97 ms |
| P2.5 latency                |             87 ms |
| P97.5 latency               |            242 ms |
| P99 latency                 |            254 ms |
| Maximum latency             |            273 ms |
| Average throughput          | 8.34 requests/sec |
| Total requests reported     |               126 |
| HTTP 201 responses reported |               125 |
| Non-2xx responses reported  |                 0 |
| Test duration reported      |      15.1 seconds |

**Note:** Autocannon reported 126 total requests but counted 125 HTTP status-coded responses. The recorded status-code table showed 125 responses with HTTP 201 and no non-2xx responses. The remaining request should not be assumed to have received a successful response.

### Command Used

```powershell
npx autocannon -c 1 -d 15 `
  -m POST `
  -i .\autocannon-body.json `
  http://127.0.0.1:3002/api/v1/notes `
  -H "Authorization=Bearer $env:SYNCNOTE_TOKEN" `
  -H "Accept=application/json" `
  -H "Content-Type=application/json" `
  --renderStatusCodes
```

### Observations

- The write benchmark returned HTTP `201 Created` for all status-coded responses.
- Average write latency was approximately 119 ms in this local test.
- The median latency was 97 ms, while P97.5 was 242 ms, indicating a slower tail for some requests.
- The endpoint performs authentication, request validation, a PostgreSQL insert, cache invalidation, and response serialization.
- Each successful request creates a real note. Test records were subsequently removed for benchmark user ID `6`, and the corresponding notes cache entry was cleared.

### Comparison With Earlier Read Tests

| Operation                    | Average latency | Average throughput |
| ---------------------------- | --------------: | -----------------: |
| GET notes, cache off (run 1) |        84.95 ms |      11.60 req/sec |
| GET notes, cache on (run 1)  |        95.18 ms |      10.47 req/sec |
| GET notes, cache on (run 2)  |        87.43 ms |      11.40 req/sec |
| GET notes, cache on (run 3)  |        89.32 ms |      11.07 req/sec |
| GET notes, cache off (run 2) |        82.57 ms |      12.07 req/sec |
| POST note creation           |       119.44 ms |       8.34 req/sec |

These results suggest that writes are slower than reads in the tested setup. The workloads differ, however, so this is an indicative comparison rather than a controlled performance comparison.

### Limitations

- Tests ran against a local development environment and proxy, not production infrastructure.
- Only one concurrent connection was used.
- The write test was a short baseline and does not establish maximum production capacity.
- The read results showed no consistent improvement from Redis caching at this workload.
- Failed POST attempts that returned HTTP 422 were excluded from the valid write benchmark.
- A controlled cache comparison and tests with multiple concurrent connections remain future work.

### Conclusion

The current SyncNote note-creation endpoint successfully handled approximately 8.34 requests per second with an average latency of 119.44 ms under a single-connection local test. These results establish an initial baseline for future optimization, not a production capacity guarantee.
