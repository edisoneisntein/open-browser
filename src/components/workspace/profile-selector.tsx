"use client";

import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { workspaceProfiles } from "./profiles";
import type {
  WorkspaceProfile,
  WorkspaceProfileId,
} from "./types";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ProfileSelector({
  activeProfile,
  onChange,
}: {
  activeProfile: WorkspaceProfile;
  onChange: (id: WorkspaceProfileId) => void;
}) {
  const ActiveIcon = activeProfile.icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className="max-w-44 justify-start"
            aria-label={`Modo de trabajo: ${activeProfile.label}`}
          />
        }
      >
        <ActiveIcon data-icon="inline-start" />
        <span className="truncate">{activeProfile.label}</span>
        <ChevronDownIcon data-icon="inline-end" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Modo de trabajo</DropdownMenuLabel>
          {workspaceProfiles.map((profile) => {
            const Icon = profile.icon;
            const selected = profile.id === activeProfile.id;
            return (
              <DropdownMenuItem
                key={profile.id}
                onClick={() => onChange(profile.id)}
                aria-current={selected ? "true" : undefined}
              >
                <Icon />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{profile.label}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {profile.description}
                  </span>
                </span>
                {selected ? <CheckIcon className="ml-auto" /> : null}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
