//! A routed thread: copper with a color.

use crate::loom::Conduct;
use crate::palette::Hue;
use crate::thread::Point;

/// Narrowest gap that still reads as two lines.
pub const CLEARANCE: f32 = 0.25;

#[derive(Debug, Clone, PartialEq)]
pub struct Trace {
    pub hue: Hue,
    pub points: Vec<Point>,
}

impl Trace {
    /// Routes one trace and drops any corner that does nothing.
    pub fn along<C: Conduct>(path: &C, hue: Hue, ends: (Point, Point)) -> Self {
        let mut points = path.route(ends.0, ends.1);
        points.dedup_by(|a, b| a.distance(*b) < CLEARANCE);

        Self { hue, points }
    }

    /// Total length, measured pad to pad.
    pub fn length(&self) -> f32 {
        self.points
            .windows(2)
            .map(|pair| pair[0].distance(pair[1]))
            .sum()
    }

    /// True when every bend is a multiple of 45 degrees.
    pub fn is_octilinear(&self) -> bool {
        self.points.windows(2).all(|pair| {
            let (dx, dy) = (pair[1].x - pair[0].x, pair[1].y - pair[0].y);
            let straight = dx.abs() < 1e-3 || dy.abs() < 1e-3;
            straight || (dx.abs() - dy.abs()).abs() < 1e-3
        })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::{Loom, Palette};

    #[test]
    fn traces_only_turn_at_45_degrees() {
        let loom = Loom::strung(&Palette::neon(), 1);
        let ends = (Point::new(0.0, 0.0), Point::new(9.0, 4.0));
        let trace = Trace::along(&loom, Hue::Function, ends);

        assert_eq!(trace.points.len(), 3);
        assert!(trace.is_octilinear(), "bent wrong: {trace:?}");
    }
}
