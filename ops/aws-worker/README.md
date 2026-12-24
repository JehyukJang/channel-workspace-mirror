# AWS Worker Deployment

This directory contains the operational pieces for running the persistent indexer worker on an
Ubuntu EC2 instance.

The Vercel deployment remains the public mirror and observer API. The EC2 worker is only responsible
for running `npm run indexer:run` on a persistent filesystem so the private-state CLI recovery index
and raw RPC history survive between runs.

## Minimum EC2 Shape

Use a small Ubuntu instance with an EBS volume. For AWS free-tier style operation, keep the design to
EC2 plus EBS only:

- instance: `t3.micro` or another free-tier eligible small Linux instance
- disk: gp3 EBS, at least 20 GB; increase it if the CLI workspace grows
- networking: SSH from your IP only
- avoid: load balancers, NAT gateways, RDS, Elastic IPs, or other always-billed resources

## Required Secrets

Create `/etc/channel-workspace-mirror.env` on the EC2 host with:

```bash
DATABASE_URL=postgresql://...
BLOB_READ_WRITE_TOKEN=...
ADMIN_TOKEN=...
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=...
APP_REPO_URL=https://github.com/<owner>/<repo>.git
APP_BRANCH=main
NODE_MAJOR=22
```

The runtime RPC URL and RPC limits are not stored in this file. They are read from Neon through the
admin-config API and used by `npm run indexer:run`.

`TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` are required for mirror upload completion alerts. The
worker sends a Telegram message after every due mirror publish attempt with either the success or
failure result. Telegram delivery failures are logged, but they do not replace the original worker
result.

## Install

Copy or clone this repository on the EC2 host, then run:

```bash
sudo bash ops/aws-worker/bootstrap-ubuntu.sh
```

If `/etc/channel-workspace-mirror.env` does not exist, the script creates a placeholder and stops.
Fill in real values and run the script again.

## Operation

The bootstrap script installs:

- `channel-workspace-mirror-indexer.service`
- `channel-workspace-mirror-indexer-boot.service`

The repository-managed boot service runs `npm run indexer:run` once when the instance starts with
the EC2 instance tag `StartMode=daily`, then schedules an instance shutdown. The EC2 instance is
expected to stay stopped by default and be started by AWS EventBridge Scheduler at `07:00 UTC`,
which is 15:00 in Asia/Singapore. Mirror publishing runs once per Singapore calendar day at the
first worker execution at or after 15:00 Asia/Singapore.

After each boot-run attempt, the boot service prunes
`/var/lib/channel-workspace-mirror/tokamak-private-channels/workspace-rebuild-backups/mainnet` so
only the latest two rebuild backup directories remain.

Useful commands:

```bash
sudo systemctl status channel-workspace-mirror-indexer-boot.service
sudo systemctl start channel-workspace-mirror-indexer.service
sudo journalctl -u channel-workspace-mirror-indexer.service -n 200 --no-pager
```

The private-state CLI workspace lives under `/var/lib/channel-workspace-mirror` because the systemd
service runs as the `channelmirror` system user with that home directory.

The worker uses the package manifest and lockfile in `ops/aws-worker/cli`. On first use it runs
`npm ci --install-strategy=shallow` in a staging directory under `~/.private-state-cli/locked`.
Subsequent runs reuse the installation keyed by the two files' contents. To upgrade, update the
manifest and lockfile together and verify the installed dependency tree on Linux before deployment.
The previous installation remains available if the new installation fails.

## Repository-Managed Updates

`ops/aws-worker/update-worker.sh` is the source of truth for updating the EC2 worker after a remote
push. Pushes to `JehyukJang/channel-workspace-mirror` on `main` trigger deployment only for the
worker paths and shared dependencies listed in `.github/workflows/deploy-ec2-worker.yml`.
GitHub Actions opens SSH for the runner IP, verifies the host key, streams the update script
to the EC2 host, and removes the temporary SSH rule after deployment.

Deployments require a stopped instance and refuse to start from 06:30 to 08:05 UTC to protect
the daily 07:00 UTC run. Retry a blocked deployment from the Actions UI on `main` once the
window has passed and the instance has stopped. The deployment role must trust only the
personal fork's `main` branch. The instance checkout must use the same HTTPS origin.

The update script:

- makes `channelmirror` the owner of `/opt/channel-workspace-mirror`
- checks the origin and deploys the triggering commit from the configured branch
- runs `npm ci`
- installs the repository-managed manual and boot-run systemd services
- reloads systemd, disables the old timer, and enables the boot-run service

Secrets remain in `/etc/channel-workspace-mirror.env`; the update script does not print or replace
that file.

The GitHub Actions workflow expects these repository variables:

- `AWS_REGION`
- `AWS_ROLE_ARN`
- `EC2_INSTANCE_ID`
- `EC2_PORT`
- `EC2_SECURITY_GROUP_ID`
- `EC2_USER`
- `EC2_HOST_KEY` (the verified SSH host key type and public key)

It expects this repository secret:

- `EC2_SSH_PRIVATE_KEY`
