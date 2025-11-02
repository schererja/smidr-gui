import * as protos from "@schererja/smidr-protos";
import { env } from "~/env";

interface GrpcError {
  code: number;
  message: string;
  details?: string;
}

interface MockClient {
  startBuild: (
    request: unknown,
    callback: (error: GrpcError | null, response?: unknown) => void,
  ) => void;
  getBuildStatus: (
    request: unknown,
    callback: (error: GrpcError | null, response?: unknown) => void,
  ) => void;
  listBuilds: (
    request: unknown,
    callback: (error: GrpcError | null, response?: unknown) => void,
  ) => void;
  listArtifacts: (
    request: unknown,
    callback: (error: GrpcError | null, response?: unknown) => void,
  ) => void;
  cancelBuild: (
    request: unknown,
    callback: (error: GrpcError | null, response?: unknown) => void,
  ) => void;
  streamLogs: (request: unknown) => unknown;
  close?: () => void;
}

export class SmidrGrpcClient {
  private client: SmidrGrpcClient;
  private readonly endpoint: string;

  constructor(endpoint = env.DATABASE_URL) {
    this.endpoint = endpoint;
    this.client = this.createClient();
  }

  private createClient(): SmidrGrpcClient {
    return new SmidrGrpcClient(this.endpoint);
  }

  async startBuild(request: {
    config: string;
    target: string;
    forceClean?: boolean;
    forceImage?: boolean;
    envVars?: Record<string, string>;
    customer: string;
  }) {
    return new Promise((resolve, reject) => {
      this.client.startBuild(
        request,
        (error: GrpcError | null, response?: unknown) => {
          if (error) {
            reject(this.handleGrpcError(error));
          } else {
            resolve(response);
          }
        },
      );
    });
  }

  async getBuildStatus(buildId: string) {
    return new Promise((resolve, reject) => {
      this.client.getBuildStatus(
        { buildId },
        (error: GrpcError | null, response?: unknown) => {
          if (error) {
            reject(this.handleGrpcError(error));
          } else {
            resolve(response);
          }
        },
      );
    });
  }

  async listBuilds(states?: number[], limit?: number) {
    return new Promise((resolve, reject) => {
      this.client.listBuilds(
        { states, limit },
        (error: GrpcError | null, response?: unknown) => {
          if (error) {
            reject(this.handleGrpcError(error));
          } else {
            resolve(response);
          }
        },
      );
    });
  }

  async listArtifacts(buildId: string) {
    return new Promise((resolve, reject) => {
      this.client.listArtifacts(
        { buildId },
        (error: GrpcError | null, response?: unknown) => {
          if (error) {
            reject(this.handleGrpcError(error));
          } else {
            resolve(response);
          }
        },
      );
    });
  }

  async cancelBuild(buildId: string) {
    return new Promise((resolve, reject) => {
      this.client.cancelBuild(
        { buildId },
        (error: GrpcError | null, response?: unknown) => {
          if (error) {
            reject(this.handleGrpcError(error));
          } else {
            resolve(response);
          }
        },
      );
    });
  }

  // For streaming logs, you'd typically return a stream
  streamLogs(buildId: string, follow = false) {
    // TODO: Implement actual streaming
    // return this.client.streamLogs({ buildId, follow });

    // For now, return mock data
    return this.client.streamLogs({ buildId, follow });
  }

  private handleGrpcError(error: GrpcError): Error {
    // Convert gRPC errors to application errors
    const GRPC_STATUS = {
      NOT_FOUND: 5,
      UNAVAILABLE: 14,
      INVALID_ARGUMENT: 3,
    };

    switch (error.code) {
      case GRPC_STATUS.NOT_FOUND:
        return new Error(`Resource not found: ${error.details}`);
      case GRPC_STATUS.UNAVAILABLE:
        return new Error(`Service unavailable: ${error.details}`);
      case GRPC_STATUS.INVALID_ARGUMENT:
        return new Error(`Invalid argument: ${error.details}`);
      default:
        return new Error(`gRPC error: ${error.message}`);
    }
  }

  // Mock implementations - replace these with actual gRPC calls
  private mockStartBuild(
    request: unknown,
    callback: (error: GrpcError | null, response?: unknown) => void,
  ) {
    const req = request as { config: string; target: string; customer: string };
    const buildId = `build_${Date.now()}`;
    const response = {
      buildId,
      target: req.target,
      state: protos.BuildState.BUILD_STATE_QUEUED,
      exitCode: 0,
      errorMessage: "",
      startedAt: Date.now(),
      completedAt: 0,
      configPath: req.config,
    };
    callback(null, response);
  }

  private mockGetBuildStatus(
    request: unknown,
    callback: (error: GrpcError | null, response?: unknown) => void,
  ) {
    const req = request as { buildId: string };
    const response = {
      buildId: req.buildId,
      target: "example-target",
      state: protos.BuildState.BUILD_STATE_BUILDING,
      exitCode: 0,
      errorMessage: "",
      startedAt: Date.now() - 60000,
      completedAt: 0,
      configPath: "/path/to/config",
    };
    callback(null, response);
  }

  private mockStreamLogs(request: unknown) {
    const req = request as { buildId: string; follow: boolean };
    return [
      {
        timestamp: Date.now(),
        stream: "stdout",
        content: `Starting build for ${req.buildId}`,
      },
      {
        timestamp: Date.now() + 1000,
        stream: "stdout",
        content: "Build in progress...",
      },
    ];
  }

  private mockListArtifacts(
    request: unknown,
    callback: (error: GrpcError | null, response?: unknown) => void,
  ) {
    const req = request as { buildId: string };
    const response = {
      buildId: req.buildId,
      artifacts: [
        {
          name: "example-image.wic",
          path: "/artifacts/example-image.wic",
          size: 1048576,
          checksum: "sha256:abcd1234...",
        },
        {
          name: "rootfs.tar.gz",
          path: "/artifacts/rootfs.tar.gz",
          size: 524288,
          checksum: "sha256:efgh5678...",
        },
      ],
    };
    callback(null, response);
  }

  private mockCancelBuild(
    request: unknown,
    callback: (error: GrpcError | null, response?: unknown) => void,
  ) {
    const req = request as { buildId: string };
    const response = {
      success: true,
      message: `Build ${req.buildId} has been cancelled`,
    };
    callback(null, response);
  }

  private mockListBuilds(
    request: unknown,
    callback: (error: GrpcError | null, response?: unknown) => void,
  ) {
    const req = request as { states?: number[]; limit?: number };
    const mockBuilds = [
      {
        buildId: "build_1",
        target: "raspberrypi4",
        state: protos.BuildState.BUILD_STATE_COMPLETED,
        exitCode: 0,
        errorMessage: "",
        startedAt: Date.now() - 3600000,
        completedAt: Date.now() - 3000000,
        configPath: "/configs/rpi4.yaml",
      },
      {
        buildId: "build_2",
        target: "intel-x64",
        state: protos.BuildState.BUILD_STATE_BUILDING,
        exitCode: 0,
        errorMessage: "",
        startedAt: Date.now() - 1800000,
        completedAt: 0,
        configPath: "/configs/intel.yaml",
      },
    ];

    let filteredBuilds = mockBuilds;
    if (req.states && req.states.length > 0) {
      filteredBuilds = mockBuilds.filter((build) =>
        req.states!.includes(build.state),
      );
    }

    filteredBuilds = filteredBuilds.slice(0, req.limit ?? 10);

    const response = {
      builds: filteredBuilds,
    };
    callback(null, response);
  }

  // Clean up resources
  close() {
    if (this.client?.close) {
      this.client.close();
    }
  }
}

// Singleton instance for the application
let smidrClient: SmidrGrpcClient | null = null;

export function getSmidrClient(): SmidrGrpcClient {
  if (!smidrClient) {
    const endpoint = process.env.SMIDR_GRPC_ENDPOINT ?? "localhost:8080";
    smidrClient = new SmidrGrpcClient(endpoint);
  }
  return smidrClient;
}
