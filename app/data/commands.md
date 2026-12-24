```sh
# speed: 5 rounds, 3 s to warm up, 6 s to measure
python3 run.py speed.jsonl 5 3 6 nginx,pitu-main,apache,caddy \
  h1:1:16:1,h1:1:1000:1,h1:100:16:1,h1:100:1000:1,h2:1:8:8,h2:1:1000:1,h2:100:8:8,h2:100:1000:1
python3 report.py speed.jsonl nginx

# memory: run it three times. HTTP/1.1 with 100 KB and 1,000 connections is in the speed runs above
python3 memory.py memory.jsonl nginx,pitu-main,apache,caddy \
  sites:1,idle:h1:1000,idle:h2:1000,full:h2:1:1000:1,full:h2:100:1000:1

# reloads: 3 rounds
python3 reload.py reload.jsonl 3 nginx,pitu-main,apache,caddy \
  h1:1:100:1:2000,h2:1:100:1:2000
```
