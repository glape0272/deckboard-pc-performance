'use strict';

const deckboardKit = require('deckboard-kit');
const { SystemMetricsSampler } = require('./lib/system-metrics');

const { Extension, log } = deckboardKit;
const INPUT_METHOD = deckboardKit.INPUT_METHOD || {};
const PLATFORMS = deckboardKit.PLATFORMS || {};

const INPUT_TEXT = INPUT_METHOD.INPUT_TEXT || 'input:text';
const SUPPORTED_PLATFORMS = [
	PLATFORMS.WINDOWS || 'WINDOWS',
	PLATFORMS.MAC || 'MAC',
	PLATFORMS.LINUX || 'LINUX',
];
const DEFAULT_POLL_INTERVAL_SECONDS = 2;

/**
 * Convert an arbitrary setting into a safe polling interval.
 */
function parsePollInterval(value) {
	if (String(value).trim() === '') return DEFAULT_POLL_INTERVAL_SECONDS;
	const parsed = Number(value);
	if (!Number.isFinite(parsed)) return DEFAULT_POLL_INTERVAL_SECONDS;
	return Math.min(60, Math.max(1, parsed));
}

class PcPerformanceMeter extends Extension {
	constructor(props = {}) {
		super(props);
		this.setValue =
			typeof props.setValue === 'function' ? props.setValue : () => {};
		this.name = 'PC Performance Meter';
		this.platforms = SUPPORTED_PLATFORMS;
		this.sampler = new SystemMetricsSampler();
		this.pollTimer = null;

		this.configs = {
			pollIntervalSeconds: {
				type: INPUT_TEXT,
				name: 'Polling interval (seconds)',
				descriptions: 'Allowed range: 1 to 60 seconds.',
				value: String(DEFAULT_POLL_INTERVAL_SECONDS),
			},
		};

		this.inputs = [
			{
				label: 'CPU Usage',
				value: 'pc-cpu-usage',
				icon: 'microchip',
				mode: 'graph',
				fontIcon: 'fas',
				color: '#3498DB',
				input: [],
				display: {
					type: 'graph',
					defaultTitle: 'CPU',
				},
			},
			{
				label: 'Memory Usage',
				value: 'pc-memory-usage',
				icon: 'memory',
				mode: 'graph',
				fontIcon: 'fas',
				color: '#9B59B6',
				input: [],
				display: {
					type: 'graph',
					defaultTitle: 'Memory',
				},
			},
			{
				label: 'System Uptime',
				value: 'pc-system-uptime',
				icon: 'clock',
				mode: 'graph',
				fontIcon: 'fas',
				color: '#27AE60',
				input: [],
				display: {
					type: 'graph',
					defaultTitle: 'Uptime',
				},
			},
		];
	}

	/**
	 * Start polling when Deckboard loads the extension.
	 */
	initExtension() {
		this.restartPolling();
	}

	/**
	 * Apply a changed polling interval without requiring an app restart.
	 */
	update() {
		this.restartPolling();
	}

	getPollIntervalMilliseconds() {
		const config = this.configs && this.configs.pollIntervalSeconds;
		const value = config ? config.value : DEFAULT_POLL_INTERVAL_SECONDS;
		return parsePollInterval(value) * 1000;
	}

	restartPolling() {
		if (this.pollTimer) {
			clearInterval(this.pollTimer);
		}

		this.publishMetrics();
		this.pollTimer = setInterval(
			() => this.publishMetrics(),
			this.getPollIntervalMilliseconds()
		);
	}

	/**
	 * Publish all values in one update so several buttons share one OS sample.
	 */
	publishMetrics() {
		try {
			const metrics = this.sampler.read();
			this.setValue({
				'pc-cpu-usage': {
					value: metrics.cpuUsage.toFixed(1),
					title: 'CPU',
					description: 'Total processor usage',
					suffix: '%',
				},
				'pc-memory-usage': {
					value: metrics.memoryUsage.toFixed(1),
					title: 'Memory',
					description: 'Physical memory usage',
					suffix: '%',
				},
				'pc-system-uptime': {
					value: metrics.uptimeHours.toFixed(1),
					title: 'Uptime',
					description: metrics.uptimeDescription,
					suffix: ' h',
				},
			});
		} catch (error) {
			const message =
				error && typeof error === 'object' && 'message' in error
					? error.message
					: String(error);
			log.error(`[PC Performance Meter] Failed to read metrics: ${message}`);
		}
	}

	// Display actions are updated by the polling loop and need no press handler.
	execute(action, args) {}
}

module.exports = (props) => new PcPerformanceMeter(props);
