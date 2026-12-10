use laravel::testing::prelude::*;

#[laravel::test]
async fn direct_visits_render_page_specific_metadata_in_the_document_head(app: Application) {
    app.get("/")
        .await
        .assert_ok()
        .assert_header_contains("content-type", "text/html")
        .assert_head()
        .title("rust-is-not-hard.com")
        .meta("description", "Learn Rust one episode at a time.")
        .link("icon", "/mark.svg");

    app.get("/episodes/getting-started")
        .await
        .assert_ok()
        .assert_header_contains("content-type", "text/html")
        .assert_head()
        .title("Getting Started · rust-is-not-hard.com");
}

#[laravel::test]
async fn the_index_lists_the_verified_episodes_newest_first_with_their_videos(app: Application) {
    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Episodes/Index")
        .equals("name", "rust-is-not-hard.com")
        .equals("head.0", r#"<title data-inertia="title">rust-is-not-hard.com</title>"#)
        .equals(
            "episodes",
            json!([
                {
                    "number": 3,
                    "slug": "option-vs-result",
                    "title": "Option vs Result (No Null, No Exceptions)",
                    "youtubeVideoId": "thh2gdJhJc8"
                },
                {
                    "number": 2,
                    "slug": "variables-types-functions-and-more",
                    "title": "Variables, Types, Functions, and More",
                    "youtubeVideoId": "veEooZqB_7Y"
                },
                {
                    "number": 1,
                    "slug": "getting-started",
                    "title": "Getting Started",
                    "youtubeVideoId": "gPAF3wOzv_Y"
                }
            ]),
        );
}

#[laravel::test]
async fn each_episode_has_its_own_verified_details_and_video(app: Application) {
    for (number, slug, title, date, duration, youtube_video_id) in [
        (
            1,
            "getting-started",
            "Getting Started",
            "2026-07-13",
            407,
            "gPAF3wOzv_Y",
        ),
        (
            2,
            "variables-types-functions-and-more",
            "Variables, Types, Functions, and More",
            "2026-12-07",
            756,
            "veEooZqB_7Y",
        ),
        (
            3,
            "option-vs-result",
            "Option vs Result (No Null, No Exceptions)",
            "2026-12-09",
            448,
            "thh2gdJhJc8",
        ),
    ] {
        app.get(format!("/episodes/{slug}"))
            .await
            .assert_ok()
            .assert_inertia()
            .component("Episodes/Show")
            .equals(
                "head.0",
                format!(r#"<title data-inertia="title">{title} · rust-is-not-hard.com</title>"#),
            )
            .equals("episode.number", number)
            .equals("episode.slug", slug)
            .equals("episode.title", title)
            .equals("episode.publishedOn", date)
            .equals("episode.durationSeconds", duration)
            .equals("episode.youtubeVideoId", youtube_video_id);
    }
}

#[laravel::test]
async fn episode_notes_include_only_published_chapters_and_the_matching_transcript(app: Application) {
    for (slug, chapter_count, transcript_count, final_cue) in [
        ("getting-started", 0, 13, 398),
        ("variables-types-functions-and-more", 16, 22, 727),
        ("option-vs-result", 4, 13, 416),
    ] {
        app.get(format!("/episodes/{slug}"))
            .await
            .assert_ok()
            .assert_inertia()
            .has("episode.overview")
            .has_count("episode.chapters", chapter_count)
            .has_count("transcript", transcript_count)
            .equals("transcript.0.seconds", 0)
            .equals(&format!("transcript.{}.seconds", transcript_count - 1), final_cue);
    }

    app.get("/episodes/option-vs-result").await.assert_inertia().equals(
        "episode.chapters",
        json!([
            {"seconds": 0, "title": "Intro"},
            {"seconds": 51, "title": "Option type"},
            {"seconds": 216, "title": "Result return type"},
            {"seconds": 391, "title": "Rust is so safe"}
        ]),
    );
}

#[laravel::test]
async fn an_unknown_episode_returns_the_site_error_page(app: Application) {
    app.get("/episodes/does-not-exist")
        .await
        .assert_not_found()
        .assert_inertia()
        .component("Error")
        .equals(
            "head.0",
            r#"<title data-inertia="title">Not Found · rust-is-not-hard.com</title>"#,
        )
        .equals("error.status", 404);
}

#[laravel::test]
async fn an_inertia_visit_to_an_unknown_non_episode_route_returns_the_site_error_page(app: Application) {
    let landing_page = app.get("/").await.assert_ok().assert_inertia();
    let response = app
        .get("/does-not-exist")
        .header("X-Inertia", "true")
        .header("X-Inertia-Version", &landing_page.page().version)
        .await;

    response
        .assert_not_found()
        .assert_header("x-inertia", "true")
        .assert_inertia()
        .component("Error")
        .equals("error.status", 404);
    response.assert_head().title("Not Found · rust-is-not-hard.com");
}
