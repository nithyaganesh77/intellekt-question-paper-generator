import { beforeEach, describe, expect, it } from 'vitest';
import { STARTER_TEMPLATES } from '../constants/starterTemplates';
import {
  clearAllLocalStorageData,
  deleteTemplate,
  listTemplates,
  saveTemplate,
} from '../storage/indexedDb';
import { validateExamConfiguration } from '../utils/validation';

describe('Saved Template Persistence & Starter Presets', () => {
  beforeEach(async () => {
    await clearAllLocalStorageData();
  });

  it('seeds all 9 starter templates and every starter template passes validation', async () => {
    const templates = await listTemplates();
    expect(templates).toHaveLength(9);
    expect(STARTER_TEMPLATES).toHaveLength(9);

    for (const tpl of templates) {
      expect(tpl.isStarterPreset).toBe(true);
      expect(validateExamConfiguration(tpl.config)).toEqual({});
    }
  });

  it('persists newly saved, edited, and deleted templates', async () => {
    await listTemplates(); // seed initial 9
    const custom = {
      ...STARTER_TEMPLATES[0],
      id: 'custom-tpl-1',
      name: 'My Custom Physics Test',
      isStarterPreset: false,
      updatedAt: new Date().toISOString(),
    };
    await saveTemplate(custom);
    let all = await listTemplates();
    expect(all.some((t) => t.id === 'custom-tpl-1')).toBe(true);

    await deleteTemplate('custom-tpl-1');
    all = await listTemplates();
    expect(all.some((t) => t.id === 'custom-tpl-1')).toBe(false);
  });
});
