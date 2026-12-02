import { CloudOffIcon, RefreshCwIcon } from "lucide-react";
import type { OpenCodeStatus } from "@/lib/contracts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export function ServiceStatus({
  status,
  checking,
  onRetry,
  compact = false,
}: {
  status: OpenCodeStatus;
  checking: boolean;
  onRetry: () => void;
  compact?: boolean;
}) {
  const label = checking
    ? "Comprobando"
    : status.connected
      ? `OpenCode ${status.version ?? "conectado"}`
      : "OpenCode desconectado";

  return (
    <div className="flex items-center gap-1.5">
      <Badge variant="outline" className="gap-1.5 font-normal">
        {checking ? (
          <Spinner />
        ) : status.connected ? (
          <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
        ) : (
          <CloudOffIcon aria-hidden="true" />
        )}
        {compact && status.connected ? "Conectado" : label}
      </Badge>
      {!status.connected && !checking ? (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onRetry}
          aria-label="Reintentar conexión con OpenCode"
        >
          <RefreshCwIcon />
        </Button>
      ) : null}
    </div>
  );
}
