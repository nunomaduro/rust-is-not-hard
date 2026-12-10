import EditorialBackLink from '../../components/EditorialBackLink';
import EditorialPage from '../../components/EditorialPage';
import { formatEpisodeNumber, type EpisodeSummary } from '../../episodes';

interface Props {
    episode: EpisodeSummary & {
        publishedOn: string;
        durationSeconds: number;
        youtubeVideoId: string;
        overview: string;
        chapters: { seconds: number; title: string }[];
    };
    transcript: { seconds: number; text: string }[];
}

const publicationDate = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });

function formatTime(totalSeconds: number) {
    return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, '0')}`;
}

export default function Show({ episode, transcript }: Props) {
    const minutes = Math.floor(episode.durationSeconds / 60);
    const seconds = episode.durationSeconds % 60;

    return (
        <EditorialPage inner>
            <EditorialBackLink />

            <article className="editorial-article">
                <header>
                    <p className="editorial-eyebrow">
                        <span className="editorial-marker" aria-hidden="true" />
                        Episode {formatEpisodeNumber(episode.number)}
                    </p>
                    <h1 className="editorial-title">{episode.title}</h1>
                    <dl className="episode-metadata">
                        <div>
                            <dt>Published</dt>
                            <dd>
                                <time dateTime={episode.publishedOn}>
                                    {publicationDate.format(new Date(episode.publishedOn))}
                                </time>
                            </dd>
                        </div>
                        <div>
                            <dt>Duration</dt>
                            <dd>
                                <time dateTime={`PT${minutes}M${seconds}S`}>{formatTime(episode.durationSeconds)}</time>
                            </dd>
                        </div>
                    </dl>
                </header>

                <div className="editorial-media">
                    <iframe
                        className="episode-player"
                        src={`https://www.youtube-nocookie.com/embed/${episode.youtubeVideoId}?autoplay=0`}
                        title={`Video: ${episode.title}`}
                        referrerPolicy="strict-origin-when-cross-origin"
                        allow="encrypted-media; picture-in-picture"
                        allowFullScreen
                    />
                </div>

                <section className="episode-section" aria-labelledby="about-episode">
                    <h2 id="about-episode">About this episode</h2>
                    <p>{episode.overview}</p>
                </section>

                {episode.chapters.length > 0 && (
                    <section className="episode-section" aria-labelledby="episode-chapters">
                        <h2 id="episode-chapters">Chapters</h2>
                        <p>Chapter links open the video at that time on YouTube.</p>
                        <ol className="chapter-list" role="list">
                            {episode.chapters.map((chapter) => (
                                <li key={chapter.seconds}>
                                    <a
                                        href={`https://www.youtube.com/watch?v=${episode.youtubeVideoId}&t=${chapter.seconds}s`}
                                    >
                                        <span className="chapter-time">{formatTime(chapter.seconds)}</span>
                                        <span>{chapter.title}</span>
                                    </a>
                                </li>
                            ))}
                        </ol>
                    </section>
                )}

                {transcript.length > 0 && (
                    <details className="episode-section episode-transcript">
                        <summary>Transcript</summary>
                        <p>Auto-generated English captions from YouTube. They may contain errors.</p>
                        <div className="transcript-paragraphs">
                            {transcript.map((paragraph) => (
                                <p key={paragraph.seconds}>
                                    <time className="chapter-time" dateTime={`PT${paragraph.seconds}S`}>
                                        {formatTime(paragraph.seconds)}
                                    </time>
                                    {paragraph.text}
                                </p>
                            ))}
                        </div>
                    </details>
                )}
            </article>
        </EditorialPage>
    );
}
