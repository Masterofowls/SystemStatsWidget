package expo.modules.systemstats

import android.content.Context
import android.content.SharedPreferences
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableNativeMap
import com.facebook.react.bridge.Promise
import java.io.File

class SystemStatsModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "SystemStats"

    private val prefs: SharedPreferences =
        reactContext.getSharedPreferences("system_stats_cpu", Context.MODE_PRIVATE)

    @ReactMethod
    fun getAllStats(promise: Promise) {
        try {
            val mem = readMemInfo()
            val cpuUsage = readCpuUsage()
            val temp = readCpuTemp()

            val result = WritableNativeMap()

            val memUsedMb = mem["memUsedMb"] ?: 0.0
            val memTotalMb = mem["memTotalMb"] ?: 1.0
            val memSharedMb = mem["memSharedMb"] ?: 0.0
            val memNativeMb = memUsedMb - memSharedMb

            result.putDouble("memUsedMb", memUsedMb)
            result.putDouble("memTotalMb", memTotalMb)
            result.putDouble("memSharedMb", memSharedMb)
            result.putDouble("memNativeMb", if (memNativeMb > 0) memNativeMb else 0.0)
            result.putDouble("memUsedPercent",
                if (memTotalMb > 0) (memUsedMb / memTotalMb * 100) else 0.0)
            result.putDouble("cpuUsagePercent", cpuUsage)
            result.putDouble("cpuTempC", temp)

            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("ERR_STATS", e.message, e)
        }
    }

    private fun readMemInfo(): Map<String, Double> {
        val result = mutableMapOf<String, Double>()
        try {
            File("/proc/meminfo").forEachLine { line ->
                val parts = line.split(Regex("\\s+"))
                if (parts.size >= 2) {
                    val key = parts[0].trimEnd(':')
                    val value = parts[1].toLongOrNull() ?: 0L
                    when (key) {
                        "MemTotal"     -> result["memTotalMb"]  = value / 1024.0
                        "MemAvailable" -> result["memAvailMb"]  = value / 1024.0
                        "Shmem"        -> result["memSharedMb"] = value / 1024.0
                    }
                }
            }
            val total = result["memTotalMb"] ?: 0.0
            val avail = result["memAvailMb"] ?: 0.0
            result["memUsedMb"] = total - avail
        } catch (_: Exception) {}
        return result
    }

    private fun readCpuUsage(): Double {
        val snapshot = readCpuSnapshot() ?: return 0.0
        val prevIdle   = prefs.getLong("prev_idle", -1L)
        val prevTotal  = prefs.getLong("prev_total", -1L)

        prefs.edit()
            .putLong("prev_idle",  snapshot.first)
            .putLong("prev_total", snapshot.second)
            .apply()

        if (prevIdle < 0 || prevTotal < 0) return 0.0

        val deltaIdle  = snapshot.first  - prevIdle
        val deltaTotal = snapshot.second - prevTotal
        return if (deltaTotal > 0) ((deltaTotal - deltaIdle).toDouble() / deltaTotal * 100.0) else 0.0
    }

    private fun readCpuSnapshot(): Pair<Long, Long>? {
        return try {
            val line = File("/proc/stat").bufferedReader().readLine() ?: return null
            val parts = line.split(Regex("\\s+")).drop(1).mapNotNull { it.toLongOrNull() }
            if (parts.size < 4) return null
            val idle  = parts[3]
            val total = parts.sum()
            Pair(idle, total)
        } catch (_: Exception) { null }
    }

    private fun readCpuTemp(): Double {
        val thermalDir = File("/sys/class/thermal")
        if (!thermalDir.exists()) return 0.0

        val zones = thermalDir.listFiles { f -> f.name.startsWith("thermal_zone") } ?: return 0.0

        // Prefer zones with CPU/SoC type
        val preferred = zones.filter { zone ->
            try {
                val type = File(zone, "type").readText().trim().lowercase()
                type.contains("cpu") || type.contains("soc") || type.contains("tsens")
            } catch (_: Exception) { false }
        }

        val target = preferred.firstOrNull() ?: zones.firstOrNull() ?: return 0.0
        return try {
            File(target, "temp").readText().trim().toLong() / 1000.0
        } catch (_: Exception) { 0.0 }
    }
}
