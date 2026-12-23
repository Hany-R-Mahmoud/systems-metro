# L04 fix round

L04-S09 skipped (lead C).

## Applied

- Facts: K404 (fresh copy only), K416 (one refresh at a time, `simplified`), K409 section, S01 point 3, S02 card (K3 and K4 added), S03 point 3, S05 point 3, source `scope` lists, titles and goals of S02, S07, S08.
- Originality: K401, K402, K406, K408, K411, K414, K415, S02 point 4 (now point 3), S08 point 3.

No family, oracle, key or `solve.js` changed: no computed outcome changed. K416's added sentence states what the stampede oracle already did.

## Not applied (gold rules and families stay unchanged, lead's decision)

- Originality K2: "adds the item to the cache and then returns it" is close to Azure Cache-Aside.
- Originality K3: "writes the change to the data store and then invalidates" is close to the same page.
- Originality K4: "in the cache whenever data is written to the database" is close to ElastiCache, Write-through.
- Originality K6: the rule names Redis although it is not about that product.
- Facts S05 point 3: K6 says only that a read counts as a use. The card was cut to match; every `lru-evict` access is a read.
- Facts, `cache-aside` cases with updates and write-through: the family is unchanged, the S02 card now teaches them.
