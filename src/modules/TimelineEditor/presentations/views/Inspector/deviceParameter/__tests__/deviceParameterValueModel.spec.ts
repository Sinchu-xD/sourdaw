import { describe, expect, it, vi } from 'vitest';
import type { DeviceParameter } from '~/modules/Arrangement/models/PluginDescriptors';
import { buildParameterRangeMapping } from '../deviceParameterValueModel';

describe('buildParameterRangeMapping (log zero endpoint)', () => {
    const makeLogParam = (overrides: Partial<DeviceParameter> = {}): DeviceParameter =>
        ({
            id: 'filterEnvAmount',
            name: 'Filter Env',
            type: 'float',
            scaling: 'log',
            minValue: 0,
            maxValue: 10000,
            defaultValue: 0,
            value: 0,
            ...overrides,
        }) as DeviceParameter;

    it('preserves exact zero at linear endpoint 0 when minValue is 0', () => {
        const handleKnobChange = vi.fn();
        const mapping = buildParameterRangeMapping({
            param: makeLogParam(),
            value: 0,
            handleKnobChange,
        });

        expect(mapping.mappedValue).toBe(0);
        expect(mapping.mappedDefaultValue).toBe(0);

        mapping.applyValue(mapping.mappedDefaultValue, { isTransient: false, recordingSample: false });
        expect(handleKnobChange).toHaveBeenCalledWith(0, false, false);
    });

    it('preserves nonzero minValue at linear endpoint 0', () => {
        const handleKnobChange = vi.fn();
        const mapping = buildParameterRangeMapping({
            param: makeLogParam({ minValue: 20, defaultValue: 1000, value: 1000 }),
            value: 1000,
            handleKnobChange,
        });

        mapping.applyValue(0, { isTransient: false, recordingSample: false });
        expect(handleKnobChange).toHaveBeenCalledWith(20, false, false);
    });
});
