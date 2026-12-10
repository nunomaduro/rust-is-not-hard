use laravel::inertia::{self, Props, props};
use laravel::prelude::*;

use crate::app::SITE_NAME;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, _request: &Request) -> laravel::Result<Props> {
        Ok(props! {
            name => SITE_NAME,
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
