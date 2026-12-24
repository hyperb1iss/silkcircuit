use std::time::Instant;

use silk_loom::{Loom, Palette, Weave};

fn main() {
    let mut loom = Loom::strung(&Palette::neon(), 100_000);
    let start = Instant::now();
    for frame in 0..60 {
        loom.ripple(frame as f32 / 60.0);
    }
    loom.snap(Weave::Plain).expect("a plain weave always holds");
    println!("60 frames in {:?}", start.elapsed());
}
