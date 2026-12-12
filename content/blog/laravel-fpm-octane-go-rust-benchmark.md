---
title: "Laravel Six Ways: FPM, Octane, Laravel Go and Laravel Rust"
description: "We ran one Laravel app on PHP-FPM, three Octane servers, Laravel Go and Laravel Rust, on the same two CPUs. Here is what changed, what it cost, and what the numbers cannot tell you."
date: 2026-12-12
updated: 2026-12-12
author: Nasrul Hazim
authorTitle: Managing Director
tags:
  - Laravel
  - PHP
  - Engineering
  - Performance
  - wrk
cover: /images/blog/laravel-fpm-octane-go-rust-benchmark/cover.webp
coverAlt: "Cover banner for Laravel Six Ways, showing requests per second on a database route with 2 CPUs each: PHP-FPM 362, Octane 556, Laravel Go 4,659 and Laravel Rust 8,421"
canonical: ''
draft: false
---

## TL;DR

We served the same five routes from one Laravel app on plain PHP-FPM, on Octane with Swoole, RoadRunner and FrankenPHP, and on the new Laravel Go and Laravel Rust betas. Each runtime ran alone on the same two CPUs, with the same data.

| Runtime | Throughput compared with PHP-FPM | Memory after load |
|---|---|---|
| PHP-FPM, no Octane | 1x (the baseline) | 59 MB, nginx included |
| Octane (Swoole, RoadRunner, FrankenPHP) | 1.3x to 2.4x | 282 to 417 MB |
| Laravel Go 0.3 | 3.3x to 52x | 16 MB |
| Laravel Rust 0.3 | 6.7x to 92x | 28 MB |

**What mattered most:**

- **Octane roughly doubles a plain Laravel app on light routes,** with no code rewrite. It holds 5 to 7 times more memory to do it.
- **Swoole and FrankenPHP tied on light routes,** and Swoole led by 12 to 15% on the database and CPU routes. RoadRunner trailed both by a quarter to a third on light routes.
- **Laravel Go and Laravel Rust are in a different league,** and the lead is widest where the framework does the least work. On a CPU-heavy route, Rust's lead over Octane falls to 4.6x.
- **Laravel Go's slow requests were very slow** on the CPU route: p99 of 184 ms against a median of 34 ms. Rust stayed tight.
- **This was one short run on a small cloud VM,** with synthetic routes and SQLite on local disk. Read it as direction and rough size, not as a capacity number.

> Short on time? The summary above is the whole story. Want the method, the charts and how our numbers compare with Laravel's own 18x claim? Read on.

## Why we ran this

Laravel released Laravel Go and Laravel Rust as betas this month, with a headline of "18x the throughput of Laravel PHP". Our clients run Laravel, and the first question we heard was whether they should switch.

That question hides two others. How much do you get today from Octane, with the code you already have? And how much more do Go and Rust add on top? We wanted all six numbers from one test, on the same CPUs, so that the gaps between them mean something.

## The six runtimes

- **PHP-FPM with nginx** is how most Laravel apps run. Every request boots the framework, handles the request and throws everything away.
- **Octane on Swoole, RoadRunner or FrankenPHP** boots the app once and keeps it in memory between requests. Same code, but you must watch for state that leaks from one request to the next.
- **Laravel Go and Laravel Rust** are new frameworks with Laravel's shape (routes, migrations, models, views) in another language. Your app becomes one native binary. Moving to either one is a rewrite, not a config change.

## How we ran it

![Diagram of the benchmark setup. One 4 vCPU cloud VM runs Docker. wrk, the load generator, is pinned to CPUs 2 and 3 with 50 connections and 2 threads, and sends HTTP requests to the runtime under test on CPUs 0 and 1 with a 2 GB memory cap, one runtime at a time. The PHP group is a Laravel 13 app on PHP 8.3 with 4 workers, OPcache on and JIT off, served by PHP-FPM with nginx, which boots per request, or by Octane on Swoole, RoadRunner or FrankenPHP, which keep the app in memory. The native group is Laravel Go 0.3 and Laravel Rust 0.3, each one binary using both CPUs. Each runtime has its own SQLite file with the same 1,000 seeded rows. Each route gets a 5 second warm-up, then 15 seconds of load, with 0 errors in 30 runs](/images/blog/laravel-fpm-octane-go-rust-benchmark/setup.webp)

We tested five routes, each chosen to stress one thing:

| Route | What it does | What it shows |
|---|---|---|
| Plain text | Returns a short string | Framework overhead per request |
| JSON | Returns a small JSON object | Serialisation, no I/O |
| Database | One primary-key lookup and a 20-row page from 1,000 rows | Database access through the ORM |
| View | Renders a 50-item list | Templates |
| CPU loop | 2,000 sha256 rounds and a sort of 5,000 numbers | Raw computation |

The PHP runtimes all served one Laravel 13 app. For Go and Rust, we rebuilt the same five routes, the same table and the same seed data with each framework's own tools, and checked that the CPU route returns the same hash and sum in all three languages.

| Item | Value |
|---|---|
| Machine | One cloud VM, 4 vCPU Intel Xeon at 2.1 GHz, Docker 29 |
| Runtime under test | Pinned to CPUs 0 and 1, 2 GB memory cap, one runtime at a time |
| Load generator | wrk, pinned to CPUs 2 and 3, 50 connections, 2 threads |
| PHP | 8.3, OPcache on, JIT off, 4 workers in every PHP runtime |
| Laravel | 13.46, production mode, `php artisan optimize`, array cache and sessions |
| Octane | 2.27 on Swoole, RoadRunner 2025.1 and FrankenPHP 1.14 |
| Laravel Go | 0.3 beta on Go 1.27 |
| Laravel Rust | 0.3 beta on Rust 1.99 |
| Run | 5-second warm-up, then 15 seconds per route, once per runtime |

## Results

![Bar chart of requests per second on a log scale for five routes and six runtimes. Plain text: PHP-FPM 762, Octane Swoole 1,723, Octane RoadRunner 1,188, Octane FrankenPHP 1,820, Laravel Go 39,301, Laravel Rust 70,361. JSON: 750, 1,610, 1,211, 1,557, 22,162 and 36,603. Database: 362, 556, 495, 483, 4,659 and 8,421. View: 702, 1,409, 1,123, 1,421, 11,061 and 19,807. CPU loop: 420, 605, 536, 539, 1,388 and 2,796](/images/blog/laravel-fpm-octane-go-rust-benchmark/throughput.webp)

The chart uses a log scale, because Rust's plain-text number is 92 times PHP-FPM's. On a normal scale, the four PHP bars would be too short to read. Every request in all 30 runs succeeded.

**Octane against PHP-FPM.** Swoole and FrankenPHP gave 2.0x to 2.4x on the plain text, JSON and view routes, and RoadRunner 1.6x. On the database route Octane gave 1.3x to 1.5x, and on the CPU loop 1.3x to 1.4x. The gain is the cost of booting Laravel on every request, and you get it back without touching your code.

**Laravel Go and Laravel Rust against Octane.** This is the comparison that matters if you already run Octane. We took the fastest Octane server on each route:

| Route | Best Octane | Laravel Go | Laravel Rust |
|---|---|---|---|
| Plain text | 1,820 | 22x | 39x |
| JSON | 1,610 | 14x | 23x |
| Database | 556 | 8.4x | 15x |
| View | 1,421 | 7.8x | 14x |
| CPU loop | 605 | 2.3x | 4.6x |

The more real work a route does, the smaller the lead. On plain text, PHP spends almost all its time in the framework, and a compiled binary barely notices the same job. On the CPU loop, the hashing itself dominates, and the gap falls to a few times.

Latency tells a second story.

![Two charts of latency in milliseconds, showing p50, p95 and p99 for each runtime. Database route, p50 and p99: PHP-FPM 136 and 168, Octane Swoole 87 and 124, Octane RoadRunner 99 and 130, Octane FrankenPHP 102 and 131, Laravel Go 10 and 51, Laravel Rust 5.8 and 12. CPU loop route: PHP-FPM 117 and 160, Octane Swoole 80 and 121, Octane RoadRunner 92 and 115, Octane FrankenPHP 92 and 119, Laravel Go 34 and 184, Laravel Rust 18 and 32](/images/blog/laravel-fpm-octane-go-rust-benchmark/latency.webp)

Laravel Rust kept its slowest requests close to its typical ones on every route. Laravel Go did not. On the CPU loop, its median was 34 ms but its p99 was 184 ms, slower than PHP-FPM's p99 on the same route, even though Go served more than three times as many requests. We did not profile the cause, so we can tell you what happened, not why.

Speed is only half of it. Memory is the cost side.

![Bar chart of memory held after the load test. Laravel Go 16 MB, Laravel Rust 28 MB, PHP-FPM 51 MB plus 8 MB for nginx, Octane FrankenPHP 282 MB, Octane Swoole 370 MB and Octane RoadRunner 417 MB](/images/blog/laravel-fpm-octane-go-rust-benchmark/memory.webp)

Octane's long-lived workers held 5 to 7 times the memory of PHP-FPM with nginx. On a small server, that can decide how many workers you can afford. Laravel Go and Laravel Rust used less memory than PHP-FPM and still served far more requests.

## How this compares with other published numbers

Other benchmarks agree on the direction. They disagree on the size of the gap, mostly because of how PHP was set up and how much each route did.

| Source | Setup | Result |
|---|---|---|
| [Laravel's own benchmark](https://laravel.com/blog/laravel-rust-benchmark), 1 Dec 2026 | Laravel Cloud, MySQL on its own instance, k6 ramping to 2,000 req/s, best 10-second window | PHP 97, Laravel Go 1,294, Laravel Rust 1,774 req/s, which is the 18x |
| The same post, steady load | 50 req/s for 5 minutes | Median latency 78, 58 and 62 ms; peak CPU 52.4%, 7.2% and 4.2% |
| [Roberto Gallea's first look](https://robertogallea.com/posts/development/laravel-for-rust-and-go-first-look) | 1 CPU, oha, 10 connections, Go and Rust 0.1 releases, a real app; PHP reads SQLite while Go and Rust hold the data in memory | Home page: tuned PHP-FPM 108, Octane FrankenPHP 128, Laravel Go 3,048, Laravel Rust 4,531 req/s |
| Our run | 2 CPUs, wrk, 50 connections, Go and Rust 0.3, synthetic routes | Rust 23x PHP-FPM and 15x Octane on the database route |

Three things explain most of the spread:

- **The baseline.** Laravel's post does not say whether its PHP app ran on PHP-FPM or Octane, and PHP-FPM against Octane alone is a 2x difference in our data. Always check which PHP a headline is measured against.
- **Where the time goes.** A network database, a real template or a lock pulls every runtime toward the speed of the slowest shared part. Our SQLite file sits on local disk, which flatters the fast runtimes.
- **The load model.** Laravel measured at overload, where PHP queues; at a steady 50 req/s, all three had similar median latency and the real difference was CPU. A ramp to failure and a fixed-concurrency test answer different questions.

On our database route, Laravel Rust ran at 15x Octane and 23x PHP-FPM, either side of Laravel's 18x. Our plain-text gap is much wider, which is what you would expect from a route that does almost nothing but run the framework.

## Before you quote these numbers

- **One run, one machine.** Each number comes from a single 15-second run on a 4 vCPU cloud VM, not dedicated hardware. We did not repeat runs or report a median of several.
- **The load generator may be the limit for Rust's plain text.** At 70,000 req/s, wrk on two CPUs was probably close to its own ceiling. Read that number as "at least".
- **Synthetic routes and local SQLite.** Real apps spend more time waiting on networks and databases, which narrows every gap above.
- **Different worker models.** Every PHP runtime had 4 workers. Laravel Go and Laravel Rust have no worker setting; they used both CPUs with threads. Other PHP worker counts would give somewhat different results.
- **Not identical code.** Blade, Go's `html/template` and Rust's minijinja render the same markup through different engines. The CPU route uses each language's own random number generator for its shuffle.
- **Betas.** Laravel Go and Laravel Rust are at 0.3. Both their speed and their APIs will change before a stable release.
- **wrk is a closed-loop tool.** Its latency figures understate queueing when the server slows down, so use them to compare runtimes, not as response-time targets. We explained why in our [Kong and APISIX benchmark](/resources/articles/kong-vs-apisix-benchmark-on-dedicated-servers/).
- **Memory is one `docker stats` sample** per runtime, taken after load.

These are our numbers, on our VM, with our routes. Your app will give different results.

## What this means for a Laravel team

1. **Try Octane first.** It roughly doubles throughput on light routes with the code you already have. Budget for the extra memory, and test for state that leaks between requests.
2. **Pick Swoole or FrankenPHP.** They were close here, with Swoole a little ahead on the heavier routes. FrankenPHP is the simpler deploy; Swoole has the longer track record.
3. **If your app is database-bound, fix the database first.** Octane added only 1.3x to 1.5x on our database route. Queries, indexes and caching usually hide more time than the runtime does, as we found when [tuning a small server for traffic](/resources/articles/tuning-a-small-server-for-traffic/).
4. **Treat Laravel Go and Laravel Rust as a rewrite decision,** not a runtime switch. The speed is real. So are the costs: a new language for your team, a beta API and far fewer packages.
5. **Start small with Go or Rust.** A hot, narrow service such as a webhook receiver, an ingest endpoint or a queue worker is a good first candidate. Keep the main app in PHP until the frameworks reach a stable release.
6. **Measure your own routes.** Published gaps run from Laravel's 18x to about 40x in Gallea's test, and ours run from 4.6x to 92x depending on the route, each for good reasons. Two or three of your real endpoints on your own hardware will tell you more than any headline, ours included.

If you want help moving a Laravel app to Octane, or a second pair of eyes on a performance problem, [talk to us](/contact/).
