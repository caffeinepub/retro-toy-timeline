import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type ToyId = bigint;
export interface Toy {
    id: ToyId;
    manufacturer: string;
    name: string;
    year: bigint;
    description: string;
    series: string;
    image?: ExternalBlob;
}
export interface backendInterface {
    addAdmin(principal: Principal): Promise<void>;
    addFirstAdmin(principal: Principal): Promise<void>;
    createToy(name: string, year: bigint, manufacturer: string, series: string, description: string, image: ExternalBlob | null): Promise<ToyId>;
    existsToy(id: ToyId): Promise<boolean>;
    getAdmins(): Promise<Array<Principal>>;
    getAllToys(): Promise<Array<Toy>>;
    getToysByYearRange(startYear: bigint, endYear: bigint): Promise<Array<Toy>>;
    removeToy(id: ToyId): Promise<void>;
    updateToy(id: ToyId, name: string, year: bigint, manufacturer: string, series: string, description: string, image: ExternalBlob | null): Promise<void>;
}
