//! Finds every trace a lane of its own, so no two signals ever share the same strip of copper.

use std::collections::{BTreeMap, HashSet};

use crate::{Conduct, Frayed, Hue, Point, Trace, trace::CLEARANCE};

/// The board, in cells: wide enough for a full terminal, tall enough for the status line below it.
const BOARD: Point = Point::new(120.0, 34.0);

#[derive(Debug, Default)]
pub struct Router {
    lanes: BTreeMap<i32, Vec<Trace>>,
    taken: HashSet<(i32, i32)>,
}

impl Router {
    /// Routes `ends` through the first free lane at or below the one it asked for, one signal at a time.
    pub fn connect<C: Conduct>(&mut self, path: &C, hue: Hue, ends: (Point, Point)) -> Result<&Trace, Frayed> {
        if !path.is_live() || ends.0.x < 0.0 || ends.1.x > BOARD.x || ends.0.y.max(ends.1.y) > BOARD.y {
            return Err(Frayed::OffBoard);
        }

        let wanted = (ends.0.y / CLEARANCE).round() as i32;
        let lane = (wanted..wanted + 128).find(|lane| !self.lanes.contains_key(lane)).ok_or(Frayed::OffBoard)?;
        let trace = Trace::along(path, hue, ends);

        if !trace.is_octilinear() {
            return Err(Frayed::Tangled(format!("lane {lane} bends off the grid after {:.1} cells", trace.length())));
        }

        self.taken.extend(trace.points.iter().map(|point| (point.x.round() as i32, point.y.round() as i32)));
        Ok(self.lanes.entry(lane).or_default().push_mut(trace))
    }

    /// Lanes in use, from the top edge down.
    pub fn lanes(&self) -> impl Iterator<Item = (i32, usize)> + '_ {
        self.lanes.iter().map(|(lane, traces)| (*lane, traces.len()))
    }

    pub fn is_taken(&self, x: i32, y: i32) -> bool {
        self.taken.contains(&(x, y))
    }
}
