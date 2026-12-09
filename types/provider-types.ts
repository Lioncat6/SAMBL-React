import { ArtistIncludes, IArtist, IBrowseReleasesResult, ICoversInfo, IRecording, IRecordingList, IRelation, IRelease, IReleaseList, IUrl, IUrlLookupResult, RecordingIncludes, RelationsIncludes, ReleaseIncludes, UrlIncludes } from "musicbrainz-api";
import { CacheOptions } from "../utils/cache";
import { AggregatedAlbum } from "./aggregated-types";
import { ReleaseLanguage, ReleaseScript } from "../utils/scriptAndLanguage";

export type ProviderNamespace = FullProviderNamespace | "musixmatch";

export type FullProviderNamespace = "spotify" | "tidal" | "deezer" | "musicbrainz" | "soundcloud" | "bandcamp" | "applemusic" | "naver" | "qobuz" | "discogs" | "volumo" | "youtube";

export type ObjectType = "partialArtist" | "artist" | "album" | "track" | "label"

/** Incomplete Format List */
export type MediumFormat = "Digital Media" | "CD" | "Vinyl" | "Cassette"

export class GenericObject {
    provider: ProviderNamespace;
    id: string | null;
    name: string;
    url: ExternalUrlData | null;
    type: ObjectType
    /**
     * Indicates if the source for the object considers it a different type.
     * For example:
     *   - A bandcamp single track as an album
     */
    sourceType?: ObjectType
    /**
     * Either pulled from the object source or when matched during aggregation
     */
    mbid?: string | null;
    /**
     * Messages to display in the SAMBL client
     */
    messages?: SAMBLMessage[]
}

export type MessageType = "warning" | "error" | "info";

export interface SAMBLMessage {
    provider: ProviderNamespace;
    type: MessageType;
    text: string;
}

export class ImageObject extends GenericObject {
    imageUrl: string | null;
    imageUrlSmall: string | null;
}

export class CommonExtends {
    comment?: string | null;
    externalUrls?: string[] | null;
    extraInfo?: { [key: string]: any };
}

export type FullBaseObject = CommonExtends & ImageObject;

export class PartialArtistObject extends ImageObject {
    name: string
    url: ExternalUrlData;
    id: string;
    provider: ProviderNamespace;
    type: "partialArtist" | "artist";
};

export class ArtistObject extends PartialArtistObject {
    bannerUrl: string | null;
    relevance: string;
    info: string;
    genres: string[] | null;
    followers: number | null;
    popularity: number | null;
    type: "artist";
};

export class ExtendedArtistObject extends ArtistObject {
    aliases: string[] | null;
}

export interface AlbumObject extends FullBaseObject {
    provider: ProviderNamespace;
    id: string;
    name: string;
    url: ExternalUrlData;
    albumArtists: PartialArtistObject[];
    artistNames: string[];
    releaseDate: string | null;
    trackCount: number | null;
    albumType: string | null;
    upc: string | null;
    mediums: MediumObject[];
    labels: LabelObject[] | null;
    copyrights: string[] | null;
    genres: string[] | null;
    type: "album";
    script?: ReleaseScript;
    language?: ReleaseLanguage;
    isVideo?: boolean;
};

export class LabelObject extends GenericObject {
    catalogNumber?: string | null;
}

export type UrlType = 'album' | 'track' | 'artist' | 'label';

export class UrlData {
    type: UrlType | null;
    additionalTypes?: UrlType[]
    id: string | null;
};

export class UrlInfo extends UrlData {
    provider: ProviderNamespace;

}


export class ExternalUrlData {
    url: string;
    urlInfo: UrlInfo | null;
    mbType?: UrlType;
    mbTypes: number[];
    isVideo?: boolean;
}

export class ExternalIdData {
    id: string;
    rawId?: string;
    type?: UrlType;
    unresolved?: boolean;
}

export interface ExtendedAlbumObject extends AlbumObject {
    hasImage: boolean;
    albumArtists: ArtistObject[];
};

export class MediumObject {
    /**
     * Medium format, if unspecified, assumed to be "Digital Media"
     */
    format?: MediumFormat | null;
    name?: string | null;
    tracks: TrackObject[];
    number: number | null;
}

export interface TrackObject extends FullBaseObject {
    provider: ProviderNamespace;
    id: string | null;
    name: string;
    url: ExternalUrlData | null;
    trackArtists: PartialArtistObject[];
    artistNames: string[];
    albumName: string | null;
    releaseDate: string | null;
    trackNumber: number | null;
    /**
     * Track duration in ms
     */
    duration: number | null;
    isrcs: string[];
    type: "track";
    isVideo?: boolean;
};

export class PagingData {
    count: number | null;
    current: string | number | null;
    next: string | null;
    max?: number | null;
}

export class RawAlbumData extends PagingData {
    albums: any[];
};

export class AlbumData extends PagingData {
    albums: AlbumObject[];
};

export class ExtendedAlbumData extends PagingData {
    albums: ExtendedAlbumObject[];
}

export class UrlMBIDDict {
    [key: string]: string | undefined;
}

export type IdMBIDDict = UrlMBIDDict;

export type DataAvailability = "always" | "sometimes" | "never"
export type AlbumDataPresence = "always" | "onAlbumRefresh" | "never"
export type TracKDataPresence = AlbumDataPresence | "onTrackRefresh"
export class Capabilities {
    isrcs?: {
        availability: DataAvailability
        presence: TracKDataPresence
    }
    upcs?: {
        availability: DataAvailability
        presence: AlbumDataPresence
    }
}
export class ProviderConfig {
    capabilities: Capabilities
    default?: boolean;
}

export class Provider {
    namespace: ProviderNamespace;
    config?: ProviderConfig;
}

export class RegexArtistUrlQuery {
    fullQuery: RegExp["source"]
    idQueries: { [key: string]: RegExp["source"] }
    urlQueries: { [key: string]: RegExp["source"] }
}

export class FullProvider extends Provider {
    getTrackByISRC?: (isrc: string, options?: CacheOptions) => Promise<TrackObject[] | null>;
    getAlbumByUPC?: (upc: string, options?: CacheOptions) => Promise<AlbumObject[] | null>;
    searchByArtistName: (query: string, options?: CacheOptions) => Promise<any | null>;
    getAlbumById: (id: string, options?: CacheOptions) => Promise<any | null>;
    getTrackById?: (id: string, options?: CacheOptions) => Promise<any | null>;
    getArtistById: (id: string, options?: CacheOptions) => Promise<any | null>;
    getArtistAlbums: (id: string, offset?: string | number, limit?: number, options?: CacheOptions) => Promise<any | null>;
    formatArtistSearchData: (rawData: any) => any[];
    formatArtistLookupData: (rawData: any) => any;
    formatArtistObject: (artist: any) => ArtistObject;
    formatPartialArtistObject: (artist: any) => PartialArtistObject;
    formatAlbumGetData: (rawData: any) => RawAlbumData;
    formatAlbumObject: (album: any) => AlbumObject;
    formatTrackObject: (track: any) => TrackObject;
    parseUrl: (url: string) => UrlData | null;
    createUrl: (urlType: UrlType, providerId: string, mbTypes?: number[]) => ExternalUrlData;
    buildUrlSearchQuery?: (type: UrlType, urls: string[]) => RegexArtistUrlQuery | null;
}

export type PartialProvider = Partial<FullProvider> & Provider;

export type ProviderCapability = (keyof PartialProvider);

export type ProviderWithCapabilities<T extends ProviderCapability[]> = Omit<PartialProvider, T[number]> & Required<Pick<PartialProvider, T[number]>>;

type KeysWithKey<T, K extends PropertyKey> = {
    [P in keyof T]: K extends keyof NonNullable<T[P]> ? P : never
}[keyof T];

export type IRelationType = KeysWithKey<IRelation, "id">

export class MusicBrainzProvider extends FullProvider {
    override getTrackByISRC: (isrc: string, options?: CacheOptions) => Promise<TrackObject[] | null>;
    override getAlbumByUPC: (upc: string, options?: CacheOptions) => Promise<ExtendedAlbumObject[] | null>;
    override formatAlbumObject: (album: any) => ExtendedAlbumObject;
    getAlbumByMBID: (id: string, inc: ReleaseIncludes[], options?: CacheOptions) => Promise<IRelease | null>;
    getTrackByMBID: (id: string, inc: RecordingIncludes[], options?: CacheOptions) => Promise<IRecording | null>;
    getIdBySpotifyId: (spotifyId: string, options?: CacheOptions) => Promise<string | null>;
    getIdsByExternalUrls: (spotifyUrls: string[], type?: IRelationType, inc?: RelationsIncludes[], options?: CacheOptions) => Promise<UrlMBIDDict | null>;
    override getArtistAlbums: (id: string, offset?: string | number, limit?: number, options?: CacheOptions) => Promise<IBrowseReleasesResult | null>;
    override formatAlbumGetData: (rawData: any) => ExtendedAlbumData;
    getMBArtistAlbums: (id: string, offset?: string | number, limit?: number, inc?: ReleaseIncludes[], options?: CacheOptions) => Promise<IBrowseReleasesResult | null>;
    getArtistFeaturedAlbums: (id: string, offset?: string | number, limit?: number, inc?: ReleaseIncludes[], options?: CacheOptions) => Promise<IBrowseReleasesResult | null>;
    getCoverByMBID: (mbid: string, options?: CacheOptions) => Promise<ICoversInfo | null>;
    getAlbumsBySourceUrls: {
        (urls: string[], inc?: UrlIncludes[], options?: CacheOptions): Promise<IUrlLookupResult | null>;
        (url: string, inc?: UrlIncludes[], options?: CacheOptions): Promise<IUrl | null>;
    };
    searchForAlbumByArtistAndTitle: (artistName: string, albumTitle: string, options?: CacheOptions) => Promise<IReleaseList | null>;
    getArtistFeaturedReleaseCount: (artistId: string, options?: CacheOptions) => Promise<number | null>;
    getArtistReleaseCount: (artistId: string, options?: CacheOptions) => Promise<number | null>;
    getArtistByUrl: (url: string, inc?: UrlIncludes[], options?: CacheOptions) => Promise<IArtist | null>;
    validateMBID: (mbid: string) => boolean;
    getIdsByUrlQuery: (query: RegexArtistUrlQuery, type?: IRelationType, inc?: RelationsIncludes[], options?: CacheOptions) => Promise<IdMBIDDict | null>;
}
