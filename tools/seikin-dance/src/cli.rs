use std::fs;
use std::path::{Path, PathBuf};

use anyhow::{Result, ensure};
use serde_json::json;

use crate::clip;
use crate::config::{FPS, HEIGHT, WIDTH};
use crate::{analyze_audio, draw_history, paint_plate, track_poses};

const OUT: &str = "out";

fn source(cache: &Path) -> Result<PathBuf> {
    let path = std::env::args()
        .nth(1)
        .map_or_else(|| cache.join("source.mp4"), PathBuf::from);
    ensure!(
        path.exists(),
        "元の動画が無い。ファイルを引数で渡すか {} に置く",
        path.display()
    );
    Ok(path)
}

pub fn run() -> Result<()> {
    let root = Path::new(env!("CARGO_MANIFEST_DIR"));
    let cache = root.join(".cache");
    fs::create_dir_all(&cache)?;
    let source = source(&cache)?;
    let out = root.join(OUT);
    fs::create_dir_all(&out)?;

    let clip = clip::read_frames(&source)?;
    let poses = track_poses::cached(root, &source, &clip)?;
    let background = paint_plate::plate(&clip, &poses.masks);
    clip::encode(&clip, &poses.masks, &background, &out.join("dance.mp4"))?;
    fs::write(
        out.join("history.jpg"),
        draw_history::history(&clip, &poses.masks)?,
    )?;
    let sound = analyze_audio::analyze(&source, clip.count)?;
    let track = json!({
        "fps": FPS,
        "width": WIDTH,
        "height": HEIGHT,
        "frames": poses.marks,
        "audio": sound.levels,
        "beats": sound.beats,
    });
    fs::write(out.join("track.json"), serde_json::to_string(&track)?)?;
    Ok(())
}
