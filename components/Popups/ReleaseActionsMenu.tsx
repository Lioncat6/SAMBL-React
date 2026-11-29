import { JSX } from "react/jsx-runtime";
import { AlbumStack } from "../../types/aggregated-types";
import Popup from "../Popup";
import styles from "../../styles/popups.module.scss"
import { FaChevronDown, FaChevronRight, FaLink } from "react-icons/fa6";
import albumStack from "../../utils/albumStack";
import { AlbumDetails } from "./TrackMenu";
import { TbPhotoPlus } from "react-icons/tb";
import { FiGlobe } from "react-icons/fi";
import editUrlBuilder from "../../utils/editUrlBuilder";
import { PopupActionButton } from "../buttons";
import clientProviders from "../../utils/clientProviders";
import { SAMBLSettingsContext, useSettings, useSettingsOrDefaults } from "../SettingsContext";
import medium from "../../utils/medium";
import { useState } from "react";
import Notice from "../notices";
import { ReleaseSeedButton } from "../ReleaseSeed";
import { MdAudiotrack, MdDriveFileRenameOutline } from "react-icons/md";

function ReleaseActionsMenu({ close, data, origin }: { close?: () => void, data: AlbumStack, origin: string }) {
    const { settings } = useSettingsOrDefaults();
    const [aggregatedAlbum, sourceAlbum, targetAlbum] = albumStack.unstack(data)
    const { status } = data;
    const isrcSeedUrl = editUrlBuilder.buildISRCEditUrl(data);
    const coverArtAddUrl = aggregatedAlbum.mbid ? `https://${settings.targetBaseUrl}/release/${aggregatedAlbum.mbid}/cover-art` : null;
    const coverArtSeedUrl = editUrlBuilder.buildCoverArtSeedUrl(data, window.location.href, settings.targetBaseUrl);
    const enableCoverArtSeeding = settings.enableCoverArtSeeding;
    const enableBulkUrlImport = settings.enableBulkUrlImport
    // const mediums = aggregatedAlbum.mediums.length > 0 ? aggregatedAlbum.mediums : sourceAlbum?.mediums || [];
    const { mediums } = aggregatedAlbum;
    const tracks = mediums.flatMap(medium => medium.tracks);
    const targetMediums = targetAlbum?.mediums;
    const targetTracks = targetMediums?.flatMap(medium => medium.tracks);
    const tracksAvailable = tracks.length > 0;
    const [tracksExpanded, setTracksExpanded] = useState(false);
    const bulkTrackUrlSeedUrl = editUrlBuilder.buildBulkRecordingUrlSeedUrl(data, settings.targetBaseUrl);
    const notGreen = status != "green";
    const albumAliasSeedURL = (sourceAlbum && targetAlbum && targetAlbum.mbid && (sourceAlbum.name != targetAlbum.name)) ?
        editUrlBuilder.buildAliasSeedUrl(sourceAlbum, 'release', targetAlbum.mbid, settings.targetBaseUrl) :
        null;
    return (
        <>
            <div className={styles.trackBg} style={{ "--background-image": `url(${aggregatedAlbum.imageUrl})` } as React.CSSProperties} ></div>
            <div className={styles.header}>
                {" "}
                <FaLink /> Release Actions{" "}
            </div>
            <div className={styles.content}>
                {/* <AlbumDetails data={data} /> */}
                {notGreen && <Notice.notGreen />}
                {notGreen && <ReleaseSeedButton data={data} origin={origin} type={"urls"} />}
                <PopupActionButton
                    type="link"
                    href={isrcSeedUrl}
                    disabled={!isrcSeedUrl}
                    title={isrcSeedUrl ? `Submit ISRCs from ${sourceAlbum?.provider ? clientProviders.getDisplayName(sourceAlbum?.provider) : 'Unknown'} to ${targetAlbum?.provider ? clientProviders.getDisplayName(targetAlbum?.provider) : 'Unknown'} with MagicISRC` : 'This release has no ISRCs'}
                >
                    <FiGlobe /> Submit ISRCs
                </PopupActionButton>
                <PopupActionButton
                    type="link"
                    disabled={!coverArtAddUrl}
                    href={coverArtAddUrl}
                    title={"Open this release's cover art page"}
                >
                    <TbPhotoPlus /> Add cover art
                </PopupActionButton>
                <PopupActionButton
                    type="link"
                    disabled={!coverArtSeedUrl || !enableCoverArtSeeding}
                    href={enableCoverArtSeeding ? coverArtSeedUrl : undefined}
                    title={enableCoverArtSeeding ? `Seed cover art from ${clientProviders.getDisplayName(aggregatedAlbum.provider)} using MB: Enhanced Cover Art Uploads` : 'Enable cover art seeding in the Configure menu'}
                >
                    {clientProviders.getDisplayIcon(aggregatedAlbum.provider)} Import cover art from {clientProviders.getDisplayName(aggregatedAlbum.provider)}
                </PopupActionButton>
                {albumAliasSeedURL &&
                    <PopupActionButton
                        type="link"
                        href={albumAliasSeedURL}
                    >
                        <MdDriveFileRenameOutline /> Seed Album Alias
                    </PopupActionButton>
                }
                <div className={styles.actionRow}>
                    <PopupActionButton
                        type="button"
                        style="compact"
                        onClick={() => setTracksExpanded(!tracksExpanded)}
                        title={tracksAvailable ? tracksExpanded ? "Collapse" : "Expand" : "Track aggregation failed!"}
                        disabled={!tracksAvailable}
                    >
                        <MdAudiotrack /> Import track data {tracksExpanded ? <FaChevronRight /> : <FaChevronDown />}
                    </PopupActionButton>
                    <PopupActionButton
                        type="link"
                        style="compact"
                        title={enableBulkUrlImport ? "Bulk import track URLs using MusicBrainz: Seed URLs to Release Recordings" : "Enable bulk recording url import in the Configure menu"}
                        href={bulkTrackUrlSeedUrl}
                        disabled={!bulkTrackUrlSeedUrl || !enableBulkUrlImport}
                    >
                        Bulk import track URLs
                    </PopupActionButton>
                </div>
                {tracksExpanded &&
                    <>
                        <br />
                        {tracks.map(track => {
                            const trackUrlSeedUrl = editUrlBuilder.buildRecordingUrlSeedUrl(track, data, settings.targetBaseUrl);
                            const targetTrack = targetTracks?.find((mbTrack) => mbTrack.mbid == track.mbid);
                            const trackAliasSeedURL = (targetTrack && track.mbid && (targetTrack.name != track.name)) ?
                                editUrlBuilder.buildAliasSeedUrl(track, 'recording', track.mbid, settings.targetBaseUrl) :
                                null;
                            console.log(trackAliasSeedURL)
                            return (
                                <div className={styles.miniTrackContainer} key={track.trackNumber}>
                                    <span className={styles.trackNumber}>{track.trackNumber}</span> <span className={styles.miniTrackTitle}>{track.name}</span>
                                    <div className={styles.trackImportButtons}>
                                        <>
                                            {trackAliasSeedURL &&
                                                <div className={styles.linkImportButton}>
                                                    <PopupActionButton
                                                        type="link"
                                                        href={trackAliasSeedURL}
                                                    >
                                                        <MdDriveFileRenameOutline /> Seed Alias
                                                    </PopupActionButton>
                                                </div>
                                            }
                                            {trackUrlSeedUrl &&
                                                <div className={styles.linkImportButton}>
                                                    <PopupActionButton
                                                        type="link"
                                                        href={trackUrlSeedUrl}
                                                    >
                                                        {clientProviders.getDisplayIcon(track.provider)} Seed Urls
                                                    </PopupActionButton>
                                                </div>
                                            }
                                        </>
                                    </div>
                                </div>
                            )

                        })}
                    </>
                }
            </div>
            <div className={styles.actions}>
                <PopupActionButton
                    onClick={() => { close && close() }}
                    type="button"
                >
                    Close
                </PopupActionButton>
            </div>
        </>
    )
}

export default function ReleaseActionsPopup({ data, origin, button, open }: { data: AlbumStack, origin: string, button?: JSX.Element, open?: boolean }) {
    return (
        <Popup button={button} open={open}>
            <ReleaseActionsMenu data={data} origin={origin} />
        </Popup>
    );
}