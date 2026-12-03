type TokenConfig<T extends boolean> = T extends true
    ? { autoTokenFetch: T; tokenURL: string; token?: never }
    : { autoTokenFetch: T; token: string; tokenURL?: never };

type SchemaConfig = {
    name?: string;
    filepath: string; // relative to the project root
    schemaURL: string;
    config?: any;
}

export type CodegenConfig<T extends boolean = boolean> = {
    schema: SchemaConfig[];
} & TokenConfig<T>;
