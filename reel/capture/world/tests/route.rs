use silk_loom::{Conduct, Loom, Palette, Point};

fn loom() -> Loom {
    Loom::strung(&Palette::neon(), 8)
}

#[test]
fn starts_and_ends_on_a_pad() {
    let (from, to) = (Point::new(2.0, 1.0), Point::new(40.0, 12.0));
    let path = loom().route(from, to);
    assert_eq!((path[0], path[2]), (from, to));
}

#[test]
fn bends_once() {
    let path = loom().route(Point::default(), Point::new(12.0, 5.0));
    assert_eq!(path[1], Point::new(5.0, 5.0));
}

#[test]
fn an_empty_loom_is_not_live() {
    assert!(!Loom::default().is_live());
}
