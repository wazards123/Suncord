/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2022 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./fixDiscordBadgePadding.css";

import { _getBadges, AddedBadge, addProfileBadge, BadgeListProcessors, BadgePosition, BadgeRarity, BadgeUserArgs, ProfileBadge, removeProfileBadge } from "@api/Badges";
import { Settings } from "@api/Settings";
import ErrorBoundary from "@components/ErrorBoundary";
import { Devs, DevsById } from "@utils/constants";
import { copyWithToast } from "@utils/discord";
import { t } from "@utils/i18n";
import { Logger } from "@utils/Logger";
import { isPluginDev,isSunnycordDeveloper, SunnycordDeveloperIds } from "@utils/misc";
import definePlugin from "@utils/types";
import { ContextMenuApi, Menu, UserStore } from "@webpack/common";

import { CONTRIBUTOR_ICON, DEVELOPER_ICON } from "./badgeArt";
import { openBadgeDetails } from "./BadgeDetails";
import { getProfileBadges, learnBadges, loadLearnedBadges, rememberProfileBadges, requestCatalog } from "./discordBadges";
import { startSupporterBadges, stopSupporterBadges, supporterBadgesOf } from "./supporterBadges";

let DonorBadges = {} as Record<string, Array<Record<"tooltip" | "badge", string>>>;
const withOwner = new WeakMap<object, any>();

function BadgeContextMenu({ badge }: { badge: Omit<ProfileBadge, "id"> & BadgeUserArgs; }) {
    return (
        <Menu.Menu
            navId="vc-badge-context"
            onClose={ContextMenuApi.closeContextMenu}
            aria-label="Badge Options"
        >
            {badge.description && (
                <Menu.MenuItem
                    id="vc-badge-copy-name"
                    label={t("Copy Badge Name")}
                    action={() => copyWithToast(badge.description!)}
                />
            )}
            {badge.iconSrc && (
                <Menu.MenuItem
                    id="vc-badge-copy-link"
                    label={t("Copy Badge Image Link")}
                    action={() => copyWithToast(badge.iconSrc!)}
                />
            )}
        </Menu.Menu>
    );
}

function viewPlugins(userId: string) {
    const user = UserStore.getUser(userId);
    if (!user) return;

    // Required when it's needed: the dialog lists every plugin, and the plugin list loads this file
    const { openContributorModal } = require("@components/settings/tabs/plugins/ContributorModal") as typeof import("@components/settings/tabs/plugins/ContributorModal");
    openContributorModal(user);
}

function sunnycordBadge(id: string, icon: string, title: string, flavor: string, text: () => string, shouldShow: (userId: string) => boolean): ProfileBadge {
    return {
        id,
        position: BadgePosition.START,
        shouldShow: ({ userId }) => !Settings.hideContributorBadge && shouldShow(userId),
        getBadges: () => [{
            id,
            description: t(title),
            title: t(title),
            body: t(flavor),
            rarity: BadgeRarity.CELESTIAL,
            iconSrc: icon,
            details: ({ userId }) => ({
                flavor: t(flavor),
                era: "Sunnycord",
                label: t("Sunnycord Badge"),
                text: text(),
                notice: t("Only people who use Sunnycord can see this badge."),
                action: { text: t("View their plugins"), onClick: () => viewPlugins(userId) }
            })
        }]
    };
}

// Sunnycord developer and contributor badges. Only a handful of people have either, so both rank above Discord's
// rarest
const DeveloperBadge = sunnycordBadge("sunnycord_developer", DEVELOPER_ICON, "Sunnycord Developer", "Makes Sunnycord",
    () => t("Given to the people who make Sunnycord. {count} people have it.", { count: SunnycordDeveloperIds.length }), isSunnycordDeveloper);
const ContributorBadge = sunnycordBadge("sunnycord_contributor", CONTRIBUTOR_ICON, "Sunnycord Contributor", "Helped build Sunnycord",
    () => t("Given to the people who helped build Sunnycord. {count} people have it.", { count: Object.keys(DevsById).length }), isPluginDev);

// Badges people who support Sunnycord picked for themselves, from the list the team approves (see ./supporterBadges)
const SupporterBadge: ProfileBadge = {
    id: "sunnycord_supporter",
    position: BadgePosition.START,
    shouldShow: ({ userId }) => supporterBadgesOf(userId).length > 0,
    getBadges: ({ userId }) => supporterBadgesOf(userId).map((supporter, index) => {
        const badge: ProfileBadge = {
            id: `sunnycord_supporter_${index}`,
            description: supporter.name,
            title: supporter.name,
            body: t("Sunnycord Supporter"),
            rarity: BadgeRarity.EPIC,
            iconSrc: supporter.icon,
            details: {
                flavor: t("Supports Sunnycord"),
                era: "Sunnycord",
                label: t("Sunnycord Badge"),
                text: t("Given to the people who support Sunnycord on Ko-fi. Each one picks their own badge."),
                notice: t("Only people who use Sunnycord can see this badge.")
            }
        };
        badge.onContextMenu = (event, user) => ContextMenuApi.openContextMenu(event, () => <BadgeContextMenu badge={{ ...badge, ...user }} />);
        return badge;
    })
};

export default definePlugin({
    name: "BadgeAPI",
    description: "API to add badges to users",
    authors: [Devs.rootpoi, Devs.kraethis, Devs.ewlle],
    required: true,
    patches: [
        {
            find: "#{intl::PROFILE_USER_BADGES}",
            replacement: [
                {
                    match: /alt:" ","aria-hidden":!0,src:.{0,50}(\i).iconSrc/,
                    replace: "...$1.props,$&"
                },
                // A profile shows six badges and "+N" opens Discord's page, which only lists the badges Discord's
                // servers know: the rest, Sunnycord's among them, were nowhere to be seen
                {
                    match: /(\i)>0&&\(\i\?.{0,400}?onClick:function\(\)\{(?=(?:\i\(\);)?let \i=null!=(\i))/,
                    replace: "$&if($self.openAllBadges($2,$1))return;"
                },
                // Discord's badge pages are always on now: its own badges open their page natively, and a badge it
                // doesn't know (ours) shows its description and icon through the fallback fields
                {
                    match: /(?<=fallbackIconSrc:.{0,50}?)children:(?=.{0,50}?(\i)\.id)/,
                    replace: "children:$1.component?$self.renderBadgeComponent({...$1}):"
                },
                // handle onClick and onContextMenu
                {
                    match: /href:(\i)\.link/,
                    replace: "...$self.getBadgeMouseEventHandlers($1),$&"
                }
            ]
        },
        {
            find: "getLegacyUsername(){",
            replacement: {
                // Keep Discord's list under a new name, add our badges to it, and let plugins reorder or filter the result
                match: /getBadges\(\)\{(.{0,100}?)return\[/,
                replace: "getBadges(){return $self.processBadges(this,this.ecUnprocessedBadges())}ecUnprocessedBadges(){$1return[...$self.getBadges(this),"
            }
        }
    ],

    start() {
        addProfileBadge(DeveloperBadge);
        addProfileBadge(ContributorBadge);
        addProfileBadge(SupporterBadge);
        startSupporterBadges();
        loadLearnedBadges().catch(e => new Logger("BadgeAPI").error("Couldn't load the badges Discord described before", e));
    },

    stop() {
        removeProfileBadge(DeveloperBadge);
        removeProfileBadge(ContributorBadge);
        removeProfileBadge(SupporterBadge);
        stopSupporterBadges();
    },

    flux: {
        // Whatever Discord's servers say about badges is kept, so they read right everywhere afterwards
        BADGE_DIRECTORY_FETCH_SUCCESS({ badges }: { badges: unknown; }) {
            learnBadges(badges);
        },
        BADGE_FETCH_SUCCESS({ badge }: { badge: unknown; }) {
            learnBadges([badge]);
        },
        BADGE_SUMMARY_FETCH_SUCCESS({ badge }: { badge: unknown; }) {
            learnBadges([badge]);
        },
        CONNECTION_OPEN() {
            // The account's own catalog describes every badge it can earn, with each level's rarity
            setTimeout(() => requestCatalog(UserStore.getCurrentUser()?.id), 10_000);
        }
    },

    // for access from the console or other plugins
    get DonorBadges() {
        return DonorBadges;
    },

    set DonorBadges(val: any) {
        DonorBadges = val;
    },

    getBadges(profile: { userId: string; guildId: string; }) {
        if (!profile) return [];

        try {
            return _getBadges(profile);
        } catch (e) {
            new Logger("BadgeAPI#getBadges").error(e);
            return [];
        }
    },

    processBadges(profile: { userId: string; guildId: string; }, badges: any[]) {
        if (!profile) return badges;

        for (const process of BadgeListProcessors) {
            try {
                badges = process(profile, badges) ?? badges;
            } catch (e) {
                new Logger("BadgeAPI#processBadges").error(e);
            }
        }

        // Discord's own badges don't say whose they are, and their hover card and page read that profile's catalog.
        // The copies are kept, so a badge stays the same object from one render to the next
        badges = badges.map(badge => {
            if (!badge || typeof badge !== "object" || badge.userId) return badge;

            let copy = withOwner.get(badge);
            if (copy?.userId !== profile.userId) withOwner.set(badge, copy = { ...badge, userId: profile.userId });
            return copy;
        });

        // Sunnycord's badges always lead, the developer one first
        const ours = [DeveloperBadge.id, ContributorBadge.id].map(id => badges.find(badge => badge?.id === id)).filter(Boolean);
        if (ours.length) badges = [...ours, ...badges.filter(badge => !ours.includes(badge))];

        rememberProfileBadges(profile.userId, badges);
        return badges;
    },

    renderBadgeComponent: ErrorBoundary.wrap((badge: ProfileBadge & BadgeUserArgs) => {
        const Component = badge.component!;
        return <Component {...badge} />;
    }, { noop: true }),

    /** Opens Sunnycord's badge window, which lists every badge of the profile, on the first one the row left out */
    openAllBadges(userId: string | undefined, hiddenCount: number) {
        try {
            const badges = getProfileBadges(userId);
            if (!badges?.length) return false;

            openBadgeDetails({ ...badges[badges.length - hiddenCount] ?? badges[0], userId });
            return true;
        } catch {
            return false;
        }
    },

    getBadgeMouseEventHandlers(badge: ProfileBadge & BadgeUserArgs) {
        const handlers = {} as Record<string, (e: React.MouseEvent) => void>;

        if (!badge) return handlers;

        const { onClick, onContextMenu } = badge;

        if (onClick) handlers.onClick = e => onClick(e, badge);
        // A badge Sunnycord added opens its details, like Discord's own badges open their page
        else if ((badge as AddedBadge).isSunnycordBadge && badge.iconSrc && !badge.link) handlers.onClick = e => {
            e.preventDefault();
            openBadgeDetails(badge as AddedBadge);
        };
        if (onContextMenu) handlers.onContextMenu = e => onContextMenu(e, badge);

        return handlers;
    },

    getDonorBadges(userId: string) {
        const userBadges = DonorBadges[userId];
        if (!userBadges) return [];

        const list = Array.isArray(userBadges) ? userBadges : ((userBadges as any)?.badges || []);
        return list.map((badge: any, idx: number) => ({
            id: badge.id ?? `sunnycord_donor_badge_${idx}`,
            iconSrc: badge.badge || badge.icon || badge.iconSrc,
            description: badge.tooltip || badge.description || "Custom Badge",
            discordBadge: badge.discordBadge,
            position: BadgePosition.START,
            props: {
                style: {
                    background: "transparent",
                    backgroundColor: "transparent",
                    transform: "scale(1.05)"
                }
            },
            onContextMenu(event, badge) {
                ContextMenuApi.openContextMenu(event, () => <BadgeContextMenu badge={badge} />);
            }
        } satisfies ProfileBadge));
    }
});
