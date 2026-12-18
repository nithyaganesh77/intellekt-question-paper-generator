import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { NumberInput } from '../components/ui/NumberInput';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

describe('Clipboard, Download, and Manual Prompt Editing', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('copies prompt using Navigator Clipboard API', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const result = await copyToClipboard('Sample Intellekt Prompt');
    expect(result).toEqual({ success: true, method: 'clipboard-api' });
    expect(writeText).toHaveBeenCalledWith('Sample Intellekt Prompt');
  });

  it('downloads prompt content via Blob and anchor element', () => {
    const createObjectURL = vi.fn().mockReturnValue('blob:mock-url');
    const revokeObjectURL = vi.fn();
    globalThis.URL.createObjectURL = createObjectURL;
    globalThis.URL.revokeObjectURL = revokeObjectURL;

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    downloadTextFile('My Prompt Body', 'Test_Prompt.txt');
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-url');
  });

  it('supports manual prompt editing, uses edited text on copy, and restores auto-generated prompt', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<App />);

    const editor = await screen.findByLabelText(
      'Editable generated master prompt'
    );
    expect((editor as HTMLTextAreaElement).value).toContain('SECTION 1: AI ROLE');

    fireEvent.change(editor, {
      target: { value: 'MANUALLY EDITED MASTER PROMPT CONTENT' },
    });

    expect(screen.getByText('Manually Edited')).toBeInTheDocument();

    const copyBtn = screen.getByRole('button', { name: 'Copy Prompt' });
    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(
        'MANUALLY EDITED MASTER PROMPT CONTENT'
      );
    });

    const restoreBtn = screen.getByRole('button', { name: /Restore Auto/i });
    fireEvent.click(restoreBtn);

    expect(screen.getByText('Auto-Synced')).toBeInTheDocument();
    expect((editor as HTMLTextAreaElement).value).toContain('SECTION 1: AI ROLE');
  });

  it('allows clearing a NumberInput completely before typing a new value', () => {
    function Wrapper() {
      const [val, setVal] = useState(4);
      return (
        <NumberInput
          ariaLabel="Custom marks per question"
          min={0.5}
          step={0.5}
          value={val}
          onValueChange={setVal}
        />
      );
    }

    render(<Wrapper />);
    const input = screen.getByLabelText(
      'Custom marks per question'
    ) as HTMLInputElement;
    expect(input.value).toBe('4');

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: '' } });
    expect(input.value).toBe('');

    fireEvent.change(input, { target: { value: '5' } });
    expect(input.value).toBe('5');
    fireEvent.blur(input);
    expect(input.value).toBe('5');
  });
});
