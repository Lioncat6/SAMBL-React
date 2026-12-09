import { UrlParser } from "../../types/component-types";
import { ExternalUrlData, ProviderNamespace, UrlData, UrlType } from "../../types/provider-types";
import parsers from "./parsers";
const namespace: ProviderNamespace = "deezer";

function parseUrl(url: string): UrlData | null {
    const regex = /(?:www\.)?deezer\.com\/(?:([a-z]{2})\/)?(artist|track|album)\/(\d+)/;
    const match = url.match(regex);
    if (match) {
        return {
            type: parsers.validateType(match[2]),
            id: match[3],
        };
    }
    return null;
}

function createUrl(type: UrlType, id: string, mbTypes?: number[]): ExternalUrlData {
    const mbUrlTypes: Record<UrlType, number[]> = {
        "artist": [194],
        "album": [85],
        "track": [268],
        "label": []
    }
    return {
        url: `https://www.deezer.com/${type}/${id}`,
        urlInfo: {
            type,
            provider: namespace,
            id
        },
        mbTypes: mbTypes || mbUrlTypes[type] 
    };
}

const deezer: UrlParser = {
    parseUrl, 
    createUrl
}

export default deezer;
