import EditorialBackLink from '../components/EditorialBackLink';
import EditorialPage from '../components/EditorialPage';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    const notFound = error.status === 404;

    return (
        <EditorialPage inner>
            <EditorialBackLink />

            <div className="editorial-article">
                <p className="editorial-eyebrow">
                    <span className="editorial-marker" aria-hidden="true" />
                    Error {error.status}
                </p>
                <h1 className="editorial-title">{notFound ? 'Page not found' : error.message}</h1>
                {notFound && <p className="editorial-note">This address doesn’t match an episode or page.</p>}
            </div>
        </EditorialPage>
    );
}
