import { useSettings, type PluginSurfaceProps } from "@getpaseo/plugin/client";
import {
  SettingsAction,
  SettingsCard,
  SettingsInput,
  SettingsRow,
  SettingsSection,
  SettingsSwitch,
} from "@getpaseo/plugin/client/ui";
import { Icon } from "@getpaseo/plugin/client/react-native";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { releasePointerFocus } from "./web";
import {
  ALL_BLOCKS,
  ALWAYS_TAUGHT,
  BLOCK_GROUPS,
  buildFullInstructions,
  CODE_WORK_HIDDEN,
  WEB_BLOCKS,
  type BlockName,
} from "../shared/instructions";
import { genuiSettings, parseFolders } from "../shared/settings";

type Theme = PluginSurfaceProps["theme"];

function sameBlocks(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((name) => b.includes(name));
}

function BlockChip({
  name,
  on,
  needsWeb,
  theme,
  onPress,
}: {
  name: BlockName;
  on: boolean;
  needsWeb: boolean;
  theme: Theme;
  onPress(): void;
}) {
  // Two looks only: taught is filled with the accent and ticked; left out is an outline, struck through.
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      accessibilityLabel={`${name}${needsWeb ? ", needs web lookups" : ""}`}
      onPress={(event) => {
        releasePointerFocus(event.nativeEvent);
        onPress();
      }}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: on ? theme.colors.accent : theme.colors.border,
        backgroundColor: on ? theme.colors.accent : "transparent",
        opacity: needsWeb ? 0.55 : 1,
      }}
    >
      {on ? <Icon name="Check" size={12} color={theme.colors.accentForeground} /> : null}
      <Text
        style={{
          color: on ? theme.colors.accentForeground : theme.colors.foregroundMuted,
          fontSize: theme.fontSize?.sm ?? 13,
          textDecorationLine: on ? "none" : "line-through",
        }}
      >
        {name === "app" ? "```app" : name}
      </Text>
    </Pressable>
  );
}

export function GenUiSettingsScreen({ theme }: PluginSurfaceProps) {
  const settings = useSettings(genuiSettings);
  const [folders, setFolders] = React.useState<string | null>(null);
  const [hiddenDraft, setHiddenDraft] = React.useState<readonly string[] | null>(null);

  if (settings.status === "loading") {
    return (
      <View style={{ padding: 16 }}>
        <Text style={{ color: theme.colors.foregroundMuted, fontSize: 13 }}>Loading settings…</Text>
      </View>
    );
  }

  if (settings.status !== "ready") {
    return (
      <View style={{ padding: 16 }}>
        <Text style={{ color: theme.colors.statusDanger, fontSize: 13 }}>{settings.error}</Text>
      </View>
    );
  }

  const { values, revision, save } = settings;
  const hidden = hiddenDraft ?? values.hiddenBlocks;
  const toggleable = ALL_BLOCKS.filter((name) => !ALWAYS_TAUGHT.includes(name));
  const taughtCount = toggleable.filter((name) => !hidden.includes(name)).length;
  const size = buildFullInstructions({
    webLookups: values.webLookups,
    extraFolders: parseFolders(values.extraFolders),
    hiddenBlocks: hidden,
  }).length;
  const allSize = buildFullInstructions({ webLookups: values.webLookups }).length;
  const changed = hiddenDraft !== null && !sameBlocks(hiddenDraft, values.hiddenBlocks);
  const toggle = (name: BlockName) =>
    setHiddenDraft(hidden.includes(name) ? hidden.filter((other) => other !== name) : [...hidden, name]);

  return (
    <View style={{ gap: 16 }}>
      <SettingsSection title="Agent instructions">
        <SettingsCard>
          <SettingsSwitch
            label="Automatically teach agents Generative UI"
            hint="Adds the ```ui reference to each agent's instructions when it opens. Agents created before this version keep the text they started with."
            value={values.autoInstructions}
            onValueChange={(autoInstructions) => {
              void save({ ...values, autoInstructions }, revision);
            }}
          />
          <SettingsSwitch
            label="Ask agents to fix broken blocks"
            hint="When a reply has ```ui blocks that show as errors, send the agent one follow-up to rewrite them. The follow-up is a new turn, so the chat shows as unread again when it ends."
            value={values.autoRepair}
            onValueChange={(autoRepair) => {
              void save({ ...values, autoRepair }, revision);
            }}
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Blocks agents learn">
        <SettingsCard>
          <SettingsRow
            label={`${taughtCount} of ${toggleable.length} blocks · about ${Math.round(size / 4).toLocaleString()} tokens`}
            hint={`Tap a block to leave it out of the instructions; agents can still write it, and it still renders. ${ALWAYS_TAUGHT.join(", ")} are always taught. All blocks come to about ${Math.round(allSize / 4).toLocaleString()} tokens. Agents get the change the next time they open; reload the plugin to reopen them all.`}
          />
          {BLOCK_GROUPS.map(({ group, blocks }) => {
            const shown = blocks.filter((name) => !ALWAYS_TAUGHT.includes(name));
            if (shown.length === 0) return null;
            return (
              <SettingsRow key={group} label={group}>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, paddingTop: 6 }}>
                  {shown.map((name) => (
                    <BlockChip
                      key={name}
                      name={name}
                      on={!hidden.includes(name)}
                      needsWeb={!values.webLookups && WEB_BLOCKS.includes(name)}
                      theme={theme}
                      onPress={() => toggle(name)}
                    />
                  ))}
                </View>
              </SettingsRow>
            );
          })}
          <SettingsAction
            label="Presets"
            hint={`Code work leaves out ${CODE_WORK_HIDDEN.length} blocks: tool reports, web timings, image sets, places, planning and learning. Apply to save either.`}
            actionLabel="Code work"
            onPress={() => setHiddenDraft([...CODE_WORK_HIDDEN])}
          />
          <SettingsAction label="Teach every block" actionLabel="All blocks" onPress={() => setHiddenDraft([])} />
          <SettingsAction
            label={changed ? "Unsaved block changes" : "Block selection saved"}
            actionLabel="Apply"
            disabled={!changed}
            onPress={() => {
              if (hiddenDraft === null) return;
              void save({ ...values, hiddenBlocks: [...hiddenDraft] }, revision).then(() => setHiddenDraft(null));
            }}
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Sidebar">
        <SettingsCard>
          <SettingsSwitch
            label="Show Gen-UI Gallery in the sidebar"
            hint="The gallery stays available as a workspace and Explorer panel when the sidebar item is hidden."
            value={values.sidebarItem}
            onValueChange={(sidebarItem) => {
              void save({ ...values, sidebarItem }, revision);
            }}
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Network and web lookups">
        <SettingsCard>
          <SettingsSwitch
            label="Web lookups"
            hint="Lets ImageSearch (Wikimedia Commons), Map (Photon geocoding and OpenStreetMap tiles), and https Image links fetch through the Paseo daemon with private-IP protection and caching. While off, agents are not taught ImageSearch or Map."
            value={values.webLookups}
            onValueChange={(webLookups) => {
              void save({ ...values, webLookups }, revision);
            }}
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Files">
        <SettingsCard>
          <SettingsInput
            label="Extra folders"
            hint="Comma-separated folders, besides the workspace, the system temp folder and pasted attachments, that Load, Snippet and Image can read."
            initialValue={values.extraFolders}
            placeholder="~/dev/scratch"
            onChangeText={setFolders}
          />
          <SettingsAction
            label="Apply folder changes"
            actionLabel="Save"
            disabled={folders === null || folders === values.extraFolders}
            onPress={() => {
              if (folders !== null) void save({ ...values, extraFolders: folders }, revision);
            }}
          />
        </SettingsCard>
      </SettingsSection>
    </View>
  );
}
