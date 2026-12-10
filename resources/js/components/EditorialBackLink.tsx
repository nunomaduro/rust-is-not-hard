import { Link } from '@inertiajs/react';

export default function EditorialBackLink() {
    return (
        <Link href="/" className="editorial-back">
            <svg className="editorial-arrow" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M22 12H3m7 7-7-7 7-7" />
            </svg>
            Back to episodes
        </Link>
    );
}
