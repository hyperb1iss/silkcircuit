use silk_loom::{Hue, Loom, Palette, Weave};

#[test]
fn neighbours_never_share_a_hue() {
    let loom = Loom::strung(&Palette::neon(), 240);
    let pairs = loom.threads().windows(2);
    assert!(pairs.clone().all(|pair| pair[0].hue != pair[1].hue));
}

#[test]
fn ripple_stays_within_tension() {
    let mut loom = Loom::strung(&Palette::neon(), 240);
    loom.ripple(1.25);
    assert!(loom.threads().iter().all(|thread| thread.lift.abs() <= 0.72));
}

#[test]
fn plain_weave_touches_every_thread() {
    let mut loom = Loom::strung(&Palette::neon(), 64);
    assert_eq!(loom.snap(Weave::Plain), Ok(64));
}

#[test]
fn keywords_come_first() {
    assert_eq!(Palette::neon().hue(0), Hue::Keyword);
}
