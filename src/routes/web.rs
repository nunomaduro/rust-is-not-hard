use laravel::prelude::*;

use crate::http::handlers::episodes;

pub fn routes(route: &mut Router) {
    route.get("/", episodes::index);
    route.get("/episodes/{slug}", episodes::show);

    route.fallback(async || laravel::abort(404));
}
