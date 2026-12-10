import { Link } from '@inertiajs/react';

import EditorialPage from '../../components/EditorialPage';
import { episodeThumbnail, formatEpisodeNumber, type EpisodeSummary } from '../../episodes';

interface Props {
    name: string;
    episodes: EpisodeSummary[];
}

export default function Index({ name, episodes }: Props) {
    return (
        <EditorialPage>
            <header>
                <span className="editorial-marker" aria-hidden="true" />
                <h1 className="editorial-masthead">{name}</h1>
                <p className="editorial-hook">Learn Rust one episode at a time.</p>
            </header>

            <section className="editorial-index" aria-labelledby="episodes-heading">
                <h2 id="episodes-heading">Episodes</h2>
                <ol className="episode-list" role="list" reversed>
                    {episodes.map((episode) => (
                        <li key={episode.slug}>
                            <Link className="episode-row" href={`/episodes/${episode.slug}`}>
                                <span className="episode-number">
                                    <span className="sr-only">Episode </span>
                                    {formatEpisodeNumber(episode.number)}
                                </span>
                                <img
                                    className="episode-thumbnail"
                                    src={episodeThumbnail(episode.youtubeVideoId)}
                                    srcSet={`${episodeThumbnail(episode.youtubeVideoId)} 320w, ${episodeThumbnail(episode.youtubeVideoId, 'hqdefault')} 480w`}
                                    sizes="(min-width: 64rem) 12rem, 22vw"
                                    width={320}
                                    height={180}
                                    alt=""
                                />
                                <span className="episode-title">{episode.title}</span>
                                <svg className="editorial-arrow" viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M2 12h19m-7-7 7 7-7 7" />
                                </svg>
                            </Link>
                        </li>
                    ))}
                </ol>
            </section>
        </EditorialPage>
    );
}
