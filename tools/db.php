<?php
/**
 * DB CLI tool — run from project root:
 *   php tools/db.php <command> [args]
 *
 * Commands:
 *   tables                          list all tables with row counts
 *   describe <table>               show columns + types
 *   count <table>                  row count
 *   select <table> [limit] [where] fetch rows (limit default 20)
 *   insert <table> <json>          insert a row, e.g. '{"name":"x","email":"y"}'
 *   update <table> <json> <where>  update rows, e.g. '{"name":"y"}' "id=1"
 *   delete <table> <where>         delete rows matching where, e.g. "id=5"
 *   sql <query>                    run raw SQL (SELECT returns rows; others return affected count)
 *   truncate <table>               empty a table (keeps structure)
 */

require_once __DIR__ . '/../api/db.php';

$args = array_slice($argv, 1);
$cmd  = $args[0] ?? null;

if (!$cmd) {
    usage();
    exit(0);
}

$pdo = db_connect();

switch ($cmd) {

    case 'tables':
        $tables = $pdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
        $out = [];
        foreach ($tables as $t) {
            $count = $pdo->query("SELECT COUNT(*) FROM `$t`")->fetchColumn();
            $out[] = ['table' => $t, 'rows' => (int)$count];
        }
        output($out);
        break;

    case 'describe':
        $table = $args[1] ?? die_err("Usage: describe <table>\n");
        $cols  = $pdo->query("SHOW COLUMNS FROM `$table`")->fetchAll();
        output($cols);
        break;

    case 'count':
        $table = $args[1] ?? die_err("Usage: count <table>\n");
        $count = $pdo->query("SELECT COUNT(*) FROM `$table`")->fetchColumn();
        output(['table' => $table, 'rows' => (int)$count]);
        break;

    case 'select':
        $table = $args[1] ?? die_err("Usage: select <table> [limit] [where]\n");
        $limit = isset($args[2]) && is_numeric($args[2]) ? (int)$args[2] : 20;
        $where = '';
        // where can be arg 3 (if arg 2 was numeric) or arg 2 (if no limit given)
        if (isset($args[2]) && !is_numeric($args[2])) {
            $where = $args[2];
            $limit = 20;
        } elseif (isset($args[3])) {
            $where = $args[3];
        }
        $sql  = "SELECT * FROM `$table`" . ($where ? " WHERE $where" : '') . " LIMIT $limit";
        $rows = $pdo->query($sql)->fetchAll();
        output($rows);
        break;

    case 'insert':
        $table = $args[1] ?? die_err("Usage: insert <table> <json>\n");
        $data  = json_decode($args[2] ?? '{}', true);
        if (!$data) die_err("Invalid JSON\n");
        $cols  = implode(', ', array_map(fn($k) => "`$k`", array_keys($data)));
        $phs   = implode(', ', array_map(fn($k) => ":$k", array_keys($data)));
        $stmt  = $pdo->prepare("INSERT INTO `$table` ($cols) VALUES ($phs)");
        $stmt->execute($data);
        output(['inserted' => true, 'id' => (int)$pdo->lastInsertId()]);
        break;

    case 'update':
        $table = $args[1] ?? die_err("Usage: update <table> <json> <where>\n");
        $data  = json_decode($args[2] ?? '{}', true);
        $where = $args[3] ?? die_err("Usage: update <table> <json> <where>\n");
        if (!$data) die_err("Invalid JSON\n");
        $set  = implode(', ', array_map(fn($k) => "`$k` = :$k", array_keys($data)));
        $stmt = $pdo->prepare("UPDATE `$table` SET $set WHERE $where");
        $stmt->execute($data);
        output(['updated' => true, 'affected' => $stmt->rowCount()]);
        break;

    case 'delete':
        $table = $args[1] ?? die_err("Usage: delete <table> <where>\n");
        $where = $args[2] ?? die_err("Usage: delete <table> <where>\n");
        $stmt  = $pdo->prepare("DELETE FROM `$table` WHERE $where");
        $stmt->execute();
        output(['deleted' => true, 'affected' => $stmt->rowCount()]);
        break;

    case 'sql':
        $query = $args[1] ?? die_err("Usage: sql <query>\n");
        $stmt  = $pdo->query($query);
        $rows  = $stmt->fetchAll();
        output($rows ?: ['affected' => $stmt->rowCount()]);
        break;

    case 'sqlfile':
        $file = $args[1] ?? die_err("Usage: sqlfile <path>\n");
        if (!file_exists($file)) die_err("File not found: $file\n");
        $pdo->exec("SET NAMES utf8mb4");
        $sql = file_get_contents($file);
        $statements = array_filter(array_map('trim', explode(';', $sql)));
        $totalAffected = 0;
        $lastRows = [];
        foreach ($statements as $statement) {
            if ($statement === '' || stripos($statement, 'SET NAMES') === 0) continue;
            $stmt = $pdo->query($statement);
            $rows = $stmt->fetchAll();
            if ($rows) {
                $lastRows = $rows;
            } else {
                $totalAffected += $stmt->rowCount();
            }
        }
        output($lastRows ?: ['affected' => $totalAffected]);
        break;

    case 'truncate':
        $table = $args[1] ?? die_err("Usage: truncate <table>\n");
        $pdo->exec("TRUNCATE TABLE `$table`");
        output(['truncated' => $table]);
        break;

    default:
        die_err("Unknown command: $cmd\n");
}

function output(mixed $data): void {
    echo json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n";
}

function die_err(string $msg): never {
    fwrite(STDERR, $msg);
    exit(1);
}

function usage(): void {
    echo <<<USAGE
php tools/db.php <command> [args]

  tables                          list all tables with row counts
  describe <table>               show columns + types
  count <table>                  row count
  select <table> [limit] [where] fetch rows  (default limit 20)
  insert <table> <json>          insert row
  update <table> <json> <where>  update rows
  delete <table> <where>         delete rows
  sql "<query>"                  run raw SQL
  truncate <table>               empty table

USAGE;
}
