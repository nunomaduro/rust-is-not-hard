use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::{Deserialize, Serialize};

pub async fn index() -> Page {
    head::merge(
        Head::new()
            .exact_title("RustIsNotHard.com")
            .description("Learn Rust one episode at a time."),
    );

    let episodes = EPISODES.iter().map(|episode| &episode.summary).collect::<Vec<_>>();

    inertia::render("Episodes/Index", props! { episodes })
}

pub async fn show(Params(slug): Params<String>) -> laravel::Result<Page> {
    let episode = EPISODES
        .iter()
        .find(|episode| episode.summary.slug == slug)
        .ok_or_else(|| laravel::abort(404))?;

    head::merge(Head::new().exact_title(format!("{} · RustIsNotHard.com", episode.summary.title)));

    let transcript = serde_json::from_str::<Vec<TranscriptParagraph>>(episode.transcript)?;

    Ok(inertia::render("Episodes/Show", props! { episode, transcript }))
}

#[derive(Serialize)]
struct EpisodeSummary {
    number: u8,
    slug: &'static str,
    title: &'static str,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct Episode {
    #[serde(flatten)]
    summary: EpisodeSummary,
    published_on: &'static str,
    duration_seconds: u16,
    youtube_video_id: &'static str,
    overview: &'static str,
    chapters: &'static [Chapter],
    #[serde(skip)]
    transcript: &'static str,
}

#[derive(Serialize)]
struct Chapter {
    seconds: u16,
    title: &'static str,
}

#[derive(Deserialize, Serialize)]
struct TranscriptParagraph {
    seconds: u16,
    text: String,
}

const EPISODES: [Episode; 3] = [
    Episode {
        summary: EpisodeSummary {
            number: 3,
            slug: "option-vs-result",
            title: "Option vs Result (No Null, No Exceptions)",
        },
        published_on: "2026-12-09",
        duration_seconds: 448,
        youtube_video_id: "thh2gdJhJc8",
        overview: "This episode compares Option for values that may be absent and Result for recoverable errors.",
        chapters: &[
            chapter(0, "Intro"),
            chapter(51, "Option type"),
            chapter(216, "Result return type"),
            chapter(391, "Rust is so safe"),
        ],
        transcript: include_str!("../../../resources/transcripts/option-vs-result.json"),
    },
    Episode {
        summary: EpisodeSummary {
            number: 2,
            slug: "variables-types-functions-and-more",
            title: "Variables, Types, Functions, and More",
        },
        published_on: "2026-12-07",
        duration_seconds: 756,
        youtube_video_id: "veEooZqB_7Y",
        overview: "This episode covers variables, constants, and common types before moving on to functions, control flow, structs, type inference, and macros.",
        chapters: &[
            chapter(0, "Intro"),
            chapter(37, "Variables"),
            chapter(79, "Constants"),
            chapter(92, "Type of variables"),
            chapter(99, "Numbers"),
            chapter(158, "Booleans"),
            chapter(161, "Strings"),
            chapter(183, "Arrays"),
            chapter(251, "Associative arrays"),
            chapter(328, "Tuples"),
            chapter(381, "Functions"),
            chapter(436, "Control flows"),
            chapter(479, "Structs"),
            chapter(596, "Type inference"),
            chapter(643, "Macros"),
            chapter(694, "Recap"),
        ],
        transcript: include_str!("../../../resources/transcripts/variables-types-functions-and-more.json"),
    },
    Episode {
        summary: EpisodeSummary {
            number: 1,
            slug: "getting-started",
            title: "Getting Started",
        },
        published_on: "2026-07-13",
        duration_seconds: 407,
        youtube_video_id: "gPAF3wOzv_Y",
        overview: "The opening episode of Rust Isn’t Hard, a course for people getting started with Rust.",
        chapters: &[],
        transcript: include_str!("../../../resources/transcripts/getting-started.json"),
    },
];

const fn chapter(seconds: u16, title: &'static str) -> Chapter {
    Chapter { seconds, title }
}
