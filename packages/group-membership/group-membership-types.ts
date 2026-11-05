// packages/group-membership/group-membership-types.ts  (excerpt)
export interface GroupMembershipAdapter {
    // whatever the adapter exposes
}

export interface GroupMembershipFeatureDeps {
    adapter: GroupMembershipAdapter;
}

export interface GroupMembershipFeature {
    tick(ctx: GroupMembershipContext): void;
    destroy(): void;
}

export interface GroupMembershipContext {
    s: string;
    m: string;
    [key: string]: unknown;   // if you want it loose
}