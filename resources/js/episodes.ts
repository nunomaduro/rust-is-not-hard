export interface EpisodeSummary {
    number: number;
    slug: string;
    title: string;
    youtubeVideoId: string;
}

export function episodeThumbnail(youtubeVideoId: string, quality: 'mqdefault' | 'hqdefault' = 'mqdefault') {
    return `https://i.ytimg.com/vi/${youtubeVideoId}/${quality}.jpg`;
}

export function formatEpisodeNumber(number: number) {
    return String(number).padStart(2, '0');
}
