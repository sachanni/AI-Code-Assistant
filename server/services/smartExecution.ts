import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { spawn } from "child_process";
import { EventEmitter } from "events";

export interface ProjectConfig {
  language: "javascript" | "typescript" | "python" | "bash" | "unknown";
  entryPoint: string | null;
  runCommand: string[];
  hasPackageJson: boolean;
  hasRequirementsTxt: boolean;
  hasPyprojectToml: boolean;
  dependencies: string[];
  missingDependencies: string[];
}

export interface ImportInfo {
  module: string;
  isLocal: boolean;
  line: number;
}

const PYTHON_STDLIB = new Set([
  "abc", "aifc", "argparse", "array", "ast", "asynchat", "asyncio", "asyncore",
  "atexit", "audioop", "base64", "bdb", "binascii", "binhex", "bisect", "builtins",
  "bz2", "calendar", "cgi", "cgitb", "chunk", "cmath", "cmd", "code", "codecs",
  "codeop", "collections", "colorsys", "compileall", "concurrent", "configparser",
  "contextlib", "contextvars", "copy", "copyreg", "cProfile", "crypt", "csv",
  "ctypes", "curses", "dataclasses", "datetime", "dbm", "decimal", "difflib",
  "dis", "distutils", "doctest", "email", "encodings", "enum", "errno", "faulthandler",
  "fcntl", "filecmp", "fileinput", "fnmatch", "fractions", "ftplib", "functools",
  "gc", "getopt", "getpass", "gettext", "glob", "grp", "gzip", "hashlib", "heapq",
  "hmac", "html", "http", "idlelib", "imaplib", "imghdr", "imp", "importlib",
  "inspect", "io", "ipaddress", "itertools", "json", "keyword", "lib2to3",
  "linecache", "locale", "logging", "lzma", "mailbox", "mailcap", "marshal",
  "math", "mimetypes", "mmap", "modulefinder", "multiprocessing", "netrc", "nis",
  "nntplib", "numbers", "operator", "optparse", "os", "ossaudiodev", "pathlib",
  "pdb", "pickle", "pickletools", "pipes", "pkgutil", "platform", "plistlib",
  "poplib", "posix", "posixpath", "pprint", "profile", "pstats", "pty", "pwd",
  "py_compile", "pyclbr", "pydoc", "queue", "quopri", "random", "re", "readline",
  "reprlib", "resource", "rlcompleter", "runpy", "sched", "secrets", "select",
  "selectors", "shelve", "shlex", "shutil", "signal", "site", "smtpd", "smtplib",
  "sndhdr", "socket", "socketserver", "spwd", "sqlite3", "ssl", "stat", "statistics",
  "string", "stringprep", "struct", "subprocess", "sunau", "symtable", "sys",
  "sysconfig", "syslog", "tabnanny", "tarfile", "telnetlib", "tempfile", "termios",
  "test", "textwrap", "threading", "time", "timeit", "tkinter", "token", "tokenize",
  "trace", "traceback", "tracemalloc", "tty", "turtle", "turtledemo", "types",
  "typing", "unicodedata", "unittest", "urllib", "uu", "uuid", "venv", "warnings",
  "wave", "weakref", "webbrowser", "winreg", "winsound", "wsgiref", "xdrlib",
  "xml", "xmlrpc", "zipapp", "zipfile", "zipimport", "zlib", "_thread"
]);

const NODE_BUILTINS = new Set([
  "assert", "buffer", "child_process", "cluster", "console", "constants",
  "crypto", "dgram", "dns", "domain", "events", "fs", "http", "https", "module",
  "net", "os", "path", "perf_hooks", "process", "punycode", "querystring",
  "readline", "repl", "stream", "string_decoder", "sys", "timers", "tls",
  "trace_events", "tty", "url", "util", "v8", "vm", "wasi", "worker_threads", "zlib",
  "node:assert", "node:buffer", "node:child_process", "node:cluster", "node:console",
  "node:crypto", "node:dgram", "node:dns", "node:events", "node:fs", "node:http",
  "node:https", "node:module", "node:net", "node:os", "node:path", "node:perf_hooks",
  "node:process", "node:querystring", "node:readline", "node:repl", "node:stream",
  "node:string_decoder", "node:timers", "node:tls", "node:tty", "node:url",
  "node:util", "node:v8", "node:vm", "node:worker_threads", "node:zlib"
]);

const PYTHON_PACKAGE_ALIASES: Record<string, string> = {
  "cv2": "opencv-python",
  "PIL": "Pillow",
  "sklearn": "scikit-learn",
  "yaml": "pyyaml",
  "bs4": "beautifulsoup4",
  "dotenv": "python-dotenv",
  "jwt": "pyjwt",
  "cv": "opencv-python",
  "Image": "Pillow",
};

const ENTRY_POINTS = {
  python: ["main.py", "app.py", "run.py", "server.py", "index.py", "__main__.py"],
  javascript: ["index.js", "main.js", "app.js", "server.js", "src/index.js"],
  typescript: ["index.ts", "main.ts", "app.ts", "server.ts", "src/index.ts"],
};

export class SmartExecutionService extends EventEmitter {
  parsePythonImports(code: string): ImportInfo[] {
    const imports: ImportInfo[] = [];
    const lines = code.split("\n");

    let multilineBuffer = "";
    let multilineStart = -1;

    for (let i = 0; i < lines.length; i++) {
      let line = lines[i].trim();

      if (multilineBuffer) {
        multilineBuffer += " " + line;
        if (line.includes(")")) {
          line = multilineBuffer;
          multilineBuffer = "";
        } else {
          continue;
        }
      }

      if ((line.startsWith("from ") || line.startsWith("import ")) && 
          line.includes("(") && !line.includes(")")) {
        multilineBuffer = line;
        multilineStart = i;
        continue;
      }

      const multiImportMatch = line.match(/^import\s+([\w.,\s]+)/);
      if (multiImportMatch) {
        const modules = multiImportMatch[1].split(",").map(m => m.trim().split(/\s+as\s+/)[0].split(".")[0]);
        for (const module of modules) {
          if (module) {
            imports.push({
              module,
              isLocal: this.isPythonLocalImport(module),
              line: multilineStart >= 0 ? multilineStart + 1 : i + 1,
            });
          }
        }
        multilineStart = -1;
        continue;
      }

      const fromImportMatch = line.match(/^from\s+([\w.]+)\s+import/);
      if (fromImportMatch) {
        const module = fromImportMatch[1].split(".")[0];
        if (!module.startsWith(".")) {
          imports.push({
            module,
            isLocal: this.isPythonLocalImport(module),
            line: multilineStart >= 0 ? multilineStart + 1 : i + 1,
          });
        }
        multilineStart = -1;
      }
    }

    return imports;
  }

  parseJavaScriptImports(code: string): ImportInfo[] {
    const imports: ImportInfo[] = [];
    const lines = code.split("\n");

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      const esImportMatch = line.match(/^import\s+.*?\s+from\s+['"]([^'"]+)['"]/);
      if (esImportMatch) {
        const module = esImportMatch[1];
        imports.push({
          module: this.getPackageName(module),
          isLocal: module.startsWith(".") || module.startsWith("/"),
          line: i + 1,
        });
        continue;
      }

      const importOnlyMatch = line.match(/^import\s+['"]([^'"]+)['"]/);
      if (importOnlyMatch) {
        const module = importOnlyMatch[1];
        imports.push({
          module: this.getPackageName(module),
          isLocal: module.startsWith(".") || module.startsWith("/"),
          line: i + 1,
        });
        continue;
      }

      const requireMatch = line.match(/require\s*\(\s*['"]([^'"]+)['"]\s*\)/);
      if (requireMatch) {
        const module = requireMatch[1];
        imports.push({
          module: this.getPackageName(module),
          isLocal: module.startsWith(".") || module.startsWith("/"),
          line: i + 1,
        });
        continue;
      }

      const dynamicImportMatch = line.match(/import\s*\(\s*['"]([^'"]+)['"]\s*\)/);
      if (dynamicImportMatch) {
        const module = dynamicImportMatch[1];
        imports.push({
          module: this.getPackageName(module),
          isLocal: module.startsWith(".") || module.startsWith("/"),
          line: i + 1,
        });
      }

      const exportFromMatch = line.match(/^export\s+.*?\s+from\s+['"]([^'"]+)['"]/);
      if (exportFromMatch) {
        const module = exportFromMatch[1];
        imports.push({
          module: this.getPackageName(module),
          isLocal: module.startsWith(".") || module.startsWith("/"),
          line: i + 1,
        });
      }
    }

    return imports;
  }

  private getPackageName(importPath: string): string {
    if (importPath.startsWith("@")) {
      const parts = importPath.split("/");
      return parts.slice(0, 2).join("/");
    }
    return importPath.split("/")[0];
  }

  private isPythonLocalImport(module: string): boolean {
    return PYTHON_STDLIB.has(module);
  }

  private isNodeBuiltin(module: string): boolean {
    return NODE_BUILTINS.has(module);
  }

  getPythonPackageName(module: string): string {
    return PYTHON_PACKAGE_ALIASES[module] || module;
  }

  async detectProjectConfig(files: { path: string; content: string }[]): Promise<ProjectConfig> {
    const config: ProjectConfig = {
      language: "unknown",
      entryPoint: null,
      runCommand: [],
      hasPackageJson: false,
      hasRequirementsTxt: false,
      hasPyprojectToml: false,
      dependencies: [],
      missingDependencies: [],
    };

    const filePaths = files.map(f => f.path);
    const fileMap = new Map(files.map(f => [f.path, f.content]));

    config.hasPackageJson = filePaths.some(p => p === "package.json" || p.endsWith("/package.json"));
    config.hasRequirementsTxt = filePaths.some(p => p === "requirements.txt" || p.endsWith("/requirements.txt"));
    config.hasPyprojectToml = filePaths.some(p => p === "pyproject.toml" || p.endsWith("/pyproject.toml"));

    config.language = this.detectLanguage(files, config);

    config.entryPoint = this.findEntryPoint(filePaths, config.language);

    if (config.language === "python") {
      const allImports = new Set<string>();
      const installedPackages = await this.getInstalledPythonPackages();
      
      for (const file of files) {
        if (file.path.endsWith(".py")) {
          const imports = this.parsePythonImports(file.content);
          imports
            .filter(imp => !imp.isLocal && !PYTHON_STDLIB.has(imp.module))
            .forEach(imp => allImports.add(this.getPythonPackageName(imp.module)));
        }
      }

      config.dependencies = Array.from(allImports);
      config.missingDependencies = config.dependencies.filter(
        dep => !installedPackages.has(dep.toLowerCase())
      );
    } else if (config.language === "javascript" || config.language === "typescript") {
      const allImports = new Set<string>();
      const installedPackages = await this.getInstalledNodePackages(fileMap);

      for (const file of files) {
        if (file.path.endsWith(".js") || file.path.endsWith(".ts") || file.path.endsWith(".tsx") || file.path.endsWith(".jsx")) {
          const imports = this.parseJavaScriptImports(file.content);
          imports
            .filter(imp => !imp.isLocal && !this.isNodeBuiltin(imp.module))
            .forEach(imp => allImports.add(imp.module));
        }
      }

      config.dependencies = Array.from(allImports);
      config.missingDependencies = config.dependencies.filter(
        dep => !installedPackages.has(dep)
      );
    }

    config.runCommand = this.buildRunCommand(config);

    return config;
  }

  private detectLanguage(
    files: { path: string; content: string }[],
    config: ProjectConfig
  ): ProjectConfig["language"] {
    if (config.hasPackageJson) {
      const hasTsConfig = files.some(f => f.path === "tsconfig.json" || f.path.endsWith("/tsconfig.json"));
      const hasTypeScript = files.some(f => f.path.endsWith(".ts") || f.path.endsWith(".tsx"));
      return hasTsConfig || hasTypeScript ? "typescript" : "javascript";
    }

    if (config.hasRequirementsTxt || config.hasPyprojectToml) {
      return "python";
    }

    const extensions: Record<string, number> = {};
    for (const file of files) {
      const ext = path.extname(file.path);
      extensions[ext] = (extensions[ext] || 0) + 1;
    }

    if (extensions[".py"] > 0) return "python";
    if (extensions[".ts"] > 0 || extensions[".tsx"] > 0) return "typescript";
    if (extensions[".js"] > 0 || extensions[".jsx"] > 0) return "javascript";
    if (extensions[".sh"] > 0) return "bash";

    return "unknown";
  }

  private findEntryPoint(filePaths: string[], language: string): string | null {
    const entryPoints = ENTRY_POINTS[language as keyof typeof ENTRY_POINTS] || [];

    for (const entry of entryPoints) {
      if (filePaths.includes(entry)) {
        return entry;
      }
      const withPrefix = filePaths.find(p => p.endsWith(`/${entry}`));
      if (withPrefix) {
        return withPrefix;
      }
    }

    const ext = language === "python" ? ".py" : 
                language === "typescript" ? ".ts" : 
                language === "javascript" ? ".js" : null;
    
    if (ext) {
      const firstFile = filePaths.find(p => p.endsWith(ext) && !p.includes("node_modules"));
      if (firstFile) return firstFile;
    }

    return null;
  }

  private buildRunCommand(config: ProjectConfig): string[] {
    if (!config.entryPoint) {
      return [];
    }

    switch (config.language) {
      case "python":
        return ["python3", config.entryPoint];
      case "javascript":
        return ["node", config.entryPoint];
      case "typescript":
        return ["npx", "tsx", config.entryPoint];
      case "bash":
        return ["bash", config.entryPoint];
      default:
        return [];
    }
  }

  private async getInstalledPythonPackages(): Promise<Set<string>> {
    return new Promise((resolve) => {
      const packages = new Set<string>();
      
      try {
        const child = spawn("pip3", ["list", "--format=freeze"], {
          timeout: 5000,
        });

        let output = "";
        child.stdout.on("data", (data) => {
          output += data.toString();
        });

        child.on("close", () => {
          const lines = output.split("\n");
          for (const line of lines) {
            const match = line.match(/^([^=]+)==/);
            if (match) {
              packages.add(match[1].toLowerCase());
            }
          }
          resolve(packages);
        });

        child.on("error", () => {
          resolve(packages);
        });
      } catch {
        resolve(packages);
      }
    });
  }

  private async getInstalledNodePackages(fileMap: Map<string, string>): Promise<Set<string>> {
    const packages = new Set<string>();

    const packageJsonContent = fileMap.get("package.json");
    if (packageJsonContent) {
      try {
        const pkg = JSON.parse(packageJsonContent);
        const deps = { ...pkg.dependencies, ...pkg.devDependencies };
        Object.keys(deps).forEach(dep => packages.add(dep));
      } catch {
      }
    }

    return packages;
  }

  async installMissingDependencies(
    config: ProjectConfig,
    onOutput: (text: string) => void,
    cwd?: string
  ): Promise<boolean> {
    if (config.missingDependencies.length === 0) {
      return true;
    }

    onOutput(`\x1b[34mInstalling missing packages: ${config.missingDependencies.join(", ")}\x1b[0m\n`);

    return new Promise((resolve) => {
      let command: string;
      let args: string[];

      if (config.language === "python") {
        command = "pip3";
        args = ["install", "--target", cwd || ".", ...config.missingDependencies];
      } else if (config.language === "javascript" || config.language === "typescript") {
        command = "npm";
        args = ["install", "--no-save", ...config.missingDependencies];
      } else {
        resolve(false);
        return;
      }

      const child = spawn(command, args, {
        cwd: cwd || process.cwd(),
        env: { ...process.env },
        shell: false,
      });

      child.stdout.on("data", (data) => {
        onOutput(data.toString());
      });

      child.stderr.on("data", (data) => {
        onOutput(`\x1b[33m${data.toString()}\x1b[0m`);
      });

      child.on("close", (code) => {
        if (code === 0) {
          onOutput(`\x1b[32mPackages installed successfully!\x1b[0m\n`);
          resolve(true);
        } else {
          onOutput(`\x1b[31mFailed to install packages (exit code: ${code})\x1b[0m\n`);
          resolve(false);
        }
      });

      child.on("error", (err) => {
        onOutput(`\x1b[31mInstallation error: ${err.message}\x1b[0m\n`);
        resolve(false);
      });
    });
  }

  getSuggestedAction(config: ProjectConfig): string {
    if (config.language === "unknown") {
      return "No runnable files detected. Create a main.py, index.js, or other entry point file.";
    }

    if (!config.entryPoint) {
      const suggestions = ENTRY_POINTS[config.language as keyof typeof ENTRY_POINTS] || [];
      return `No entry point found. Create one of: ${suggestions.join(", ")}`;
    }

    if (config.missingDependencies.length > 0) {
      return `Missing dependencies: ${config.missingDependencies.join(", ")}. Click Run to auto-install.`;
    }

    return `Ready to run: ${config.runCommand.join(" ")}`;
  }

  prepareProjectWorkspace(
    projectId: string,
    files: { path: string; content: string }[]
  ): string {
    const workDir = path.join(os.tmpdir(), "smart-run", projectId);

    if (fs.existsSync(workDir)) {
      fs.rmSync(workDir, { recursive: true, force: true });
    }
    fs.mkdirSync(workDir, { recursive: true });

    for (const file of files) {
      const filePath = path.join(workDir, file.path);
      const fileDir = path.dirname(filePath);

      if (!fs.existsSync(fileDir)) {
        fs.mkdirSync(fileDir, { recursive: true });
      }

      fs.writeFileSync(filePath, file.content, "utf8");
    }

    return workDir;
  }

  cleanupWorkspace(projectId: string): void {
    const workDir = path.join(os.tmpdir(), "smart-run", projectId);
    try {
      if (fs.existsSync(workDir)) {
        fs.rmSync(workDir, { recursive: true, force: true });
      }
    } catch (err) {
      console.error("Cleanup error:", err);
    }
  }
}

export const smartExecution = new SmartExecutionService();
