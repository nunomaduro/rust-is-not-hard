export interface EpisodeSummary {
    number: number;
    slug: string;
    title: string;
}

export function formatEpisodeNumber(number: number) {
    return String(number).padStart(2, '0');
}
