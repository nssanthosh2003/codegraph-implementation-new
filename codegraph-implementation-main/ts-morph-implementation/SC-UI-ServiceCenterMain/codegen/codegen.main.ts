import { codegen } from "@graphql-codegen/core";
import { loadSchema } from "@graphql-tools/load";
import { UrlLoader } from "@graphql-tools/url-loader";
import { Types } from '@graphql-codegen/plugin-helpers';
import { GraphQLSchema, parse, printSchema } from "graphql";
import fs from 'node:fs/promises';
import path from 'node:path'
import { fileURLToPath } from 'node:url';

import * as typescriptPlugin from "@graphql-codegen/typescript";
import * as typescriptOperationsPlugin from "@graphql-codegen/typescript-operations";
import * as typescriptResolversPlugin from "@graphql-codegen/typescript-resolvers";

import { config } from "./codegen.config.internal";

// Get filename equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);

async function loadSchemaFromSource(URL: string, authToken: string) {
    return await loadSchema(URL, {
        loaders: [new UrlLoader()],
        headers: {
            ContentType: "application/json",
            Authorization: `Bearer ${authToken}`
        }
    })
}

async function getConfig(filename: string, graphqlSchema: GraphQLSchema, apiConfig?: Record<string, any>) {

    const config: Types.GenerateOptions = {
        filename: filename,
        schema: parse(printSchema(graphqlSchema)),
        documents: [], // Add documents if you have GraphQL operations/queries
        plugins: [
            {
                typescript: {} // Generates TypeScript types for GraphQL schema
            },
            {
                typescriptOperations: {} // Generates TypeScript types for operations (queries, mutations, subscriptions)
            },
            {
                typescriptResolvers: {} // Generates TypeScript types for resolvers
            }
        ],
        pluginMap: {
            typescript: typescriptPlugin,
            typescriptOperations: typescriptOperationsPlugin,
            typescriptResolvers: typescriptResolversPlugin
        },
        config: {
            ...apiConfig
        }
    };

    return config;
}

async function fetchToken() {
    if (config.autoTokenFetch) {

        const body: Record<string, string> = {
            client_id: process.env.TOKEN_CLIENT_ID || "",
            client_secret: process.env.TOKEN_CLIENT_SECRET || "",
            grant_type: process.env.TOKEN_GRANT_TYPE || "client_credentials",
            scope: process.env.TOKEN_SCOPE || ""
        }

        const response = await fetch(config.tokenURL, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body)
        })

        if (!response.ok) {
            throw new Error(`Token API error: ${response.status}`)
        }

        // Extract the AuthToken from the Set-Cookie header
        const cookieHeader = response.headers.get('set-cookie')
        let authToken = "";

        if (cookieHeader) {
            const authTokenMatch = cookieHeader.match(/AuthToken=([^;]+)/)

            if (authTokenMatch) {
                authToken = authTokenMatch[1]
            }
        }

        if (!authToken) {
            throw new Error('AuthToken not found in response')
        }

        return authToken;
    }

    return config.token;
}

async function main() {

    const authToken = await fetchToken();

    for (const schemaConfig of config.schema) {
        try {
            const schema = await loadSchemaFromSource(schemaConfig.schemaURL, authToken);
            const config = await getConfig(schemaConfig.filepath, schema, schemaConfig.config);
            const output = await codegen(config);
            // Ensure the directory exists
            const outputPath = path.join(process.cwd(), schemaConfig.filepath);
            const dir = path.dirname(outputPath);
            await fs.mkdir(dir, { recursive: true });
            await fs.writeFile(outputPath, output, 'utf8');
            console.log(`[${__filename}][LOG]: generate the graphql models successfully, where: ${schemaConfig.filepath}`);
        } catch (error) {
            console.log(`[${__filename}][ERROR]: Error while generate the graphql models, where: ${schemaConfig.filepath}`);
        }
    }
}

// Execute main function and handle any errors
main().catch((error) => {
    console.error('Code generation failed:', error);
    process.exit(1);
});