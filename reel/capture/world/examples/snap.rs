//! Snaps a sheet and prints the hue of every thread.

use silk_loom::{Loom, Palette, Weave};

fn main() -> Result<(), silk_loom::Frayed> {
    let mut loom = Loom::strung(&Palette::neon(), 10);
    loom.snap(Weave::Twill { step: 2 })?;
    for thread in loom.threads() {
        println!("{:>3}  {}", thread.id, thread.hue.hex());
    }
    Ok(())
}
