//! The finished sheet.

use crate::{Loom, Trace};

/// Rows of traces, ready to print.
#[derive(Debug, Default)]
pub struct Fabric {
    pub traces: Vec<Trace>,
    pub live: usize,
}

impl Fabric {
    pub fn cut(loom: &Loom, traces: Vec<Trace>) -> Self {
        Self { traces, live: loom.threads().len() }
    }

    /// Copper on the board, in cells.
    pub fn copper(&self) -> f32 {
        self.traces.iter().map(Trace::length).sum()
    }
}
