// packages/resource-transports/resource-transports-types.ts
export { };

export interface TransportResources {
    stone: number;
    wood: number;
    ore: number;
}

export interface TransportRecord {
    id: string;
    targetVillageId: string;
    targetName: string;
    targetCoords: string;
    targetPlayer: string;
    resources: TransportResources;
    donkeys: number;
    duration: string;
    arrivalTimestamp: number;
    savedAt: number;
    isDone: boolean;
    /** Kdy byl transport reálně odeslán (ms timestamp). */
    sentAt?: number;
}

export interface ParseResult {
    ok: true;
    record: TransportRecord;
}
export interface ParseError {
    ok: false;
    error: string;
}
export type ParseOutcome = ParseResult | ParseError;

export interface ResourceTransportsAdapter {
    parseTransportPage(html: string, currentUrl: string): ParseOutcome;
    load(): TransportRecord[];
    add(rec: TransportRecord): boolean;
    remove(id: string): void;
    markDone(id: string): void;
    autoComplete(): number;
    purgeOld(): number;
    totals(): TransportResources;
}