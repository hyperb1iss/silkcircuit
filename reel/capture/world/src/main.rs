use silk_loom::{Conduct, Fabric, Hue, Loom, Palette, Point, Trace, Weave};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut loom = Loom::strung(&Palette::neon(), 240);
    loom.ripple(0.5);
    loom.snap(Weave::Satin { float: 5, shift: 2 })?;

    let ends = (Point::new(0.0, 3.0), Point::new(96.0, 28.0));
    let trace = Trace::along(&loom, Hue::Function, ends);
    let fabric = Fabric::cut(&loom, vec![trace]);

    println!("live: {}, copper: {:.1}", loom.is_live(), fabric.copper());
    Ok(())
}
