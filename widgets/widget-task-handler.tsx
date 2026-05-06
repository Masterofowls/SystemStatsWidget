import React from 'react';
import { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { getAllStats, AllStats } from '../modules/system-stats/src';
import { StatsWidget } from './StatsWidget';

function timestamp(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

const EMPTY: AllStats = {
  memUsedMb: 0, memTotalMb: 1, memSharedMb: 0, memNativeMb: 0,
  memUsedPercent: 0, cpuUsagePercent: 0, cpuTempC: 0,
};

async function fetchAndRender(props: WidgetTaskHandlerProps) {
  let stats: AllStats = EMPTY;
  let time = '…';
  try {
    stats = await getAllStats();
    time  = timestamp();
  } catch {
    time = 'err';
  }
  props.renderWidget(<StatsWidget stats={stats} updatedAt={time} />);
}

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
      props.renderWidget(<StatsWidget stats={EMPTY} updatedAt="…" />);
      await fetchAndRender(props);
      break;

    case 'WIDGET_CLICK':
      await fetchAndRender(props);
      break;

    default:
      break;
  }
}
