param(
  [string]$PostgresBin = ''
)

$ErrorActionPreference = 'Stop'

if (-not $PostgresBin) {
  $candidates = @(
    'C:\Program Files\PostgreSQL\17\bin',
    'C:\Program Files\PostgreSQL\16\bin',
    'C:\Program Files\PostgreSQL\15\bin'
  )
  $PostgresBin = $candidates | Where-Object { Test-Path -LiteralPath (Join-Path $_ 'initdb.exe') } | Select-Object -First 1
}

if (-not $PostgresBin) {
  $initdbCommand = Get-Command initdb.exe -ErrorAction SilentlyContinue
  if ($initdbCommand) { $PostgresBin = Split-Path -Parent $initdbCommand.Source }
}

if (-not $PostgresBin -or -not (Test-Path -LiteralPath (Join-Path $PostgresBin 'initdb.exe'))) {
  throw 'No se encontró PostgreSQL. Pasa -PostgresBin con la carpeta bin de PostgreSQL 15, 16 o 17.'
}

$initdb = Join-Path $PostgresBin 'initdb.exe'
$pgCtl = Join-Path $PostgresBin 'pg_ctl.exe'
$psql = Join-Path $PostgresBin 'psql.exe'
foreach ($required in @($initdb, $pgCtl, $psql)) {
  if (-not (Test-Path -LiteralPath $required)) { throw "Falta el ejecutable requerido: $required" }
}

$tempRoot = [IO.Path]::GetTempPath().TrimEnd('\')
$runPath = Join-Path $tempRoot ("ridaos-dti-concurrency-" + [guid]::NewGuid().ToString('N'))
$dataPath = Join-Path $runPath 'data'
$logPath = Join-Path $runPath 'postgres.log'
$started = $false

function Invoke-PsqlFile([string]$File, [switch]$ExpectFailure) {
  $arguments = @('-h', '127.0.0.1', '-p', "$script:port", '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-f', $File)
  if ($ExpectFailure) {
    $stdoutPath = Join-Path $script:runPath ("expected-failure-" + [guid]::NewGuid().ToString('N') + '.out')
    $stderrPath = Join-Path $script:runPath ("expected-failure-" + [guid]::NewGuid().ToString('N') + '.err')
    $quoted = $arguments | ForEach-Object { '"' + $_.Replace('"', '\"') + '"' }
    $process = Start-Process -FilePath $script:psql -ArgumentList ($quoted -join ' ') -PassThru -Wait -WindowStyle Hidden -RedirectStandardOutput $stdoutPath -RedirectStandardError $stderrPath
    $output = (Get-Content -LiteralPath $stdoutPath -Raw -ErrorAction SilentlyContinue) + (Get-Content -LiteralPath $stderrPath -Raw -ErrorAction SilentlyContinue)
    $exitCode = $process.ExitCode
    if ($exitCode -eq 0) { throw "Se esperaba rechazo SQL; psql terminó correctamente: $output" }
    return $output
  }
  $output = & $script:psql @arguments 2>&1 | Out-String
  $exitCode = $LASTEXITCODE
  if ($exitCode -ne 0) {
    throw "psql falló ($exitCode): $output"
  }
  return $output
}

try {
  New-Item -ItemType Directory -Path $runPath | Out-Null

  $listener = [Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback, 0)
  $listener.Start()
  $port = $listener.LocalEndpoint.Port
  $listener.Stop()

  & $initdb -D $dataPath -A trust -U postgres --no-locale -E UTF8 | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "initdb falló con código $LASTEXITCODE" }

  $pgOptions = "-h 127.0.0.1 -p $port -c listen_addresses=127.0.0.1"
  & $pgCtl -D $dataPath -l $logPath -o $pgOptions start
  if ($LASTEXITCODE -ne 0) {
    Get-Content -LiteralPath $logPath -ErrorAction SilentlyContinue
    throw 'No se pudo iniciar el PostgreSQL temporal.'
  }
  $started = $true

  $bootstrapPath = Join-Path $runPath 'bootstrap.sql'
  @'
create role anon nologin;
create role authenticated nologin;
create role service_role nologin;
create schema auth;
create schema dti_private;
create table auth.users(id uuid primary key);
create table public.dti_staff_permissions(
  user_id uuid not null references auth.users(id),
  permission text not null,
  constraint dti_staff_permissions_permission_check
    check(permission in ('review_artwork','manage_quotes','manage_production','manage_payments')),
  primary key(user_id,permission)
);
create table public.dti_notification_outbox(
  id uuid primary key,
  delivery_status text not null check(delivery_status in ('pending','processing','sent','retry','failed','uncertain')),
  attempt_count integer not null,
  available_at timestamptz not null default now(),
  claimed_at timestamptz,
  sent_at timestamptz,
  uncertain_at timestamptz,
  last_error_code text,
  check ((delivery_status='sent')=(sent_at is not null)),
  check ((delivery_status='uncertain')=(uncertain_at is not null))
);
insert into auth.users values ('11111111-1111-4111-8111-111111111111');
insert into public.dti_staff_permissions(user_id,permission) values
  ('11111111-1111-4111-8111-111111111111','review_artwork'),
  ('11111111-1111-4111-8111-111111111111','manage_quotes'),
  ('11111111-1111-4111-8111-111111111111','manage_production'),
  ('11111111-1111-4111-8111-111111111111','manage_payments');
insert into public.dti_notification_outbox(id,delivery_status,attempt_count,uncertain_at)
values ('22222222-2222-4222-8222-222222222222','uncertain',2,now());
insert into public.dti_notification_outbox(id,delivery_status,attempt_count,available_at)
values
  ('33333333-3333-4333-8333-333333333331','pending',0,'2026-12-01 10:00:00+00'),
  ('33333333-3333-4333-8333-333333333332','pending',1,'2026-12-01 10:01:00+00'),
  ('33333333-3333-4333-8333-333333333333','pending',2,'2026-12-01 10:02:00+00'),
  ('33333333-3333-4333-8333-333333333334','pending',3,'2026-12-01 10:03:00+00'),
  ('33333333-3333-4333-8333-333333333335','pending',4,'2026-12-01 10:04:00+00'),
  ('33333333-3333-4333-8333-333333333336','pending',5,'2026-12-01 10:05:00+00'),
  ('33333333-3333-4333-8333-333333333337','pending',0,'2026-12-01 10:06:00+00');
create table public.pending_snapshot as
  select id, delivery_status, attempt_count, available_at, claimed_at, sent_at, uncertain_at, last_error_code
  from public.dti_notification_outbox where delivery_status='pending';
'@ | Set-Content -LiteralPath $bootstrapPath -Encoding utf8
  Invoke-PsqlFile $bootstrapPath | Out-Null
  $migrationDirectory = Join-Path (Split-Path -Parent (Split-Path -Parent $PSScriptRoot)) 'supabase\migrations'
  $migrationFiles = @(Get-ChildItem -LiteralPath $migrationDirectory -Filter '*_dti_notification_reconciliation.sql')
  if ($migrationFiles.Count -ne 1) { throw "Se esperaba una única migración DTI de conciliación; se encontraron $($migrationFiles.Count)." }
  $migrationPath = $migrationFiles[0].FullName
  Invoke-PsqlFile $migrationPath | Out-Null

  $pendingVerifyPath = Join-Path $runPath 'verify-pending.sql'
  @'
select
  (select count(*) from public.pending_snapshot)::text || '|' ||
  (select count(*) from (
    (select id,delivery_status,attempt_count,available_at,claimed_at,sent_at,uncertain_at,last_error_code
      from public.dti_notification_outbox where delivery_status='pending'
     except
     select id,delivery_status,attempt_count,available_at,claimed_at,sent_at,uncertain_at,last_error_code
      from public.pending_snapshot)
    union all
    (select id,delivery_status,attempt_count,available_at,claimed_at,sent_at,uncertain_at,last_error_code
      from public.pending_snapshot
     except
     select id,delivery_status,attempt_count,available_at,claimed_at,sent_at,uncertain_at,last_error_code
      from public.dti_notification_outbox where delivery_status='pending')
  ) changed)::text || '|' ||
  (select count(*) from public.dti_notification_reconciliations r
    join public.pending_snapshot s on s.id=r.outbox_id)::text || '|' ||
  (select count(*) from public.dti_staff_permissions
    where permission in ('review_artwork','manage_quotes','manage_production','manage_payments'))::text || '|' ||
  has_table_privilege('service_role','public.dti_notification_reconciliations','select')::text || '|' ||
  has_table_privilege('service_role','public.dti_notification_reconciliations','insert')::text || '|' ||
  has_table_privilege('service_role','public.dti_notification_reconciliations','update')::text || '|' ||
  has_table_privilege('service_role','public.dti_notification_reconciliations','delete')::text || '|' ||
  has_table_privilege('anon','public.dti_notification_reconciliations','select')::text || '|' ||
  has_table_privilege('authenticated','public.dti_notification_reconciliations','select')::text || '|' ||
  has_function_privilege('service_role','public.dti_resolve_customer_notification(uuid,uuid,text,text,text,text,text)','execute')::text || '|' ||
  has_function_privilege('anon','public.dti_resolve_customer_notification(uuid,uuid,text,text,text,text,text)','execute')::text || '|' ||
  (select relrowsecurity::text from pg_class where oid='public.dti_notification_reconciliations'::regclass)::text || '|' ||
  (select coalesce(reloptions, '{}'::text[]) @> array['security_invoker=true']
    from pg_class where oid='public.dti_notification_reconciliation_audit'::regclass)::text;
'@ | Set-Content -LiteralPath $pendingVerifyPath -Encoding utf8
  $pendingVerifyArgs = @('-h','127.0.0.1','-p',"$port",'-U','postgres','-d','postgres','-A','-t','-v','ON_ERROR_STOP=1','-f',$pendingVerifyPath)
  $pendingVerification = (& $psql @pendingVerifyArgs | Out-String).Trim()
  $expectedPendingVerification = '7|0|0|4|true|false|false|false|false|false|true|false|true|true'
  if ($LASTEXITCODE -ne 0 -or $pendingVerification -ne $expectedPendingVerification) {
    throw "Las filas pending no quedaron intactas tras aplicar la migración: $pendingVerification"
  }

  $grantPath = Join-Path $runPath 'grant.sql'
  "insert into public.dti_staff_permissions values ('11111111-1111-4111-8111-111111111111','manage_notifications');" |
    Set-Content -LiteralPath $grantPath -Encoding utf8
  Invoke-PsqlFile $grantPath | Out-Null

  $firstPath = Join-Path $runPath 'first-resolution.sql'
  @'
begin;
select public.dti_resolve_customer_notification(
  '22222222-2222-4222-8222-222222222222',
  '11111111-1111-4111-8111-111111111111',
  'uncertain', 'confirmed_sent', 'brevo_log', repeat('a',64), 'operation_concurrent_first_123'
);
select pg_sleep(2);
commit;
'@ | Set-Content -LiteralPath $firstPath -Encoding utf8

  $secondPath = Join-Path $runPath 'second-resolution.sql'
  @'
select public.dti_resolve_customer_notification(
  '22222222-2222-4222-8222-222222222222',
  '11111111-1111-4111-8111-111111111111',
  'uncertain', 'confirmed_not_sent_retry', 'brevo_log', repeat('b',64), 'operation_concurrent_second_123'
);
'@ | Set-Content -LiteralPath $secondPath -Encoding utf8

  $firstOutput = Join-Path $runPath 'first.out'
  $firstError = Join-Path $runPath 'first.err'
  $quoted = @('-h', '127.0.0.1', '-p', "$port", '-U', 'postgres', '-d', 'postgres', '-v', 'ON_ERROR_STOP=1', '-f', $firstPath) |
    ForEach-Object { '"' + $_.Replace('"', '\"') + '"' }
  $firstProcess = Start-Process -FilePath $psql -ArgumentList ($quoted -join ' ') -PassThru -WindowStyle Hidden -RedirectStandardOutput $firstOutput -RedirectStandardError $firstError

  Start-Sleep -Milliseconds 350
  $secondOutput = Invoke-PsqlFile $secondPath -ExpectFailure
  $firstProcess.WaitForExit()
  $firstDetails = (Get-Content -LiteralPath $firstOutput -Raw -ErrorAction SilentlyContinue) + (Get-Content -LiteralPath $firstError -Raw -ErrorAction SilentlyContinue)
  if ($firstDetails -match '(?im)\bERROR:' -or $firstDetails -notmatch '"status": "sent"' -or $firstDetails -notmatch 'COMMIT') {
    throw "La primera resolución no confirmó y confirmó la transacción: $firstDetails"
  }
  if ($secondOutput -notmatch 'notification_state_conflict') {
    throw "La segunda sesión no fue rechazada por estado obsoleto: $secondOutput"
  }

  $verifyPath = Join-Path $runPath 'verify.sql'
  @'
select
  o.delivery_status || '|' || count(r.id)::text || '|' || min(r.decision) || '|' ||
  min(r.actor_user_id::text) || '|' || min(r.evidence_digest)
from public.dti_notification_outbox o
left join public.dti_notification_reconciliations r on r.outbox_id=o.id
where o.id='22222222-2222-4222-8222-222222222222'
group by o.delivery_status;
'@ | Set-Content -LiteralPath $verifyPath -Encoding utf8
  $verifyArgs = @('-h', '127.0.0.1', '-p', "$port", '-U', 'postgres', '-d', 'postgres', '-A', '-t', '-v', 'ON_ERROR_STOP=1', '-f', $verifyPath)
  $verification = (& $psql @verifyArgs | Out-String).Trim()
  if ($LASTEXITCODE -ne 0) { throw 'No se pudo consultar la postcondición de auditoría.' }
  $expected = 'sent|1|confirmed_sent|11111111-1111-4111-8111-111111111111|' + ('a' * 64)
  if ($verification -ne $expected) { throw "Auditoría o estado inesperado: $verification" }

  Write-Output 'Resultado: PASS'
  Write-Output 'Conexiones independientes: 2 psql sessions'
  Write-Output 'Transacción 1: confirmó sent y mantuvo la fila bloqueada durante 2 s.'
  Write-Output 'Transacción 2: recibió notification_state_conflict tras esperar el bloqueo.'
  Write-Output 'Auditoría: exactamente una resolución válida, con actor y evidencia esperados.'
  Write-Output 'Filas pending: 7/7 intactas, sin cambios de columnas ni entradas de auditoría.'
  Write-Output 'Permisos: cuatro permisos existentes conservados; auditoría solo lectura para service_role y no expuesta a anon/authenticated.'
  Write-Output 'RPC: solo service_role puede ejecutar; tabla audit con RLS y vista security_invoker.'
} finally {
  if ($started) { & $pgCtl -D $dataPath -m fast stop | Out-Null }
  $resolved = Resolve-Path -LiteralPath $runPath -ErrorAction SilentlyContinue
  if ($resolved) {
    $target = $resolved.Path
    if ($target.StartsWith($tempRoot + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase) -and
      [IO.Path]::GetFileName($target).StartsWith('ridaos-dti-concurrency-', [StringComparison]::Ordinal)) {
      Remove-Item -LiteralPath $target -Recurse -Force
    } else {
      throw 'El directorio temporal no coincide con la ruta esperada; no se eliminó.'
    }
  }
}
