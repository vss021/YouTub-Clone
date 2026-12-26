import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeVideo, mockApi, pageOf, renderApp } from './testUtils.jsx';

const base = {
  '/videos/trending': pageOf([]),
  '/search': pageOf([makeVideo(1)]),
};
const box = () => screen.findByRole('combobox', { name: 'Search videos' });

describe('search', () => {
  it('sends special characters intact', async () => {
    const calls = mockApi(base);
    const { router } = renderApp('/');
    await userEvent.type(await box(), 'c++ & c# 100%{Enter}');
    expect(await screen.findByRole('link', { name: 'Video 1' })).toBeInTheDocument();
    expect(new URLSearchParams(router.state.location.search).get('search_query')).toBe(
      'c++ & c# 100%',
    );
    expect(calls.find((call) => call.path === '/search').params.q).toBe('c++ & c# 100%');
  });

  it('picks a suggestion with the keyboard', async () => {
    const calls = mockApi({ ...base, '/suggestions': ['cats', 'cats and dogs'] });
    const { router } = renderApp('/');
    const input = await box();
    await userEvent.type(input, 'ca');
    const option = await screen.findByRole('option', { name: 'cats and dogs' });
    expect(calls.filter((call) => call.path === '/suggestions')).toHaveLength(1);

    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(option).toHaveAttribute('aria-selected', 'true');
    expect(input).toHaveAttribute('aria-activedescendant', option.id);
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(router.state.location.search).toBe('?search_query=cats+and+dogs'),
    );
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });

  it('picks a suggestion with the mouse and closes the list with Escape', async () => {
    mockApi({ ...base, '/suggestions': ['cats'] });
    const { router } = renderApp('/');
    const input = await box();
    await userEvent.type(input, 'ca');
    await screen.findByRole('option', { name: 'cats' });
    await userEvent.keyboard('{Escape}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
    await userEvent.type(input, 't');
    await userEvent.click(await screen.findByRole('option', { name: 'cats' }));
    await waitFor(() => expect(router.state.location.search).toBe('?search_query=cats'));
  });

  it('ignores a slow answer to an older query', async () => {
    let answerOld;
    mockApi({
      ...base,
      '/suggestions': (params) =>
        params.get('q') === 'a'
          ? new Promise((resolve) => {
              answerOld = () => resolve(['old answer']);
            })
          : ['new answer'],
    });
    renderApp('/');
    const input = await box();
    await userEvent.type(input, 'a');
    await waitFor(() => expect(answerOld).toBeDefined());
    await userEvent.type(input, 'b');
    await screen.findByRole('option', { name: 'new answer' });
    await act(async () => answerOld());
    expect(screen.queryByRole('option', { name: 'old answer' })).not.toBeInTheDocument();
  });

  it('keeps filters in the URL and sends them', async () => {
    const calls = mockApi(base);
    const { router } = renderApp('/results?search_query=cats&duration=bogus');
    await userEvent.selectOptions(await screen.findByLabelText('Uploaded'), 'week');
    await waitFor(() =>
      expect(calls.at(-1).params).toMatchObject({ q: 'cats', uploaded: 'week', duration: 'any' }),
    );
    expect(router.state.location.search).toContain('uploaded=week');
  });

  it('shows a clear empty state', async () => {
    mockApi({ ...base, '/search': pageOf([]) });
    renderApp('/results?search_query=zzzz');
    expect(await screen.findByText('No results found')).toBeInTheDocument();
  });
});

describe('voice search', () => {
  it('keeps the header and hides the button when the browser cannot listen', async () => {
    mockApi(base);
    renderApp('/');
    expect(await box()).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /voice/i })).not.toBeInTheDocument();
  });

  it('searches for what was said and stops listening', async () => {
    const instances = [];
    vi.stubGlobal(
      'SpeechRecognition',
      class {
        constructor() {
          instances.push(this);
        }
        start = vi.fn();
        abort = vi.fn();
      },
    );
    mockApi(base);
    const { router } = renderApp('/');
    await userEvent.click(await screen.findByRole('button', { name: /voice/i }));
    act(() => instances[0].onresult({ results: [[{ transcript: 'funny ' }], [{ transcript: 'cats' }]] }));
    const buttons = screen.getAllByRole('button', { name: 'Search' });
    await userEvent.click(buttons.at(-1));
    await waitFor(() => expect(router.state.location.search).toBe('?search_query=funny+cats'));
    expect(instances[0].abort).toHaveBeenCalled();
  });

  it('explains a blocked microphone', async () => {
    let instance;
    vi.stubGlobal(
      'SpeechRecognition',
      class {
        constructor() {
          instance = this;
        }
        start() {}
        abort() {}
      },
    );
    mockApi(base);
    renderApp('/');
    await userEvent.click(await screen.findByRole('button', { name: /voice/i }));
    act(() => {
      instance.onerror({ error: 'not-allowed' });
      instance.onend();
    });
    expect(screen.getByText(/Microphone access is blocked/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Speak again' })).toBeInTheDocument();
  });
});
