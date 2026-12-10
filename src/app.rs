use laravel::foundation::ApplicationBuilder;
use laravel::head::Head;
use laravel::{Application, inertia};

use crate::http::middleware::HandleInertiaRequests;
use crate::routes;

pub(crate) const SITE_NAME: &str = "rust-is-not-hard.com";

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_head(|head, _| {
            head.defaults(Head::new().title_template(format!("%s · {SITE_NAME}")));
        })
        .with_routing(|routing, _| {
            routing.web(routes::web::routes).health("/up");
        })
        .with_middleware(|middleware, _| {
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests));
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
