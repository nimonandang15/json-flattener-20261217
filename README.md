# Nested JSON to dotted CSV, fast

![competition](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)
![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/nimonandang15/json-flattener-20261217/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/nimonandang15/json-flattener-20261217/reward.svg)

Entry for the [Fastest Nested JSON Flattener to Dotted CSV](https://make.fun/c/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) bounty on make.fun.

`main.ts` loads `main.mjs`, which reads the single `.in` file from
`MAKEFUN_INPUT_DIR` (fallback `/input`), parses it once, walks each row
recursively while interning dotted column names in a prototype-free map,
stores flat (column, cell) pairs per row, sorts the columns in JavaScript's
default string order, and emits CSV with LF line ends and quoting only where
a field holds a comma, quote, LF or CR. Wide sparse tables are emitted from
sorted pairs with precomputed comma runs instead of materialising a full
row of empty cells; narrower tables use a dense row joined natively.
Arrays stay compact JSON text, null and missing fields are empty cells,
and empty objects name no column.
