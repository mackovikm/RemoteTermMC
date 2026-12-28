import type { HealthStatus } from '../../types';
import { Separator } from '../ui/separator';
import { tr } from '../../i18n';

const REPO_URL = 'https://github.com/mackovikm/RemoteTermMC';
const UPSTREAM_URL = 'https://github.com/statico/remoteterm-meshcore';

export function SettingsAboutSection({
  health,
  className,
}: {
  health?: HealthStatus | null;
  className?: string;
}) {
  const version = health?.app_info?.version ?? 'unknown';
  const commit = health?.app_info?.commit_hash;

  return (
    <div className={className}>
      <div className="space-y-6">
        {/* Version */}
        <div className="text-center space-y-1">
          <h3 className="text-lg font-semibold">{tr("RemoteTerm for MeshCore")}</h3>
          <div className="text-sm text-muted-foreground">
            v{version}
            {commit ? (
              <>
                <span className="mx-1.5">·</span>
                <span className="font-mono text-xs" title={commit}>
                  {commit}
                </span>
              </>
            ) : null}
          </div>
        </div>

        <Separator />

        {/* About this edition */}
        <div className="text-sm text-center space-y-2">
          <p>{tr('.NET edition: the server is rewritten in C#, for Linux and Windows.')}</p>
          <p className="text-muted-foreground">
            {tr(
              'Added: Czech and English interface, packet path in replies, repeater lists from the web and import, room servers, built-in documentation.'
            )}
          </p>
        </div>

        <Separator />

        <div className="flex justify-center gap-4 text-sm">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            {tr('GitHub')}
          </a>
          <a
            href={`${REPO_URL}/issues`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            {tr('Report a Bug')}
          </a>
        </div>

        <Separator />

        {/* Origin & License - MIT requires keeping the original notice */}
        <div className="text-sm text-center space-y-2">
          <p>
            {tr('Based on Remote-Terminal-for-MeshCore by Jack Kingsman.')}{' '}
            <a
              href={UPSTREAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              {tr('Original project')}
            </a>
          </p>
          <p>
            {tr('Licensed under the')}{' '}
            <a
              href={`${UPSTREAM_URL}/blob/main/LICENSE.md`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              {tr('MIT License')}
            </a>
          </p>
        </div>

        <Separator />

        <p className="text-sm text-center text-muted-foreground">
          {tr('Built for')}{' '}
          <a
              href="https://github.com/meshcore-dev/MeshCore"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              MeshCore
            </a>
        </p>
      </div>
    </div>
  );
}
