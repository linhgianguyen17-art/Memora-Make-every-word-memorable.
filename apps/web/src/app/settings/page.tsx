"use client";

import * as React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { useMemora } from "@/components/providers/memora-provider";
import type { AccentPreference, DictionarySource } from "@/types/memora";

export default function SettingsPage() {
  const { preferences, updatePreferences } = useMemora();
  const [dailyGoal, setDailyGoal] = React.useState(String(preferences.dailyGoal));
  const [accent, setAccent] = React.useState<AccentPreference>(
    preferences.preferredAccent
  );
  const [source] = React.useState<DictionarySource>(preferences.preferredSource);
  const [showVi, setShowVi] = React.useState(preferences.showVietnameseByDefault);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedGoal = Math.max(5, Math.min(200, Number(dailyGoal) || 30));
    setDailyGoal(String(parsedGoal));
    updatePreferences({
      dailyGoal: parsedGoal,
      preferredAccent: accent,
      preferredSource: source,
      showVietnameseByDefault: showVi,
    });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <header>
        <h1 className="font-display text-[28px] font-bold leading-tight">
          Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          Customize your study rhythm, dictionary display, and appearance.
        </p>
      </header>

      <Card className="space-y-4">
        <h2 className="font-display text-base font-semibold">Appearance</h2>
        <div className="max-w-xs">
          <ThemeToggle />
        </div>
        <p className="text-xs text-muted">
          Light and Dark themes use Memora&apos;s Warm Study tokens and persist in
          your browser.
        </p>
      </Card>

      <Card>
        <form onSubmit={handleSave} className="space-y-4">
          <h2 className="font-display text-base font-semibold">
            Learning &amp; Dictionary Preferences
          </h2>

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Daily review goal (5–200 cards)
            </label>
            <Input
              type="number"
              min={5}
              max={200}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(e.target.value)}
              className="max-w-[180px]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">
                Preferred pronunciation accent
              </label>
              <Select
                value={accent}
                onChange={(e) => setAccent(e.target.value as AccentPreference)}
              >
                <option value="uk">British English (UK)</option>
                <option value="us">American English (US)</option>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-muted">
                Active dictionary source
              </label>
              <div className="flex h-10 items-center rounded-[8px] border border-border bg-background px-3 text-sm text-foreground">
                Skypedia English–Vietnamese (CC BY-SA 4.0)
              </div>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={showVi}
              onChange={(e) => setShowVi(e.target.checked)}
              className="h-4 w-4 accent-[var(--memora-primary)]"
            />
            <span>Show Vietnamese translations by default</span>
          </label>

          <div className="pt-2">
            <Button type="submit" variant="primary">
              Save preferences
            </Button>
          </div>
        </form>
      </Card>

      <Card className="space-y-1.5 bg-background/60">
        <h2 className="font-display text-sm font-semibold">
          Demo Mode &amp; Attribution Notice
        </h2>
        <p className="text-xs leading-relaxed text-muted">
          Dictionary entries shown in this frontend build are illustrative mock
          samples modeling the Skypedia English–Vietnamese Dictionary (CC BY-SA
          4.0). Preferences reset when you reload until connected to Supabase.
        </p>
      </Card>
    </div>
  );
}
