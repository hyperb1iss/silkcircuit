//! Prints one thread as it ripples.

use silk_loom::{Loom, Palette};

fn main() {
    let mut loom = Loom::strung(&Palette::neon(), 48);
    for frame in 0..24 {
        loom.ripple(frame as f32 / 24.0);
        let thread = &loom.threads()[12];
        let column = (thread.lift * 20.0 + 24.0) as usize;
        println!("{:>column$}", "o");
    }
}
