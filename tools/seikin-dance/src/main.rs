use anyhow::Result;

mod analyze_audio;
mod cli;
mod clip;
mod config;
mod draw_history;
mod paint_plate;
mod track_poses;

#[global_allocator]
static ALLOCATOR: mimalloc::MiMalloc = mimalloc::MiMalloc;

fn main() -> Result<()> {
    cli::run()
}
