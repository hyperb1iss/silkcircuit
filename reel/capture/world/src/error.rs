//! Everything that can go wrong at the loom.

use std::fmt;

/// A thread that could not finish its run.
#[derive(Debug, Clone, PartialEq)]
pub enum Frayed {
    Slack { thread: usize, lift: f32 },
    Tangled(String),
    OffBoard,
}

impl fmt::Display for Frayed {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Slack { thread, lift } => {
                write!(f, "thread {thread} is slack at {lift:.2}")
            }
            Self::Tangled(why) => write!(f, "tangled: {why}"),
            Self::OffBoard => f.write_str("ran off the board"),
        }
    }
}

impl std::error::Error for Frayed {}
