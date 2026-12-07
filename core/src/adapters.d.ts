// core/src/adapters.d.ts
//
// Central registry for every package adapter and feature factory that
// publishes onto window.__SEED_CORE__. One import per package, one entry
// per adapter/feature.

// ── Tier 1 (foundational) ────────────────────────────────────────
import type { AllianceCoordinatesAdapter } from "../../packages/alliance-coordinates/alliance-coordinates-adapter";
import type { createAllianceCoordinatesFeature } from "../../packages/alliance-coordinates/alliance-coordinates-feature";

import type { ArrivalTimeAdapter } from "../../packages/arrival-time/arrival-time-adapter";
import type { createArrivalTimeFeature } from "../../packages/arrival-time/arrival-time-feature";

import type { AttackPlannerAdapter } from "../../packages/attack-planner/attack-planner-adapter";
import type { createAttackPlannerFeature } from "../../packages/attack-planner/attack-planner-feature";

import type { LocalAliasesAdapter } from "../../packages/local-aliases/local-aliases-adapter";
import type { createLocalAliasesFeature } from "../../packages/local-aliases/local-aliases-feature";

import type { AttackSpamAdapter } from "../../packages/attack-spam/attack-spam-adapter";
import type { createAttackSpamFeature } from "../../packages/attack-spam/attack-spam-feature";

import type { AttacksFlagBannerAdapter } from "../../packages/attacks-flag-banner/attacks-flag-banner-adapter";
import type { createAttacksFlagBannerFeature } from "../../packages/attacks-flag-banner/attacks-flag-banner-feature";

import type { AutoRenameAttacksAdapter } from "../../packages/auto-rename-attacks/auto-rename-attacks-adapter";
import type { createAutoRenameAttacksFeature } from "../../packages/auto-rename-attacks/auto-rename-attacks-feature";

import type { ResearchAllAdapter } from "../../packages/research-all/research-all-adapter";
import type { createResearchAllFeature } from "../../packages/research-all/research-all-feature";

import type { TroopPointsAdapter } from "../../packages/troop-points/troop-points-adapter";
import type { createTroopPointsFeature } from "../../packages/troop-points/troop-points-feature";

// ── Tier 1 (small) ───────────────────────────────────────────────
import type { DefaultTabAdapter } from "../../packages/default-tab/default-tab-adapter";
import type { createDefaultTabFeature } from "../../packages/default-tab/default-tab-feature";

import type { ForumVillageFixAdapter } from "../../packages/forum-village-fix/forum-village-fix-adapter";
import type { createForumVillageFixFeature } from "../../packages/forum-village-fix/forum-village-fix-feature";

import type { ResourceWarningAdapter } from "../../packages/resource-warning/resource-warning-adapter";
import type { createResourceWarningFeature } from "../../packages/resource-warning/resource-warning-feature";

import type { MarketAcceptAdapter } from "../../packages/market-accept-total/market-accept-adapter";
import type { createMarketAcceptTotalFeature } from "../../packages/market-accept-total/market-accept-total-feature";

import type { CoordCopyAdapter } from "../../packages/copy-coordinates/copy-coordinates-adapter";
import type { createCoordCopyFeature } from "../../packages/copy-coordinates/copy-coordinates-feature";

// ── Tier 2 (medium) ──────────────────────────────────────────────
import type { MarketPresetsAdapter } from "../../packages/market-presets/market-presets-adapter";
import type { createMarketPresetsFeature } from "../../packages/market-presets/market-presets-feature";
import type { createMarketPresetsDomain } from "../../packages/market-presets/market-presets-domain";
import type { renderMarketPresetsEditor } from "../../packages/market-presets/market-presets-editor";

import type { MessageCenterProAdapter } from "../../packages/message-center-pro/message-center-pro-adapter";
import type { createMessageCenterProFeature } from "../../packages/message-center-pro/message-center-pro-feature";

import type { SettlementNavigatorAdapter } from "../../packages/settlement-navigator/settlement-navigator-adapter";
import type { createSettlementNavigatorFeature } from "../../packages/settlement-navigator/settlement-navigator-feature";
import type { ResourceTransportsAdapter } from "../../packages/resource-transports/resource-transports-adapter";
import type { createResourceTransportsFeature } from "../../packages/resource-transports/resource-transports-feature";
import type { QuickNotesVillageAdapter } from "../../packages/quick-notes/quick-notes-adapter-village";
import type { QuickNotesMapAdapter } from "../../packages/quick-notes/quick-notes-adapter-map";
import type { createQuickNotesFeature } from "../../packages/quick-notes/quick-notes-feature";

import type { GroupMembershipAdapter } from "../../packages/group-membership/group-membership-adapter";
import type { createGroupMembershipFeature } from "../../packages/group-membership/group-membership-feature";

// Bob the Builder
import type { BobAdapter } from "../../packages/bob-the-builder/bob-the-builder-adapter";
import type { createBobTheBuilderFeature } from "../../packages/bob-the-builder/bob-the-builder-feature";
import type {
    BobBuilderStructure,
    BobCaption,
} from "../../packages/bob-the-builder/bob-the-builder-types";
import type { BlueprintAdapter } from "../../packages/blueprints/blueprint-adapter";
import type { createBlueprintFeature } from "../../packages/blueprints/blueprint-feature";
import type { BlueprintSchemaApi } from "../../packages/blueprints/blueprint-types";

// ── Tier 3 (heavy) ───────────────────────────────────────────────
import type { SilentSpySenderAdapter } from "../../packages/silent-spy-sender/silent-spy-sender-adapter";
import type { createSilentSpySenderFeature } from "../../packages/silent-spy-sender/silent-spy-sender-feature";

import type { IntelSystemAdapter } from "../../packages/intel-system/intel-system-adapter";
import type { createIntelSystemFeature } from "../../packages/intel-system/intel-system-feature";

import type { IntelArchiveAdapter } from "../../packages/intel-archive/intel-archive-adapter";
import type { createIntelArchiveFeature } from "../../packages/intel-archive/intel-archive-feature";
import type { createIntelStore } from "../../packages/intel-archive/intel-archive-store";

import type { BattleModeAdapter } from "../../packages/battle-mode/battle-mode-adapter";
import type { createBattleModeFeature } from "../../packages/battle-mode/battle-mode-feature";

import type { FullArmyCalcAdapter } from "../../packages/full-army-calc/full-army-calc-adapter";
import type { createFullArmyCalcFeature } from "../../packages/full-army-calc/full-army-calc-feature";

import type { I18n } from "./i18n";
import type { IntelArchiveStrings } from "../../packages/intel-archive/intel-archive-i18n";
import type { AutoRenameStrings } from "../../packages/auto-rename-attacks/auto-rename-attacks-i18n";
import type { FullArmyCalcStrings } from "../../packages/full-army-calc/full-army-calc-i18n";
import type { BlueprintStrings } from "../../packages/blueprints/blueprint-i18n";
import type { ResourceTransportsStrings } from "../../packages/resource-transports/resource-transports-i18n";
import type { AttackSpamStrings } from "../../packages/attack-spam/attack-spam-i18n";

// ── Namespace definitions ────────────────────────────────────────
export interface AdapterNamespace {
    KingAge: {
        // Tier 1
        allianceCoordinates: AllianceCoordinatesAdapter;
        arrivalTime: ArrivalTimeAdapter;
        attackPlanner: AttackPlannerAdapter;
        localAliases: LocalAliasesAdapter;
        attackSpam: AttackSpamAdapter;
        attacksFlagBanner: AttacksFlagBannerAdapter;
        autoRenameAttacks: AutoRenameAttacksAdapter;
        researchAll: ResearchAllAdapter;
        troopPoints: TroopPointsAdapter;

        // Tier 1 small
        defaultTab: DefaultTabAdapter;
        forumVillageFix: ForumVillageFixAdapter;
        resourceWarning: ResourceWarningAdapter;
        marketAccept: MarketAcceptAdapter;
        coordCopy: CoordCopyAdapter;

        // Tier 2
        market: MarketPresetsAdapter;
        messageCenterPro: MessageCenterProAdapter;
        settlementNavigator: SettlementNavigatorAdapter;
        quickNotesVillage: QuickNotesVillageAdapter;
        quickNotesMap: QuickNotesMapAdapter;
        groupMembership: GroupMembershipAdapter;
        bobTheBuilder: BobAdapter;
        blueprint: BlueprintAdapter;
        resourceTransports: ResourceTransportsAdapter;

        // Tier 3
        silentSpySender: SilentSpySenderAdapter;
        intelSystem: IntelSystemAdapter;
        intelArchive: IntelArchiveAdapter;
        battleMode: BattleModeAdapter;
        fullArmyCalc: FullArmyCalcAdapter;
    };
}

export interface FeaturesNamespace {
    // Tier 1
    createAllianceCoordinatesFeature: typeof createAllianceCoordinatesFeature;
    createArrivalTimeFeature: typeof createArrivalTimeFeature;
    createAttackPlannerFeature: typeof createAttackPlannerFeature;
    createLocalAliasesFeature: typeof createLocalAliasesFeature;
    createAttackSpamFeature: typeof createAttackSpamFeature;
    createAttacksFlagBannerFeature: typeof createAttacksFlagBannerFeature;
    createAutoRenameAttacksFeature: typeof createAutoRenameAttacksFeature;
    createResearchAllFeature: typeof createResearchAllFeature;
    createTroopPointsFeature: typeof createTroopPointsFeature;

    // Tier 1 small
    createDefaultTabFeature: typeof createDefaultTabFeature;
    createForumVillageFixFeature: typeof createForumVillageFixFeature;
    createResourceWarningFeature: typeof createResourceWarningFeature;
    createMarketAcceptTotalFeature: typeof createMarketAcceptTotalFeature;
    createCoordCopyFeature: typeof createCoordCopyFeature;

    // Tier 2
    createMarketPresetsFeature: typeof createMarketPresetsFeature;
    createMarketPresetsDomain: typeof createMarketPresetsDomain;
    renderMarketPresetsEditor: typeof renderMarketPresetsEditor;
    createMessageCenterProFeature: typeof createMessageCenterProFeature;
    createSettlementNavigatorFeature: typeof createSettlementNavigatorFeature;
    createQuickNotesFeature: typeof createQuickNotesFeature;
    createGroupMembershipFeature: typeof createGroupMembershipFeature;
    createBobTheBuilderFeature: typeof createBobTheBuilderFeature;
    createResourceTransportsFeature: typeof createResourceTransportsFeature;

    // Bob the Builder data registries (published by *-structure / *-translations)
    BobBuilderStructure?: BobBuilderStructure;
    BobBuilderBuildingKeys?: Record<string, string>;
    BUILDING_ORDER?: readonly string[];
    BobBuilderTranslations?: unknown;
    createCaption?: (hostname: string) => BobCaption;
    createBlueprintFeature: typeof createBlueprintFeature;
    BlueprintSchema: BlueprintSchemaApi;

    // Tier 3
    createSilentSpySenderFeature: typeof createSilentSpySenderFeature;
    createIntelSystemFeature: typeof createIntelSystemFeature;
    createIntelArchiveFeature: typeof createIntelArchiveFeature;
    createIntelStore: typeof createIntelStore;
    createBattleModeFeature: typeof createBattleModeFeature;
    createFullArmyCalcFeature: typeof createFullArmyCalcFeature;

    // i18n
    intelArchiveI18n?: I18n<IntelArchiveStrings>;
    autoRenameAttacksI18n?: I18n<AutoRenameStrings>;
    fullArmyCalcI18n?: I18n<FullArmyCalcStrings>;
    blueprintI18n?: I18n<BlueprintStrings>;
    resourceTransportsI18n?: I18n<ResourceTransportsStrings>;
    attackSpamI18n?: I18n<AttackSpamStrings>;
}