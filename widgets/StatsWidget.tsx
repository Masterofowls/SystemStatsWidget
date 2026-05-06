import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';
import { AllStats } from '../modules/system-stats/src';

function mbToGb(mb: number): string {
  return (mb / 1024).toFixed(1);
}

function usageColor(percent: number): string {
  if (percent < 60) return '#4ade80';
  if (percent < 80) return '#facc15';
  return '#f87171';
}

function tempColor(temp: number): string {
  if (temp < 50) return '#4ade80';
  if (temp < 70) return '#facc15';
  return '#f87171';
}

function Bar({ percent, color }: { percent: number; color: string }) {
  const filled = Math.max(1, Math.min(100, Math.round(percent)));
  const empty  = 100 - filled;
  return (
    <FlexWidget
      style={{ flexDirection: 'row', width: 'match_parent', height: 6, borderRadius: 3, overflow: 'hidden', marginVertical: 3 }}
    >
      <FlexWidget style={{ flex: filled, height: 6, background: color }} />
      <FlexWidget style={{ flex: empty,  height: 6, background: '#2a2a3e' }} />
    </FlexWidget>
  );
}

export interface WidgetProps {
  stats: AllStats | null;
  updatedAt: string;
}

export function StatsWidget({ stats, updatedAt }: WidgetProps) {
  const memPct   = stats ? Math.round(stats.memUsedPercent) : 0;
  const cpuPct   = stats ? Math.round(stats.cpuUsagePercent) : 0;
  const temp     = stats ? stats.cpuTempC : 0;
  const memColor = usageColor(memPct);
  const cpuColor = usageColor(cpuPct);
  const tColor   = tempColor(temp);

  const usedGb   = stats ? mbToGb(stats.memUsedMb)   : '?';
  const totalGb  = stats ? mbToGb(stats.memTotalMb)  : '?';
  const nativeGb = stats ? mbToGb(stats.memNativeMb) : '?';
  const sharedGb = stats ? mbToGb(stats.memSharedMb) : '?';

  return (
    <FlexWidget
      clickAction="REFRESH_STATS"
      style={{ flexDirection: 'column', background: '#12122a', borderRadius: 16, padding: 14, width: 'match_parent', height: 'match_parent' }}
    >
      {/* Header */}
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <TextWidget text="⚡ SysStats" style={{ color: '#a0a0ff', fontSize: 13, fontFamily: 'sans-serif-medium' }} />
        <TextWidget text={`↻ ${updatedAt}`} style={{ color: '#555577', fontSize: 10, fontFamily: 'sans-serif' }} />
      </FlexWidget>

      {/* RAM */}
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 1 }}>
        <TextWidget text="RAM" style={{ color: '#888899', fontSize: 11, fontFamily: 'sans-serif' }} />
        <TextWidget text={`${memPct}%  ${usedGb}/${totalGb} GB`} style={{ color: memColor, fontSize: 11, fontFamily: 'sans-serif-medium' }} />
      </FlexWidget>
      <Bar percent={memPct} color={memColor} />
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 7 }}>
        <TextWidget text={`native ${nativeGb} GB  shared ${sharedGb} GB`} style={{ color: '#555577', fontSize: 9, fontFamily: 'sans-serif' }} />
      </FlexWidget>

      {/* CPU */}
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 1 }}>
        <TextWidget text="CPU" style={{ color: '#888899', fontSize: 11, fontFamily: 'sans-serif' }} />
        <TextWidget text={`${cpuPct}%`} style={{ color: cpuColor, fontSize: 11, fontFamily: 'sans-serif-medium' }} />
      </FlexWidget>
      <Bar percent={cpuPct} color={cpuColor} />

      {/* Temperature */}
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
        <TextWidget text="TEMP" style={{ color: '#888899', fontSize: 11, fontFamily: 'sans-serif' }} />
        <TextWidget
          text={temp > 0 ? `${temp.toFixed(1)} °C` : 'N/A'}
          style={{ color: tColor, fontSize: 13, fontFamily: 'sans-serif-medium' }}
        />
      </FlexWidget>

      {/* Tap hint */}
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 6 }}>
        <TextWidget text="tap to refresh" style={{ color: '#333355', fontSize: 9, fontFamily: 'sans-serif' }} />
      </FlexWidget>
    </FlexWidget>
  );
}
