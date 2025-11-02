import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";
import { getSmidrClient } from "~/server/grpc/smidr-client";

// Define Zod schemas based on the protobuf types
const startBuildRequestSchema = z.object({
  config: z.string(),
  target: z.string(),
  forceClean: z.boolean().default(false),
  forceImage: z.boolean().default(false),
  envVars: z.record(z.string()).default({}),
  customer: z.string(),
});

const buildStatusRequestSchema = z.object({
  buildId: z.string(),
});

const streamLogsRequestSchema = z.object({
  buildId: z.string(),
  follow: z.boolean().default(false),
});

const listArtifactsRequestSchema = z.object({
  buildId: z.string(),
});

const cancelBuildRequestSchema = z.object({
  buildId: z.string(),
});

const listBuildsRequestSchema = z.object({
  states: z.array(z.number()).optional(),
  limit: z.number().default(10),
});

export const smidrRouter = createTRPCRouter({
  // Start a new build
  startBuild: publicProcedure
    .input(startBuildRequestSchema)
    .mutation(async ({ input }) => {
      const client = getSmidrClient();
      try {
        const result = await client.startBuild(input);
        return result;
      } catch (error) {
        throw new Error(
          `Failed to start build: ${error instanceof Error ? error.message : "Unknown error"}`,
        );
      }
    }),

  // Get build status
  getBuildStatus: publicProcedure
    .input(buildStatusRequestSchema)
    .query(async ({ input }) => {
      const client = getSmidrClient();
      try {
        const result = await client.getBuildStatus(input.buildId);
        return result;
      } catch (error) {
        throw new Error(
          `Failed to get build status: ${error instanceof Error ? error.message : "Unknown error"}`,
        );
      }
    }),

  // Stream build logs
  streamLogs: publicProcedure
    .input(streamLogsRequestSchema)
    .query(async ({ input }) => {
      const client = getSmidrClient();
      try {
        const result = client.streamLogs(input.buildId, input.follow);
        return result;
      } catch (error) {
        throw new Error(
          `Failed to stream logs: ${error instanceof Error ? error.message : "Unknown error"}`,
        );
      }
    }),

  // List build artifacts
  listArtifacts: publicProcedure
    .input(listArtifactsRequestSchema)
    .query(async ({ input }) => {
      const client = getSmidrClient();
      try {
        const result = await client.listArtifacts(input.buildId);
        return result;
      } catch (error) {
        throw new Error(
          `Failed to list artifacts: ${error instanceof Error ? error.message : "Unknown error"}`,
        );
      }
    }),

  // Cancel a build
  cancelBuild: publicProcedure
    .input(cancelBuildRequestSchema)
    .mutation(async ({ input }) => {
      const client = getSmidrClient();
      try {
        const result = await client.cancelBuild(input.buildId);
        return result;
      } catch (error) {
        throw new Error(
          `Failed to cancel build: ${error instanceof Error ? error.message : "Unknown error"}`,
        );
      }
    }),

  // List builds
  listBuilds: publicProcedure
    .input(listBuildsRequestSchema)
    .query(async ({ input }) => {
      const client = getSmidrClient();
      try {
        const result = await client.listBuilds(input.states, input.limit);
        return result;
      } catch (error) {
        throw new Error(
          `Failed to list builds: ${error instanceof Error ? error.message : "Unknown error"}`,
        );
      }
    }),
});
