'use strict';

const os = require('os');

/**
 * Keep a CPU time snapshot so usage can be calculated from the delta between
 * polling cycles. Node.js exposes cumulative CPU times rather than a rate.
 */
function readCpuTimes() {
	return os.cpus().reduce(
		(total, cpu) => {
			const times = cpu.times;
			const cpuTotal =
				times.user + times.nice + times.sys + times.idle + times.irq;

			return {
				idle: total.idle + times.idle,
				total: total.total + cpuTotal,
			};
		},
		{ idle: 0, total: 0 }
	);
}

/**
 * Limit calculated percentages to the range expected by Deckboard graphs.
 */
function clampPercentage(value) {
	return Math.min(100, Math.max(0, value));
}

/**
 * Format system uptime for the description shown below the numeric value.
 */
function formatUptime(totalSeconds) {
	const seconds = Math.max(0, Math.floor(totalSeconds));
	const days = Math.floor(seconds / 86400);
	const hours = Math.floor((seconds % 86400) / 3600);
	const minutes = Math.floor((seconds % 3600) / 60);

	return `${days}d ${hours}h ${minutes}m`;
}

class SystemMetricsSampler {
	constructor() {
		this.previousCpuTimes = readCpuTimes();
	}

	/**
	 * Read CPU, memory, and uptime using only stable Node.js OS APIs.
	 */
	read() {
		const currentCpuTimes = readCpuTimes();
		const totalDelta = currentCpuTimes.total - this.previousCpuTimes.total;
		const idleDelta = currentCpuTimes.idle - this.previousCpuTimes.idle;
		this.previousCpuTimes = currentCpuTimes;

		const cpuUsage =
			totalDelta > 0
				? clampPercentage((1 - idleDelta / totalDelta) * 100)
				: 0;
		const totalMemory = os.totalmem();
		const memoryUsage =
			totalMemory > 0
				? clampPercentage(
						((totalMemory - os.freemem()) / totalMemory) * 100
				  )
				: 0;
		const uptimeSeconds = os.uptime();

		return {
			cpuUsage,
			memoryUsage,
			uptimeHours: uptimeSeconds / 3600,
			uptimeDescription: formatUptime(uptimeSeconds),
		};
	}
}

module.exports = {
	SystemMetricsSampler,
	formatUptime,
};
