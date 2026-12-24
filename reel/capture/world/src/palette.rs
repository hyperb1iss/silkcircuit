//! One palette for the whole sheet.

/// The job a color does, never the color itself.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Hue {
    Keyword,
    Function,
    Text,
    Number,
    Type,
}

impl Hue {
    pub const ALL: [Hue; 5] = [
        Hue::Keyword,
        Hue::Function,
        Hue::Text,
        Hue::Number,
        Hue::Type,
    ];

    /// The hex value in the neon variant.
    pub fn hex(self) -> &'static str {
        match self {
            Hue::Keyword => "#e135ff",
            Hue::Function => "#80ffea",
            Hue::Text => "#ff99ff",
            Hue::Number => "#ff6ac1",
            Hue::Type => "#f1fa8c",
        }
    }
}

#[derive(Debug, Clone, Default, PartialEq)]
pub struct Palette {
    order: Vec<Hue>,
}

impl Palette {
    pub fn neon() -> Self {
        Self { order: Hue::ALL.to_vec() }
    }

    /// Cycles, so neighbouring threads never share a hue.
    pub fn hue(&self, index: usize) -> Hue {
        match self.order.as_slice() {
            [] => Hue::Text,
            order => order[index % order.len()],
        }
    }
}
