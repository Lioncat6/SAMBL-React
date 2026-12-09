import { UrlWithParsedQuery } from "node:url";
import { UrlParser } from "../../types/component-types";
import { FullProviderNamespace, ProviderNamespace, UrlInfo, UrlType } from "../../types/provider-types";
import applemusic from "./applemusic";
import bandcamp from "./bandcamp";
import deezer from "./deezer"
import discogs from "./discogs";
import musicbrainz from "./musicbrainz";
import musixmatch from "./musixmatch";
import naver from "./naver";
import qobuz from "./qobuz";
import soundcloud from "./soundcloud";
import spotify from "./spotify";
import tidal from "./tidal";
import volumo from "./volumo";
import youtube from "./youtube";

const parserList: Record<ProviderNamespace, UrlParser> ={
    "applemusic": applemusic,
    "bandcamp" : bandcamp,
    "deezer": deezer,
    "musicbrainz": musicbrainz,
    "soundcloud" : soundcloud,
    "tidal": tidal,
    "spotify": spotify,
    "musixmatch": musixmatch,
    "naver": naver,
    "qobuz": qobuz,
    "discogs": discogs,
    "volumo": volumo,
    "youtube": youtube
}

function getParser(provider: ProviderNamespace): UrlParser {
    return parserList[provider]
}

/**
 * Extracts provider information from a given URL.
 *
 * @param {string} url - The URL to parse for provider information.
 * @returns {object|null} An object containing the provider, id, and type if matched, otherwise null.
 */
function getUrlInfo(url: string): UrlInfo | null {
    let urlInfo: UrlInfo | null = null;
    for (const [provider, urlParser] of Object.entries(parserList) as [ProviderNamespace, UrlParser][]) {
        const match = urlParser.parseUrl(url);
        if (match) {
            urlInfo = {
                provider,
                id: match.id,
                type: match.type
            };
        }
    }
    return urlInfo;
} 

/**
 * Validates regex parsed types from URLs
 * @param {string} urlType Regex Parsed type to validate
 * @returns {URLType} Valid URLType or null
 */
function validateType(urlType: string): UrlType | null {
    const validTypes: UrlType[] = ['album', 'artist', 'label', 'track'];
    return validTypes.includes(urlType as UrlType) ? urlType as UrlType : null;
}

const parsers = {
    getParser,
    getUrlInfo,
    validateType
}

export default parsers