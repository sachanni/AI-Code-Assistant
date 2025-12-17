#!/usr/bin/env npx tsx
import pg from "pg";
import * as fs from "fs";
import * as path from "path";

interface MigrationConfig {
  sourceUrl: string;
  targetType: "mysql" | "sqlite" | "postgres" | "json";
  targetPath?: string;
  targetUrl?: string;
}

interface TableSchema {
  name: string;
  columns: ColumnSchema[];
  foreignKeys: ForeignKey[];
}

interface ColumnSchema {
  name: string;
  type: string;
  nullable: boolean;
  defaultValue: string | null;
  isPrimaryKey: boolean;
}

interface ForeignKey {
  column: string;
  refTable: string;
  refColumn: string;
}

const TABLES_ORDER = [
  "users",
  "sessions",
  "projects",
  "files",
  "chat_sessions",
  "chat_messages",
  "architect_reviews",
];

const TYPE_MAPPINGS = {
  mysql: {
    varchar: "VARCHAR(255)",
    text: "LONGTEXT",
    timestamp: "TIMESTAMP",
    integer: "INT",
    jsonb: "JSON",
    uuid: "CHAR(36)",
  },
  sqlite: {
    varchar: "TEXT",
    text: "TEXT",
    timestamp: "TEXT",
    integer: "INTEGER",
    jsonb: "TEXT",
    uuid: "TEXT",
  },
  postgres: {
    varchar: "VARCHAR(255)",
    text: "TEXT",
    timestamp: "TIMESTAMP",
    integer: "INTEGER",
    jsonb: "JSONB",
    uuid: "UUID",
  },
};

async function getSourceData(sourceUrl: string): Promise<Map<string, any[]>> {
  const pool = new pg.Pool({ connectionString: sourceUrl });
  const data = new Map<string, any[]>();

  try {
    for (const table of TABLES_ORDER) {
      try {
        const result = await pool.query(`SELECT * FROM ${table}`);
        data.set(table, result.rows);
        console.log(`  Exported ${result.rows.length} rows from ${table}`);
      } catch (err) {
        console.log(`  Table ${table} not found, skipping...`);
      }
    }
  } finally {
    await pool.end();
  }

  return data;
}

async function getTableSchemas(sourceUrl: string): Promise<TableSchema[]> {
  const pool = new pg.Pool({ connectionString: sourceUrl });
  const schemas: TableSchema[] = [];

  try {
    for (const tableName of TABLES_ORDER) {
      try {
        const columnsResult = await pool.query(`
          SELECT 
            column_name,
            data_type,
            is_nullable,
            column_default,
            (SELECT EXISTS (
              SELECT 1 FROM information_schema.table_constraints tc
              JOIN information_schema.constraint_column_usage ccu 
                ON tc.constraint_name = ccu.constraint_name
              WHERE tc.table_name = c.table_name 
                AND tc.constraint_type = 'PRIMARY KEY'
                AND ccu.column_name = c.column_name
            )) as is_primary
          FROM information_schema.columns c
          WHERE table_name = $1
          ORDER BY ordinal_position
        `, [tableName]);

        if (columnsResult.rows.length === 0) continue;

        const fkResult = await pool.query(`
          SELECT
            kcu.column_name,
            ccu.table_name AS foreign_table_name,
            ccu.column_name AS foreign_column_name
          FROM information_schema.table_constraints AS tc
          JOIN information_schema.key_column_usage AS kcu
            ON tc.constraint_name = kcu.constraint_name
          JOIN information_schema.constraint_column_usage AS ccu
            ON ccu.constraint_name = tc.constraint_name
          WHERE tc.constraint_type = 'FOREIGN KEY'
            AND tc.table_name = $1
        `, [tableName]);

        schemas.push({
          name: tableName,
          columns: columnsResult.rows.map(row => ({
            name: row.column_name,
            type: row.data_type,
            nullable: row.is_nullable === "YES",
            defaultValue: row.column_default,
            isPrimaryKey: row.is_primary,
          })),
          foreignKeys: fkResult.rows.map(row => ({
            column: row.column_name,
            refTable: row.foreign_table_name,
            refColumn: row.foreign_column_name,
          })),
        });
      } catch (err) {
        console.log(`  Schema for ${tableName} not found, skipping...`);
      }
    }
  } finally {
    await pool.end();
  }

  return schemas;
}

function mapColumnType(pgType: string, target: "mysql" | "sqlite" | "postgres"): string {
  const mappings = TYPE_MAPPINGS[target];
  
  if (pgType.includes("character varying") || pgType === "varchar") {
    return mappings.varchar;
  }
  if (pgType === "text") {
    return mappings.text;
  }
  if (pgType.includes("timestamp")) {
    return mappings.timestamp;
  }
  if (pgType === "integer" || pgType === "int4") {
    return mappings.integer;
  }
  if (pgType === "jsonb" || pgType === "json") {
    return mappings.jsonb;
  }
  if (pgType === "uuid") {
    return mappings.uuid;
  }
  
  return mappings.text;
}

function generateMySQLDDL(schemas: TableSchema[]): string {
  let ddl = "-- MySQL Migration Script\n";
  ddl += "-- Generated on " + new Date().toISOString() + "\n\n";
  ddl += "SET FOREIGN_KEY_CHECKS = 0;\n\n";

  for (const schema of schemas) {
    ddl += `DROP TABLE IF EXISTS \`${schema.name}\`;\n`;
    ddl += `CREATE TABLE \`${schema.name}\` (\n`;
    
    const columnDefs = schema.columns.map(col => {
      let def = `  \`${col.name}\` ${mapColumnType(col.type, "mysql")}`;
      if (!col.nullable) def += " NOT NULL";
      if (col.isPrimaryKey) def += " PRIMARY KEY";
      return def;
    });
    
    ddl += columnDefs.join(",\n");
    ddl += "\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n\n";

    for (const fk of schema.foreignKeys) {
      ddl += `ALTER TABLE \`${schema.name}\` ADD CONSTRAINT \`fk_${schema.name}_${fk.column}\` `;
      ddl += `FOREIGN KEY (\`${fk.column}\`) REFERENCES \`${fk.refTable}\`(\`${fk.refColumn}\`);\n`;
    }
    ddl += "\n";
  }

  ddl += "SET FOREIGN_KEY_CHECKS = 1;\n";
  return ddl;
}

function generateSQLiteDDL(schemas: TableSchema[]): string {
  let ddl = "-- SQLite Migration Script\n";
  ddl += "-- Generated on " + new Date().toISOString() + "\n\n";
  ddl += "PRAGMA foreign_keys = OFF;\n\n";

  for (const schema of schemas) {
    ddl += `DROP TABLE IF EXISTS "${schema.name}";\n`;
    ddl += `CREATE TABLE "${schema.name}" (\n`;
    
    const columnDefs = schema.columns.map(col => {
      let def = `  "${col.name}" ${mapColumnType(col.type, "sqlite")}`;
      if (!col.nullable) def += " NOT NULL";
      if (col.isPrimaryKey) def += " PRIMARY KEY";
      return def;
    });
    
    for (const fk of schema.foreignKeys) {
      columnDefs.push(`  FOREIGN KEY ("${fk.column}") REFERENCES "${fk.refTable}"("${fk.refColumn}")`);
    }
    
    ddl += columnDefs.join(",\n");
    ddl += "\n);\n\n";
  }

  ddl += "PRAGMA foreign_keys = ON;\n";
  return ddl;
}

function generatePostgresDDL(schemas: TableSchema[]): string {
  let ddl = "-- PostgreSQL Migration Script\n";
  ddl += "-- Generated on " + new Date().toISOString() + "\n\n";

  ddl += "DO $$ BEGIN\n";
  ddl += "  CREATE TYPE message_role AS ENUM ('user', 'assistant', 'system');\n";
  ddl += "EXCEPTION\n";
  ddl += "  WHEN duplicate_object THEN null;\n";
  ddl += "END $$;\n\n";

  for (const schema of schemas) {
    ddl += `DROP TABLE IF EXISTS "${schema.name}" CASCADE;\n`;
    ddl += `CREATE TABLE "${schema.name}" (\n`;
    
    const columnDefs = schema.columns.map(col => {
      let def = `  "${col.name}" ${mapColumnType(col.type, "postgres")}`;
      if (!col.nullable) def += " NOT NULL";
      if (col.isPrimaryKey) def += " PRIMARY KEY";
      return def;
    });
    
    ddl += columnDefs.join(",\n");
    ddl += "\n);\n\n";

    for (const fk of schema.foreignKeys) {
      ddl += `ALTER TABLE "${schema.name}" ADD CONSTRAINT "fk_${schema.name}_${fk.column}" `;
      ddl += `FOREIGN KEY ("${fk.column}") REFERENCES "${fk.refTable}"("${fk.refColumn}");\n`;
    }
    ddl += "\n";
  }

  return ddl;
}

function generateInsertStatements(
  data: Map<string, any[]>,
  target: "mysql" | "sqlite" | "postgres"
): string {
  let sql = "";
  const quote = target === "mysql" ? "`" : '"';

  for (const table of TABLES_ORDER) {
    const rows = data.get(table);
    if (!rows || rows.length === 0) continue;

    sql += `-- Data for ${table}\n`;

    for (const row of rows) {
      const columns = Object.keys(row);
      const values = columns.map(col => {
        const val = row[col];
        if (val === null) return "NULL";
        if (typeof val === "object") return `'${JSON.stringify(val).replace(/'/g, "''")}'`;
        if (typeof val === "string") return `'${val.replace(/'/g, "''")}'`;
        if (val instanceof Date) return `'${val.toISOString()}'`;
        return String(val);
      });

      sql += `INSERT INTO ${quote}${table}${quote} (${columns.map(c => `${quote}${c}${quote}`).join(", ")}) VALUES (${values.join(", ")});\n`;
    }
    sql += "\n";
  }

  return sql;
}

function exportToJSON(data: Map<string, any[]>, schemas: TableSchema[]): string {
  const exportData = {
    exportedAt: new Date().toISOString(),
    version: "1.0",
    schemas: schemas.map(s => ({
      name: s.name,
      columns: s.columns,
      foreignKeys: s.foreignKeys,
    })),
    data: Object.fromEntries(data),
  };

  return JSON.stringify(exportData, null, 2);
}

async function migrate(config: MigrationConfig) {
  console.log("\n=== Database Migration Tool ===\n");
  console.log(`Source: PostgreSQL`);
  console.log(`Target: ${config.targetType.toUpperCase()}`);
  console.log("");

  console.log("Step 1: Extracting schema...");
  const schemas = await getTableSchemas(config.sourceUrl);
  console.log(`  Found ${schemas.length} tables\n`);

  console.log("Step 2: Exporting data...");
  const data = await getSourceData(config.sourceUrl);
  console.log("");

  const outputDir = config.targetPath || "./migration-output";
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log("Step 3: Generating migration files...");

  if (config.targetType === "json") {
    const jsonExport = exportToJSON(data, schemas);
    const jsonPath = path.join(outputDir, "database-export.json");
    fs.writeFileSync(jsonPath, jsonExport);
    console.log(`  Created: ${jsonPath}`);
  } else {
    let ddl: string;
    switch (config.targetType) {
      case "mysql":
        ddl = generateMySQLDDL(schemas);
        break;
      case "sqlite":
        ddl = generateSQLiteDDL(schemas);
        break;
      case "postgres":
        ddl = generatePostgresDDL(schemas);
        break;
      default:
        throw new Error(`Unsupported target: ${config.targetType}`);
    }

    const schemaPath = path.join(outputDir, `schema-${config.targetType}.sql`);
    fs.writeFileSync(schemaPath, ddl);
    console.log(`  Created: ${schemaPath}`);

    const insertSql = generateInsertStatements(data, config.targetType);
    const dataPath = path.join(outputDir, `data-${config.targetType}.sql`);
    fs.writeFileSync(dataPath, insertSql);
    console.log(`  Created: ${dataPath}`);

    const combinedPath = path.join(outputDir, `full-migration-${config.targetType}.sql`);
    fs.writeFileSync(combinedPath, ddl + "\n" + insertSql);
    console.log(`  Created: ${combinedPath}`);
  }

  const summary = {
    exportedAt: new Date().toISOString(),
    targetDatabase: config.targetType,
    tables: schemas.map(s => s.name),
    rowCounts: Object.fromEntries(
      Array.from(data.entries()).map(([table, rows]) => [table, rows.length])
    ),
  };
  fs.writeFileSync(
    path.join(outputDir, "migration-summary.json"),
    JSON.stringify(summary, null, 2)
  );

  console.log("\n=== Migration Complete ===");
  console.log(`\nOutput directory: ${outputDir}`);
  console.log("\nFiles generated:");
  console.log("  - migration-summary.json (overview of exported data)");
  if (config.targetType === "json") {
    console.log("  - database-export.json (full data export)");
  } else {
    console.log(`  - schema-${config.targetType}.sql (table definitions)`);
    console.log(`  - data-${config.targetType}.sql (insert statements)`);
    console.log(`  - full-migration-${config.targetType}.sql (complete migration)`);
  }

  console.log("\n=== Next Steps ===");
  if (config.targetType === "mysql") {
    console.log("1. Create a new MySQL database");
    console.log("2. Run: mysql -u USER -p DATABASE < full-migration-mysql.sql");
    console.log("3. Update your application's DATABASE_URL to point to MySQL");
  } else if (config.targetType === "sqlite") {
    console.log("1. Run: sqlite3 database.db < full-migration-sqlite.sql");
    console.log("2. Update your application to use SQLite driver");
  } else if (config.targetType === "postgres") {
    console.log("1. Create a new PostgreSQL database");
    console.log("2. Run: psql -U USER -d DATABASE -f full-migration-postgres.sql");
    console.log("3. Update your application's DATABASE_URL");
  } else if (config.targetType === "json") {
    console.log("1. Use database-export.json to import data into any system");
    console.log("2. Parse the JSON and insert into your target database");
  }
}

const args = process.argv.slice(2);
const targetType = (args[0] || "json") as "mysql" | "sqlite" | "postgres" | "json";
const outputPath = args[1] || "./migration-output";

if (!process.env.DATABASE_URL) {
  console.error("Error: DATABASE_URL environment variable is required");
  process.exit(1);
}

const validTargets = ["mysql", "sqlite", "postgres", "json"];
if (!validTargets.includes(targetType)) {
  console.error(`Error: Invalid target type. Use one of: ${validTargets.join(", ")}`);
  process.exit(1);
}

console.log("\nUsage: npx tsx scripts/db-migrate.ts [target] [output-dir]");
console.log("  target: mysql | sqlite | postgres | json (default: json)");
console.log("  output-dir: output directory (default: ./migration-output)\n");

migrate({
  sourceUrl: process.env.DATABASE_URL,
  targetType,
  targetPath: outputPath,
}).catch(err => {
  console.error("Migration failed:", err);
  process.exit(1);
});
