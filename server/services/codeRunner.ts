import { spawn, ChildProcess } from "child_process";
import { EventEmitter } from "events";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

export interface ExecutionResult {
  exitCode: number | null;
  signal: string | null;
  output: string;
  error: string;
  duration: number;
}

export interface ExecutionOptions {
  language: "javascript" | "typescript" | "python" | "bash";
  code: string;
  timeout?: number;
  workingDir?: string;
}

export interface CommandOptions {
  command: string[];
  cwd?: string;
  timeout?: number;
  env?: Record<string, string>;
}

export class CodeRunner extends EventEmitter {
  private activeProcesses: Map<string, ChildProcess> = new Map();
  private tempDir: string;

  constructor() {
    super();
    this.tempDir = path.join(os.tmpdir(), "code-runner");
    if (!fs.existsSync(this.tempDir)) {
      fs.mkdirSync(this.tempDir, { recursive: true });
    }
  }

  async execute(jobId: string, options: ExecutionOptions): Promise<ExecutionResult> {
    const { language, code, timeout = 30000 } = options;
    const startTime = Date.now();

    const { command, args, filePath } = await this.prepareExecution(jobId, language, code);

    return new Promise((resolve, reject) => {
      this.emit("start", { jobId, language });

      const child = spawn(command, args, {
        cwd: this.tempDir,
        env: {
          ...process.env,
          PYTHONUNBUFFERED: "1",
          NODE_NO_WARNINGS: "1",
        },
        shell: false,
      });

      this.activeProcesses.set(jobId, child);

      let stdout = "";
      let stderr = "";

      child.stdout.on("data", (data: Buffer) => {
        const text = data.toString();
        stdout += text;
        this.emit("output", { jobId, type: "stdout", data: text });
      });

      child.stderr.on("data", (data: Buffer) => {
        const text = data.toString();
        stderr += text;
        this.emit("output", { jobId, type: "stderr", data: text });
      });

      const timeoutHandle = setTimeout(() => {
        child.kill("SIGTERM");
        setTimeout(() => {
          if (!child.killed) {
            child.kill("SIGKILL");
          }
        }, 1000);
        this.emit("timeout", { jobId });
      }, timeout);

      child.on("close", (exitCode, signal) => {
        clearTimeout(timeoutHandle);
        this.activeProcesses.delete(jobId);

        this.cleanup(filePath);

        const duration = Date.now() - startTime;
        const result: ExecutionResult = {
          exitCode,
          signal: signal as string | null,
          output: stdout,
          error: stderr,
          duration,
        };

        this.emit("complete", { jobId, result });
        resolve(result);
      });

      child.on("error", (err) => {
        clearTimeout(timeoutHandle);
        this.activeProcesses.delete(jobId);
        this.cleanup(filePath);

        this.emit("error", { jobId, error: err.message });
        reject(err);
      });
    });
  }

  private async prepareExecution(
    jobId: string,
    language: string,
    code: string
  ): Promise<{ command: string; args: string[]; filePath: string }> {
    let ext: string;
    let command: string;
    let args: string[];

    switch (language) {
      case "python":
        ext = ".py";
        command = "python3";
        break;
      case "javascript":
        ext = ".js";
        command = "node";
        break;
      case "typescript":
        ext = ".ts";
        command = "npx";
        break;
      case "bash":
        ext = ".sh";
        command = "bash";
        break;
      default:
        ext = ".js";
        command = "node";
    }

    const fileName = `run_${jobId}${ext}`;
    const filePath = path.join(this.tempDir, fileName);

    fs.writeFileSync(filePath, code, "utf8");

    if (language === "typescript") {
      args = ["tsx", filePath];
    } else {
      args = [filePath];
    }

    return { command, args, filePath };
  }

  private cleanup(filePath: string): void {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (err) {
      console.error("Cleanup error:", err);
    }
  }

  stop(jobId: string): boolean {
    const process = this.activeProcesses.get(jobId);
    if (process) {
      process.kill("SIGTERM");
      setTimeout(() => {
        if (!process.killed) {
          process.kill("SIGKILL");
        }
      }, 1000);
      this.activeProcesses.delete(jobId);
      this.emit("stopped", { jobId });
      return true;
    }
    return false;
  }

  isRunning(jobId: string): boolean {
    return this.activeProcesses.has(jobId);
  }

  getActiveJobs(): string[] {
    return Array.from(this.activeProcesses.keys());
  }

  async runCommand(jobId: string, options: CommandOptions): Promise<ExecutionResult> {
    const { command, cwd, timeout = 30000, env = {} } = options;
    const startTime = Date.now();

    if (command.length === 0) {
      const error = "No command specified";
      this.emit("error", { jobId, error });
      return { exitCode: 1, signal: null, output: "", error, duration: 0 };
    }

    const [cmd, ...args] = command;

    return new Promise((resolve) => {
      this.emit("start", { jobId, command: command.join(" ") });

      const child = spawn(cmd, args, {
        cwd: cwd || process.cwd(),
        env: {
          ...process.env,
          ...env,
          PYTHONUNBUFFERED: "1",
          NODE_NO_WARNINGS: "1",
          FORCE_COLOR: "1",
        },
        shell: false,
      });

      this.activeProcesses.set(jobId, child);

      let stdout = "";
      let stderr = "";

      child.stdout.on("data", (data: Buffer) => {
        const text = data.toString();
        stdout += text;
        this.emit("output", { jobId, type: "stdout", data: text });
      });

      child.stderr.on("data", (data: Buffer) => {
        const text = data.toString();
        stderr += text;
        this.emit("output", { jobId, type: "stderr", data: text });
      });

      const timeoutHandle = setTimeout(() => {
        child.kill("SIGTERM");
        setTimeout(() => {
          if (!child.killed) {
            child.kill("SIGKILL");
          }
        }, 1000);
        this.emit("timeout", { jobId });
      }, timeout);

      child.on("close", (exitCode, signal) => {
        clearTimeout(timeoutHandle);
        this.activeProcesses.delete(jobId);

        const duration = Date.now() - startTime;
        const result: ExecutionResult = {
          exitCode,
          signal: signal as string | null,
          output: stdout,
          error: stderr,
          duration,
        };

        this.emit("complete", { jobId, result });
        resolve(result);
      });

      child.on("error", (err) => {
        clearTimeout(timeoutHandle);
        this.activeProcesses.delete(jobId);

        const duration = Date.now() - startTime;
        this.emit("error", { jobId, error: err.message });
        resolve({
          exitCode: 1,
          signal: null,
          output: stdout,
          error: err.message,
          duration,
        });
      });
    });
  }
}

export const codeRunner = new CodeRunner();
