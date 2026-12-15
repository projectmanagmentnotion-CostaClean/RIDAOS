# Brevo M2M worker in QA

Deployment recorded on 15 December 2026.

## Result

The `dti-notification-worker` function in Ridaos DTI QA is ACTIVE at version 10. The four deployed source files match the source commit `41b5591422c39946f0ab96fc283ed22246f42c5a`. The existing custom worker authorization remains in place and `verify_jwt` remains false.

The transport flag was checked through its SHA-256 digest and matches `false`. The entry point exits before creating a database client, constructing a provider or claiming the outbox unless the flag is exactly `true`. No worker invocation, email, sandbox request or outbox claim was performed.

The owner reported prior CLI verification of the M2M application and its `transactional.email:write` scope, followed by official secret rotation. The implementation uses the documented `client_credentials` token endpoint. OAuth runtime remains pending because no remote token request was authorized in this deployment check.

## Verification

Focused worker, provider and sandbox tests passed 25 of 25. Five local entry-point scenarios with transport disabled and incomplete configuration returned `transport_disabled` without external operations. The previous full suite passed 143 of 143, with lint and build passing on the deployed source commit.

The sandbox probe places `X-Sib-Sandbox: drop` inside the JSON `headers` object, consistent with Brevo's official example. It uses a fixed `.invalid` recipient and has no outbox dependency. The probe was not executed.

## Rollback

The previous version 9 source was saved privately before deployment. Redeploy those three files with the same entry point and `verify_jwt=false` if rollback is required. Keep transport disabled. No rollback has been executed.

## Contract

DPA documentation remains pending for account-specific acceptance and the applicable contracting entity. Public terms and their annexes do not prove account acceptance. No contracts were accepted and no emails were sent.
