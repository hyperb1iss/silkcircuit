# silk-loom

Weaves threads of light into circuit traces.

```rust
let mut loom = Loom::strung(&Palette::neon(), 240);
loom.ripple(0.5);
loom.snap(Weave::Satin { float: 5, shift: 2 })?;
```

- `ripple` moves the sheet like silk
- `snap` turns every curve into a 45 degree trace
- `Router` gives each trace a lane of its own
