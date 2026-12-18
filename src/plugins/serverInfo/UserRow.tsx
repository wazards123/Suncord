/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2023 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import ErrorBoundary from "@components/ErrorBoundary";
import { openUserProfile } from "@utils/discord";
import { classes } from "@utils/misc";
import { findByPropsLazy, findComponentByCodeLazy, findCssClassesLazy } from "@webpack";
import { Clickable, PresenceStore, SelectedChannelStore, UserStore, useState, useStateFromStores } from "@webpack/common";

const UserMention = findByPropsLazy("handleUserContextMenu", "react");

const PeopleListClasses = findCssClassesLazy("peopleListItem", "activeDivider");
const UserInfo = findComponentByCodeLazy("showAccountIdentifier:", "onlyAnimateOnHoverOrFocus:");
const ActivityStatus = findComponentByCodeLazy('"ActivityStatus"', "hasCustomStatusText:");

// One row of the friends, blocked and ignored lists, in Discord's own friends-list look
export const UserRow = ErrorBoundary.wrap(({ id, guildId }: { id: string; guildId: string; }) => {
    const [hovered, setHovered] = useState(false);
    // one store read per value: an object made fresh on every read would never compare equal
    const user = useStateFromStores([UserStore], () => UserStore.getUser(id), [id]);
    const status = useStateFromStores([PresenceStore], () => PresenceStore.getStatus(id), [id]);
    const isMobile = useStateFromStores([PresenceStore], () => PresenceStore.isMobileOnline(id), [id]);
    const activities = useStateFromStores([PresenceStore], () => PresenceStore.getActivities(id), [id]);

    if (!user) return null;

    return (
        <Clickable
            className={classes(PeopleListClasses.peopleListItem, "vc-gp-user-row")}
            onClick={() => openUserProfile(id)}
            onContextMenu={event => UserMention.handleUserContextMenu(user, SelectedChannelStore.getChannelId(guildId), guildId, event)}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        >
            <UserInfo
                className="vc-gp-user-info"
                user={user}
                status={status}
                isMobile={isMobile}
                hovered={hovered}
                showAccountIdentifier
                subText={<ActivityStatus user={user} activities={activities} />}
            />
        </Clickable>
    );
}, { noop: true });
