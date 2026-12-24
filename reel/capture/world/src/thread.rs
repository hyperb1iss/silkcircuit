//! One thread, from the edge of the sheet to its pad.

use crate::palette::Hue;

/// A position on the board, in cells.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct Point {
    pub x: f32,
    pub y: f32,
}

impl Point {
    pub const fn new(x: f32, y: f32) -> Self {
        Self { x, y }
    }

    pub fn distance(self, other: Point) -> f32 {
        (self.x - other.x).hypot(self.y - other.y)
    }
}

#[derive(Debug, Clone, PartialEq)]
pub struct Thread {
    pub id: usize,
    pub hue: Hue,
    pub angle: f32,
    pub lift: f32,
}

impl Thread {
    pub fn new(id: usize, hue: Hue) -> Self {
        Self { id, hue, angle: 0.0, lift: 0.0 }
    }

    /// Pulls the thread taut and locks it to the board.
    ///
    /// Lift drops to zero, so a settled thread reads as a flat
    /// trace instead of a strand of silk.
    pub fn settle(&mut self) {
        self.lift = 0.0;
    }

    /// Hands the signal to the thread on the other side of a pad.
    ///
    /// The hue travels with it. The angle stays behind.
    pub fn splice(&mut self, other: &mut Thread) {
        std::mem::swap(&mut self.hue, &mut other.hue);
    }

    /// How brightly the thread catches the light, from 0 to 1.
    pub fn shimmer(&self) -> f32 {
        (1.0 - self.lift.abs()).clamp(0.0, 1.0)
    }
}
