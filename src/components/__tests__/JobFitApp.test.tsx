import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { embed } from '@/lib/embedder';
import { JobFitApp } from '../JobFitApp';

// The real embedder starts a Web Worker and downloads a model; tests use a fake.
jest.mock('@/lib/embedder', () => ({ embed: jest.fn() }));
const mockEmbed = embed as jest.MockedFunction<typeof embed>;

async function analyseSample() {
  const user = userEvent.setup();
  render(<JobFitApp />);
  await user.click(screen.getByRole('button', { name: /try sample data/i }));
  await user.click(screen.getByRole('button', { name: /analyse fit/i }));
  return user;
}

beforeEach(() => mockEmbed.mockReset());

describe('JobFitApp', () => {
  it('renders the summary, skills and bullets for the sample', async () => {
    await analyseSample();

    expect(screen.getByRole('heading', { name: /summary/i })).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: /skill match/i })).toHaveAttribute('aria-valuenow');

    const matched = screen.getByRole('region', { name: /matched skills/i });
    expect(within(matched).getByText('React')).toBeInTheDocument();
    expect(within(matched).getByText('TypeScript')).toBeInTheDocument();

    const missing = screen.getByRole('region', { name: /missing skills/i });
    expect(within(missing).getByText('Next.js')).toBeInTheDocument();
    expect(within(missing).getByText('GraphQL')).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: /strongest bullets/i })).toBeInTheDocument();
    expect(mockEmbed).not.toHaveBeenCalled();
  });

  it('validates input before analysing', async () => {
    const user = userEvent.setup();
    render(<JobFitApp />);
    await user.type(screen.getByLabelText(/job description/i), 'too short');
    await user.click(screen.getByRole('button', { name: /analyse fit/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/job description is too short/i);
    expect(screen.queryByRole('heading', { name: /summary/i })).not.toBeInTheDocument();
  });

  it('runs the AI match on demand, showing progress then results', async () => {
    let finish!: (v: number[][]) => void;
    mockEmbed.mockImplementation((texts, onProgress) => {
      onProgress?.({ loaded: 5 * 1024 * 1024, total: 23 * 1024 * 1024 });
      return new Promise((resolve) => {
        // Every requirement gets the same vector as the first bullet → all "covered".
        finish = () => resolve(texts.map(() => [1, 0]));
      });
    });

    const user = await analyseSample();
    await user.click(screen.getByRole('button', { name: /run ai match/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      /downloading model: 5\.0 of 23\.0 mb/i,
    );

    finish([]);
    const ai = screen.getByRole('region', { name: /ai meaning match/i });
    expect((await within(ai).findAllByText('Covered')).length).toBeGreaterThan(0);
    expect(within(ai).getAllByText(/100% similar/).length).toBeGreaterThan(0);
  });

  it('shows an error with a retry button if the model fails', async () => {
    mockEmbed.mockRejectedValue(new Error('Network down'));
    const user = await analyseSample();
    await user.click(screen.getByRole('button', { name: /run ai match/i }));

    const ai = screen.getByRole('region', { name: /ai meaning match/i });
    expect(await within(ai).findByRole('alert')).toHaveTextContent('Network down');
    expect(within(ai).getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });
});
