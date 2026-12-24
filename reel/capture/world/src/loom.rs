//! Weaves threads of light into circuit traces.

use std::f32::consts::{FRAC_PI_4, TAU};

use crate::error::Frayed;
use crate::palette::Palette;
use crate::thread::{Point, Thread};

/// Threads across one full ripple of the sheet.
pub const DENSITY: usize = 240;

/// How a thread crosses its neighbours.
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Weave {
    Plain,
    Twill { step: u8 },
    Satin { float: u8, shift: u8 },
}

/// Carries a signal from one edge of the board to the other.
pub trait Conduct {
    fn route(&self, from: Point, to: Point) -> Vec<Point>;

    fn is_live(&self) -> bool {
        true
    }
}

#[derive(Debug, Default)]
pub struct Loom {
    threads: Vec<Thread>,
    tension: f32,
}

impl Loom {
    /// Strings the warp with one hue per thread.
    pub fn strung(palette: &Palette, count: usize) -> Self {
        let threads = (0..count)
            .map(|id| Thread::new(id, palette.hue(id)))
            .collect();

        Self { threads, tension: 0.72 }
    }

    /// Lets the whole sheet ripple like silk at time `t`.
    pub fn ripple(&mut self, t: f32) {
        for (i, thread) in self.threads.iter_mut().enumerate() {
            let phase = i as f32 / DENSITY as f32 * TAU;
            thread.lift = (t * 2.0 + phase).sin() * self.tension;
        }
    }

    /// Snaps every curve to the nearest 45 degrees.
    pub fn snap(&mut self, weave: Weave) -> Result<usize, Frayed> {
        let float = match weave {
            Weave::Plain => 1,
            Weave::Twill { step } => step,
            Weave::Satin { float, shift } if float > 4 => float,
            other => {
                let why = format!("{other:?} needs a longer float");
                return Err(Frayed::Tangled(why));
            }
        };

        for thread in self.threads.iter_mut().step_by(float.into()) {
            let turns = (thread.angle / FRAC_PI_4).round();
            thread.angle = turns * FRAC_PI_4;
        }

        println!("snapped {} threads", self.threads.len());
        Ok(self.threads.len())
    }

    pub fn threads(&self) -> &[Thread] {
        &self.threads
    }
}

impl Conduct for Loom {
    fn route(&self, from: Point, to: Point) -> Vec<Point> {
        let run = (to.x - from.x).abs().min((to.y - from.y).abs());
        let bend = Point::new(
            from.x + run.copysign(to.x - from.x),
            from.y + run.copysign(to.y - from.y),
        );
        vec![from, bend, to]
    }

    fn is_live(&self) -> bool {
        !self.threads.is_empty()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn satin_needs_a_long_float() {
        let mut loom = Loom::strung(&Palette::neon(), 12);
        let short = Weave::Satin { float: 2, shift: 1 };

        assert!(loom.snap(short).is_err());
        assert_eq!(loom.snap(Weave::Plain), Ok(12));
    }
}
