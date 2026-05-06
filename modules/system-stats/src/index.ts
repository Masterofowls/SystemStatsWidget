import { NativeModules } from 'react-native';

export interface AllStats {
  memUsedMb: number;
  memTotalMb: number;
  memSharedMb: number;
  memNativeMb: number;
  memUsedPercent: number;
  cpuUsagePercent: number;
  cpuTempC: number;
}

const { SystemStats } = NativeModules;

export async function getAllStats(): Promise<AllStats> {
  return SystemStats.getAllStats();
}
