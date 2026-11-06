import { expect, it, vi } from 'vitest';
import { ChatGPTAdapter } from '../../src/adapters/chatgpt';
import type { SiteContext } from '../../src/adapters/base';
import type { Captured } from '../../src/core/intercept/bridge';
import { chatgptToConversation } from '../../src/adapters/chatgpt/normalize';
import { fixture } from './fixtures';

it.each(['intercept', 'endpoint'] as const)('shares overlapping reads and uses %s when appropriate', async (source) => {
  const id = '68f0a1b2-0000-4000-8000-000000000001';
  const url = `https://chatgpt.com/c/${id}`;
  const body = fixture('payloads/chatgpt-conversation.json');
  let finishCapture!: (value: Captured | null) => void;
  const capture = new Promise<Captured | null>((resolve) => { finishCapture = resolve; });
  const waitFor = vi.fn().mockReturnValueOnce(capture).mockResolvedValue(null);
  const adapter = new ChatGPTAdapter({
    doc: { location: { href: url } },
    bridge: { subscribe: () => () => undefined, waitFor },
  } as unknown as SiteContext);
  const getChat = vi.spyOn(adapter, 'getChat').mockResolvedValue({
    value: chatgptToConversation(JSON.parse(body), id, url), source: 'endpoint', approximate: false,
  });

  const first = adapter.readConversation();
  const second = adapter.readConversation();
  expect(waitFor.mock.calls).toEqual([['chatgpt.conversation', id, 1500]]);
  expect(getChat).not.toHaveBeenCalled();
  finishCapture(source === 'intercept' ? { kind: 'chatgpt.conversation', url, body, at: 0 } : null);
  expect((await Promise.all([first, second])).map((r) => r?.source)).toEqual([source, source]);
  expect(getChat).toHaveBeenCalledTimes(source === 'endpoint' ? 1 : 0);

  expect((await adapter.readConversation())?.source).toBe('endpoint');
  expect(waitFor).toHaveBeenLastCalledWith('chatgpt.conversation', id, 0);
});
